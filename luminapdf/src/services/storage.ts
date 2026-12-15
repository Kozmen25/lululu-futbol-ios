import AsyncStorage from '@react-native-async-storage/async-storage';
import * as DocumentPicker from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { COVER_PALETTES } from '../theme/iosTheme';
import {
  DEFAULT_READER_SETTINGS,
  DocumentAnnotations,
  EMPTY_ANNOTATIONS,
  FolderItem,
  PdfDocumentItem,
  ReaderSettings,
} from '../types/pdf';
import { generateId, stripPdfExtension } from '../utils/formatters';
import { generateBuiltInSamplePdfs } from '../utils/samplePdfGenerator';

const KEYS = {
  DOCUMENTS: '@lumina_pdf/documents_v1',
  FOLDERS: '@lumina_pdf/folders_v1',
  SETTINGS: '@lumina_pdf/settings_v1',
  SEEDED: '@lumina_pdf/seeded_v1',
  ANNOTATIONS_PREFIX: '@lumina_pdf/annotations_',
};

const IS_WEB = Platform.OS === 'web';
const webPdfBase64Store = new Map<string, string>();

function binaryStringToBase64(str: string): string {
  if (typeof globalThis.btoa === 'function') {
    return globalThis.btoa(str);
  }
  return '';
}

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const sub = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...sub);
  }
  return binaryStringToBase64(binary);
}

function ensureWebSamplesHydrated() {
  const samples = generateBuiltInSamplePdfs();
  for (const s of samples) {
    const uri = `webpdf://${s.fileName}`;
    if (!webPdfBase64Store.has(uri)) {
      webPdfBase64Store.set(uri, binaryStringToBase64(s.content));
    }
  }
}

function getPdfDirectory(): Directory {
  const dir = new Directory(Paths.document, 'lumina_pdfs');
  if (!dir.exists) {
    dir.create({ intermediates: true, idempotent: true });
  }
  return dir;
}

function getExportDirectory(): Directory {
  const dir = new Directory(Paths.cache, 'lumina_exports');
  if (!dir.exists) {
    dir.create({ intermediates: true, idempotent: true });
  }
  return dir;
}

function pickCoverPalette(indexHint: number) {
  return COVER_PALETTES[Math.abs(indexHint) % COVER_PALETTES.length];
}

function sanitizeFileName(name: string): string {
  const base = name.replace(/[^a-zA-Z0-9._-]/g, '_');
  return base.toLowerCase().endsWith('.pdf') ? base : `${base}.pdf`;
}

function detectEncryptedPdf(rawBytes: Uint8Array): boolean {
  try {
    // Scan trailer and first/last 64KB for /Encrypt dictionary marker
    const scanChunk = (slice: Uint8Array): boolean => {
      let str = '';
      for (let i = 0; i < slice.length; i++) {
        const b = slice[i];
        str += b >= 32 && b <= 126 ? String.fromCharCode(b) : ' ';
      }
      return /\/Encrypt\s+(\d+\s+\d+\s+R|<<)/.test(str);
    };
    const tailStart = Math.max(0, rawBytes.length - 65536);
    if (scanChunk(rawBytes.subarray(tailStart))) return true;
    const headEnd = Math.min(rawBytes.length, 32768);
    return scanChunk(rawBytes.subarray(0, headEnd));
  } catch {
    return false;
  }
}

export async function loadDocuments(): Promise<PdfDocumentItem[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.DOCUMENTS);
    if (!raw) return [];
    const parsed: PdfDocumentItem[] = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveDocuments(docs: PdfDocumentItem[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.DOCUMENTS, JSON.stringify(docs));
}

export async function loadFolders(): Promise<FolderItem[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.FOLDERS);
    if (!raw) return [];
    const parsed: FolderItem[] = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveFolders(folders: FolderItem[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.FOLDERS, JSON.stringify(folders));
}

export async function loadReaderSettings(): Promise<ReaderSettings> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.SETTINGS);
    if (!raw) return { ...DEFAULT_READER_SETTINGS };
    return { ...DEFAULT_READER_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_READER_SETTINGS };
  }
}

export async function saveReaderSettings(settings: ReaderSettings): Promise<void> {
  await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
}

export async function loadDocumentAnnotations(docId: string): Promise<DocumentAnnotations> {
  try {
    const raw = await AsyncStorage.getItem(`${KEYS.ANNOTATIONS_PREFIX}${docId}`);
    if (!raw) return { ...EMPTY_ANNOTATIONS };
    const parsed = JSON.parse(raw);
    return {
      strokes: Array.isArray(parsed.strokes) ? parsed.strokes : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
    };
  } catch {
    return { ...EMPTY_ANNOTATIONS };
  }
}

export async function saveDocumentAnnotations(
  docId: string,
  annotations: DocumentAnnotations
): Promise<void> {
  await AsyncStorage.setItem(`${KEYS.ANNOTATIONS_PREFIX}${docId}`, JSON.stringify(annotations));
}

export async function seedSampleLibrary(force = false): Promise<{
  documents: PdfDocumentItem[];
  folders: FolderItem[];
}> {
  const alreadySeeded = await AsyncStorage.getItem(KEYS.SEEDED);
  let documents = await loadDocuments();
  let folders = await loadFolders();

  if (alreadySeeded && !force) {
    if (IS_WEB) {
      ensureWebSamplesHydrated();
      return { documents, folders };
    }
    // Verify sample files still exist; recreate if OS cleared files
    const pdfDir = getPdfDirectory();
    const samples = generateBuiltInSamplePdfs();
    for (const doc of documents) {
      if (doc.isSample) {
        const f = new File(doc.uri);
        if (!f.exists) {
          const match = samples.find((s) => s.fileName === doc.fileName);
          if (match) {
            const recreated = new File(pdfDir, match.fileName);
            await recreated.write(match.content);
          }
        }
      }
    }
    return { documents, folders };
  }

  const pdfDir = IS_WEB ? null : getPdfDirectory();
  const now = Date.now();

  if (folders.length === 0) {
    folders = [
      { id: 'folder_guides', name: 'Rehberler', color: '#007AFF', icon: 'book', createdAt: now },
      { id: 'folder_work', name: 'İş & Projeler', color: '#5856D6', icon: 'briefcase', createdAt: now - 1000 },
      { id: 'folder_study', name: 'Ders Notları', color: '#34C759', icon: 'school', createdAt: now - 2000 },
    ];
    await saveFolders(folders);
  }

  const samples = generateBuiltInSamplePdfs();
  const createdSamples: PdfDocumentItem[] = [];

  for (let i = 0; i < samples.length; i++) {
    const sample = samples[i];
    let fileUri = `webpdf://${sample.fileName}`;
    let fileSize = sample.content.length;

    if (IS_WEB) {
      webPdfBase64Store.set(fileUri, binaryStringToBase64(sample.content));
    } else if (pdfDir) {
      const destFile = new File(pdfDir, sample.fileName);
      await destFile.write(sample.content);
      fileUri = destFile.uri;
      fileSize = destFile.size || sample.content.length;
    }

    const existing = documents.find((d) => d.fileName === sample.fileName);
    if (!existing) {
      const docId = generateId('doc');
      const item: PdfDocumentItem = {
        id: docId,
        title: sample.title,
        fileName: sample.fileName,
        uri: fileUri,
        sizeBytes: fileSize,
        pageCount: sample.pageCount,
        currentPage: 1,
        folderId: folders[0]?.id ?? null,
        isFavorite: i === 0,
        isEncrypted: false,
        isSample: true,
        coverColor: sample.coverColor,
        coverAccent: sample.coverAccent,
        addedAt: now - i * 60000,
        lastOpenedAt: now - i * 60000,
        annotationCount: i === 0 ? 1 : 0,
        bookmarkCount: i === 0 ? 1 : 0,
      };
      createdSamples.push(item);

      // Seed one sample bookmark + sticky note on the guide so the user sees them immediately
      if (i === 0) {
        await saveDocumentAnnotations(docId, {
          strokes: [],
          notes: [
            {
              id: generateId('note'),
              page: 1,
              x: 0.82,
              y: 0.34,
              text: 'Bu bir örnek yapışkan nottur! Düzenlemek veya silmek için üzerine dokunun.',
              color: '#FFE66D',
              createdAt: now,
              updatedAt: now,
            },
          ],
          bookmarks: [
            {
              id: generateId('bm'),
              page: 2,
              title: 'Okuma Modları & Gece Teması',
              createdAt: now,
            },
          ],
        });
      }
    }
  }

  if (createdSamples.length > 0) {
    documents = [...createdSamples, ...documents];
    await saveDocuments(documents);
  }

  await AsyncStorage.setItem(KEYS.SEEDED, '1');
  return { documents, folders };
}

export async function importPdfsFromDevice(
  existingCount: number,
  targetFolderId: string | null = null
): Promise<PdfDocumentItem[]> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ['application/pdf'],
    multiple: true,
    copyToCacheDirectory: true,
  });

  if (result.canceled || !result.assets || result.assets.length === 0) {
    return [];
  }

  const pdfDir = IS_WEB ? null : getPdfDirectory();
  const imported: PdfDocumentItem[] = [];
  const now = Date.now();

  for (let i = 0; i < result.assets.length; i++) {
    const asset = result.assets[i];
    const docId = generateId('doc');
    const cleanName = sanitizeFileName(asset.name || `belge_${now}_${i}.pdf`);
    const uniqueFileName = `${docId}_${cleanName}`;

    let fileUri = `webpdf://${uniqueFileName}`;
    let fileSize = asset.size ?? 0;
    let isEncrypted = false;

    if (IS_WEB) {
      const resp = await fetch(asset.uri);
      const buf = await resp.arrayBuffer();
      const bytes = new Uint8Array(buf);
      fileSize = bytes.length;
      isEncrypted = detectEncryptedPdf(bytes);
      webPdfBase64Store.set(fileUri, uint8ToBase64(bytes));
    } else if (pdfDir) {
      const destFile = new File(pdfDir, uniqueFileName);
      const srcFile = new File(asset.uri);
      await srcFile.copy(destFile);
      fileUri = destFile.uri;
      fileSize = asset.size ?? destFile.size ?? 0;
      try {
        const bytes = await destFile.bytes();
        isEncrypted = detectEncryptedPdf(bytes);
      } catch {
        isEncrypted = false;
      }
    }

    const palette = pickCoverPalette(existingCount + i);
    const item: PdfDocumentItem = {
      id: docId,
      title: stripPdfExtension(asset.name || 'PDF Belgesi'),
      fileName: uniqueFileName,
      uri: fileUri,
      sizeBytes: fileSize,
      pageCount: 0,
      currentPage: 1,
      folderId: targetFolderId,
      isFavorite: false,
      isEncrypted,
      isSample: false,
      coverColor: palette.bg,
      coverAccent: palette.accent,
      addedAt: now + i,
      lastOpenedAt: now + i,
      annotationCount: 0,
      bookmarkCount: 0,
    };

    imported.push(item);
  }

  return imported;
}

export async function readPdfBase64(uri: string): Promise<string> {
  if (IS_WEB) {
    ensureWebSamplesHydrated();
    const b64 = webPdfBase64Store.get(uri);
    if (!b64) {
      throw new Error('Bu PDF web önizleme belleğinde bulunamadı. Lütfen tekrar içe aktarın.');
    }
    return b64;
  }
  const file = new File(uri);
  if (!file.exists) {
    throw new Error('PDF dosyası cihazda bulunamadı.');
  }
  return await file.base64();
}

export async function deletePdfFileAndData(doc: PdfDocumentItem): Promise<void> {
  if (IS_WEB) {
    webPdfBase64Store.delete(doc.uri);
  } else {
    try {
      const file = new File(doc.uri);
      if (file.exists) {
        file.delete();
      }
    } catch {
      // Ignore missing file errors
    }
  }
  try {
    await AsyncStorage.removeItem(`${KEYS.ANNOTATIONS_PREFIX}${doc.id}`);
  } catch {
    // Ignore storage cleanup errors
  }
}

export async function sharePdfDocument(doc: PdfDocumentItem): Promise<boolean> {
  if (IS_WEB) {
    try {
      const b64 = await readPdfBase64(doc.uri);
      const a = (globalThis as any).document.createElement('a');
      a.href = `data:application/pdf;base64,${b64}`;
      a.download = doc.fileName || `${doc.title}.pdf`;
      a.click();
      return true;
    } catch {
      return false;
    }
  }
  const available = await Sharing.isAvailableAsync();
  if (!available) return false;
  await Sharing.shareAsync(doc.uri, {
    mimeType: 'application/pdf',
    dialogTitle: doc.title,
    UTI: 'com.adobe.pdf',
  });
  return true;
}

export async function previewPdfWithIOSQuickLook(doc: PdfDocumentItem): Promise<boolean> {
  if (IS_WEB) return false;
  try {
    const file = new File(doc.uri);
    if (!file.exists) return false;
    const can = await file.canPreview();
    if (!can) return false;
    await file.preview({ title: doc.title, mimeType: 'application/pdf' });
    return true;
  } catch {
    return false;
  }
}

export async function exportAnnotationsReport(
  doc: PdfDocumentItem,
  annotations: DocumentAnnotations
): Promise<boolean> {
  const lines: string[] = [
    `# ${doc.title} — Notlar ve Yer İmleri`,
    `Tarih: ${new Date().toLocaleDateString('tr-TR')}`,
    `Toplam Sayfa: ${doc.pageCount || '-'} | Yer İmleri: ${annotations.bookmarks.length} | Yapışkan Notlar: ${annotations.notes.length} | Çizimler: ${annotations.strokes.length}`,
    '',
    '## Yer İmleri',
  ];

  if (annotations.bookmarks.length === 0) {
    lines.push('- Henüz yer imi eklenmemiş.');
  } else {
    const sortedBm = [...annotations.bookmarks].sort((a, b) => a.page - b.page);
    for (const bm of sortedBm) {
      lines.push(`- **Sayfa ${bm.page}**: ${bm.title}`);
    }
  }

  lines.push('', '## Yapışkan Notlar');
  if (annotations.notes.length === 0) {
    lines.push('- Henüz yapışkan not eklenmemiş.');
  } else {
    const sortedNotes = [...annotations.notes].sort((a, b) => a.page - b.page);
    for (const note of sortedNotes) {
      lines.push(`- **Sayfa ${note.page}**: ${note.text}`);
    }
  }

  if (IS_WEB) {
    try {
      const content = lines.join('\n');
      const a = (globalThis as any).document.createElement('a');
      a.href = `data:text/plain;charset=utf-8,${encodeURIComponent(content)}`;
      a.download = `${doc.title.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40) || 'notlar'}_notlar.txt`;
      a.click();
      return true;
    } catch {
      return false;
    }
  }

  const available = await Sharing.isAvailableAsync();
  if (!available) return false;

  const exportDir = getExportDirectory();
  const safeName = doc.title.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40) || 'notlar';
  const mdFile = new File(exportDir, `${safeName}_notlar.txt`);
  await mdFile.write(lines.join('\n'));

  await Sharing.shareAsync(mdFile.uri, {
    mimeType: 'text/plain',
    dialogTitle: `${doc.title} Notları`,
    UTI: 'public.plain-text',
  });
  return true;
}
