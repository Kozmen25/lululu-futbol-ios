import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  previewPdfWithIOSQuickLook,
  sharePdfDocument,
} from '../services/storage';
import { FOLDER_COLORS, FOLDER_ICONS, IOSThemeColors } from '../theme/iosTheme';
import {
  FolderItem,
  LibraryFilter,
  LibrarySort,
  PdfDocumentItem,
} from '../types/pdf';
import { formatBytes, formatRelativeDate } from '../utils/formatters';

interface LibraryScreenProps {
  theme: IOSThemeColors;
  documents: PdfDocumentItem[];
  folders: FolderItem[];
  onOpenDocument: (doc: PdfDocumentItem) => void;
  onImportPdfs: (targetFolderId: string | null) => Promise<void>;
  onToggleFavorite: (docId: string) => void;
  onRenameDocument: (docId: string, newTitle: string) => void;
  onMoveDocument: (docId: string, folderId: string | null) => void;
  onDeleteDocument: (doc: PdfDocumentItem) => void;
  onCreateFolder: (name: string, color: string, icon: string) => void;
  onDeleteFolder: (folderId: string) => void;
  onOpenSettings: () => void;
}

const FILTER_TABS: Array<{ key: LibraryFilter; label: string }> = [
  { key: 'all', label: 'Tümü' },
  { key: 'recent', label: 'Son Açılanlar' },
  { key: 'favorites', label: 'Favoriler' },
  { key: 'annotated', label: 'Notlu' },
  { key: 'encrypted', label: 'Şifreli' },
];

const SORT_LABELS: Record<LibrarySort, string> = {
  lastOpened: 'Son Açılan',
  addedAt: 'Eklenme Tarihi',
  title: 'Ada Göre (A-Z)',
  progress: 'İlerleme',
};

export function LibraryScreen({
  theme,
  documents,
  folders,
  onOpenDocument,
  onImportPdfs,
  onToggleFavorite,
  onRenameDocument,
  onMoveDocument,
  onDeleteDocument,
  onCreateFolder,
  onDeleteFolder,
  onOpenSettings,
}: LibraryScreenProps) {
  const insets = useSafeAreaInsets();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<LibraryFilter>('all');
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [sortBy, setSortBy] = useState<LibrarySort>('lastOpened');
  const [importing, setImporting] = useState(false);

  // Modals
  const [actionDoc, setActionDoc] = useState<PdfDocumentItem | null>(null);
  const [moveSheetDoc, setMoveSheetDoc] = useState<PdfDocumentItem | null>(null);
  const [renameDoc, setRenameDoc] = useState<PdfDocumentItem | null>(null);
  const [renameInput, setRenameInput] = useState('');
  const [sortModalVisible, setSortModalVisible] = useState(false);

  // New folder modal
  const [folderModalVisible, setFolderModalVisible] = useState(false);
  const [folderName, setFolderName] = useState('');
  const [folderColor, setFolderColor] = useState(FOLDER_COLORS[0]);
  const [folderIcon, setFolderIcon] = useState(FOLDER_ICONS[0]);

  const folderMap = useMemo(() => {
    const map: Record<string, FolderItem> = {};
    for (const f of folders) map[f.id] = f;
    return map;
  }, [folders]);

  const filteredDocs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = documents.filter((d) => {
      if (selectedFolderId && d.folderId !== selectedFolderId) return false;
      if (activeFilter === 'favorites' && !d.isFavorite) return false;
      if (activeFilter === 'annotated' && d.annotationCount === 0 && d.bookmarkCount === 0)
        return false;
      if (activeFilter === 'encrypted' && !d.isEncrypted) return false;

      if (q) {
        const folderMatch =
          d.folderId && folderMap[d.folderId]?.name.toLowerCase().includes(q);
        const titleMatch = d.title.toLowerCase().includes(q);
        if (!titleMatch && !folderMatch) return false;
      }
      return true;
    });

    list = [...list].sort((a, b) => {
      if (activeFilter === 'recent' || sortBy === 'lastOpened') {
        return b.lastOpenedAt - a.lastOpenedAt;
      }
      if (sortBy === 'addedAt') return b.addedAt - a.addedAt;
      if (sortBy === 'title') return a.title.localeCompare(b.title, 'tr');
      if (sortBy === 'progress') {
        const pa = a.pageCount > 0 ? a.currentPage / a.pageCount : 0;
        const pb = b.pageCount > 0 ? b.currentPage / b.pageCount : 0;
        return pb - pa;
      }
      return 0;
    });

    return list;
  }, [documents, selectedFolderId, activeFilter, searchQuery, sortBy, folderMap]);

  const handleImport = async () => {
    if (importing) return;
    setImporting(true);
    try {
      await onImportPdfs(selectedFolderId);
    } finally {
      setImporting(false);
    }
  };

  const handleCreateFolderSubmit = () => {
    const trimmed = folderName.trim();
    if (!trimmed) return;
    onCreateFolder(trimmed, folderColor, folderIcon);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setFolderName('');
    setFolderModalVisible(false);
  };

  const confirmDeleteFolder = (folder: FolderItem) => {
    Alert.alert(
      'Klasörü Sil',
      `"${folder.name}" klasörü silinsin mi? İçindeki PDF dosyaları silinmez.`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => {
            if (selectedFolderId === folder.id) setSelectedFolderId(null);
            onDeleteFolder(folder.id);
          },
        },
      ]
    );
  };

  const confirmDeleteDoc = (doc: PdfDocumentItem) => {
    Alert.alert(
      'Belgeyi Sil',
      `"${doc.title}" ve notları kalıcı olarak silinecek.`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
            onDeleteDocument(doc);
          },
        },
      ]
    );
  };

  const renderHeader = () => (
    <View style={styles.headerBlock}>
      {/* Flat Top Header */}
      <View style={styles.topRow}>
        <Text style={[styles.pageTitle, { color: theme.text }]}>Belgeler</Text>

        <View style={styles.topRightActions}>
          <TouchableOpacity
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              setViewMode((m) => (m === 'list' ? 'grid' : 'list'));
            }}
            style={styles.iconBtn}
            accessibilityLabel="Görünümü değiştir"
          >
            <Ionicons
              name={viewMode === 'list' ? 'grid-outline' : 'list-outline'}
              size={20}
              color={theme.secondaryText}
            />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              Haptics.selectionAsync().catch(() => {});
              onOpenSettings();
            }}
            style={styles.iconBtn}
            accessibilityLabel="Ayarlar"
          >
            <Ionicons name="settings-outline" size={20} color={theme.secondaryText} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleImport}
            disabled={importing}
            activeOpacity={0.75}
            style={[styles.primaryOpenBtn, { backgroundColor: theme.tint }]}
          >
            <Ionicons name="add" size={18} color="#FFFFFF" />
            <Text style={styles.primaryOpenBtnText}>PDF Aç</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Flat Search Field */}
      <View
        style={[
          styles.searchField,
          { backgroundColor: theme.searchBg, borderColor: theme.separator },
        ]}
      >
        <Ionicons name="search" size={16} color={theme.tertiaryText} />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="PDF ara..."
          placeholderTextColor={theme.tertiaryText}
          style={[styles.searchInput, { color: theme.text }]}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={16} color={theme.tertiaryText} />
          </TouchableOpacity>
        )}
      </View>

      {/* Single Flat Filter + Folder Strip */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabsRow}
      >
        {FILTER_TABS.map((tab) => {
          const active = !selectedFolderId && activeFilter === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              activeOpacity={0.7}
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                setSelectedFolderId(null);
                setActiveFilter(tab.key);
              }}
              style={[
                styles.tabChip,
                {
                  backgroundColor: active ? theme.text : 'transparent',
                  borderColor: active ? theme.text : theme.separator,
                },
              ]}
            >
              <Text
                style={[
                  styles.tabChipText,
                  { color: active ? theme.background : theme.secondaryText },
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}

        <View style={[styles.tabDivider, { backgroundColor: theme.separator }]} />

        {folders.map((folder) => {
          const active = selectedFolderId === folder.id;
          return (
            <TouchableOpacity
              key={folder.id}
              activeOpacity={0.7}
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                setSelectedFolderId(active ? null : folder.id);
              }}
              onLongPress={() => confirmDeleteFolder(folder)}
              style={[
                styles.tabChip,
                {
                  backgroundColor: active ? theme.tintSoft : 'transparent',
                  borderColor: active ? theme.tint : theme.separator,
                },
              ]}
            >
              <View style={[styles.folderDot, { backgroundColor: folder.color }]} />
              <Text
                style={[
                  styles.tabChipText,
                  { color: active ? theme.tint : theme.secondaryText },
                ]}
              >
                {folder.name}
              </Text>
            </TouchableOpacity>
          );
        })}

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => {
            Haptics.selectionAsync().catch(() => {});
            setFolderModalVisible(true);
          }}
          style={[styles.tabChip, { borderColor: theme.separator, borderStyle: 'dashed' }]}
        >
          <Ionicons name="add" size={14} color={theme.secondaryText} />
          <Text style={[styles.tabChipText, { color: theme.secondaryText }]}>Klasör</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Flat List Meta / Sort Bar */}
      <View style={[styles.subBar, { borderBottomColor: theme.separator }]}>
        <Text style={[styles.subBarText, { color: theme.tertiaryText }]}>
          {filteredDocs.length} dosya
          {selectedFolderId && folderMap[selectedFolderId]
            ? ` · ${folderMap[selectedFolderId].name}`
            : ''}
        </Text>
        <TouchableOpacity
          onPress={() => setSortModalVisible(true)}
          style={styles.sortBtn}
        >
          <Text style={[styles.sortText, { color: theme.secondaryText }]}>
            {SORT_LABELS[sortBy]}
          </Text>
          <Ionicons name="chevron-down" size={13} color={theme.secondaryText} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderListItem = ({ item: doc }: { item: PdfDocumentItem }) => {
    const folder = doc.folderId ? folderMap[doc.folderId] : null;
    const noteCount = (doc.annotationCount || 0) + (doc.bookmarkCount || 0);

    return (
      <TouchableOpacity
        activeOpacity={0.65}
        onPress={() => {
          Haptics.selectionAsync().catch(() => {});
          onOpenDocument(doc);
        }}
        onLongPress={() => setActionDoc(doc)}
        style={[styles.docRow, { borderBottomColor: theme.separator }]}
      >
        {/* Flat Minimal Document Icon */}
        <View
          style={[
            styles.docIconSheet,
            { backgroundColor: theme.secondaryBackground, borderColor: theme.separator },
          ]}
        >
          {doc.isEncrypted ? (
            <Ionicons name="lock-closed" size={17} color={theme.secondaryText} />
          ) : (
            <Text style={[styles.docIconTag, { color: theme.danger }]}>PDF</Text>
          )}
        </View>

        {/* Title & Compact Info */}
        <View style={styles.docInfo}>
          <Text style={[styles.docTitle, { color: theme.text }]} numberOfLines={1}>
            {doc.title}
          </Text>
          <Text style={[styles.docMeta, { color: theme.secondaryText }]} numberOfLines={1}>
            {doc.pageCount > 0 ? `S. ${doc.currentPage}/${doc.pageCount}` : 'PDF'}
            {' · '}
            {formatBytes(doc.sizeBytes)}
            {folder ? ` · ${folder.name}` : ''}
            {noteCount > 0 ? ` · ${noteCount} not` : ''}
            {doc.lastOpenedAt ? ` · ${formatRelativeDate(doc.lastOpenedAt)}` : ''}
          </Text>
        </View>

        {/* Subtle Favorite + Overflow */}
        <TouchableOpacity
          onPress={() => {
            Haptics.selectionAsync().catch(() => {});
            onToggleFavorite(doc.id);
          }}
          hitSlop={{ top: 10, bottom: 10, left: 8, right: 8 }}
          style={styles.rowIconBtn}
        >
          <Ionicons
            name={doc.isFavorite ? 'star' : 'star-outline'}
            size={17}
            color={doc.isFavorite ? '#F59E0B' : theme.tertiaryText}
          />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActionDoc(doc)}
          hitSlop={{ top: 10, bottom: 10, left: 8, right: 8 }}
          style={styles.rowIconBtn}
        >
          <Ionicons name="ellipsis-horizontal" size={18} color={theme.tertiaryText} />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  const renderGridItem = ({ item: doc }: { item: PdfDocumentItem }) => {
    const folder = doc.folderId ? folderMap[doc.folderId] : null;
    return (
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => {
          Haptics.selectionAsync().catch(() => {});
          onOpenDocument(doc);
        }}
        onLongPress={() => setActionDoc(doc)}
        style={[
          styles.gridCard,
          { backgroundColor: theme.secondaryBackground, borderColor: theme.separator },
        ]}
      >
        <View style={[styles.gridPreview, { backgroundColor: theme.card, borderColor: theme.separator }]}>
          <View style={styles.gridTopRow}>
            <Text style={[styles.gridPdfTag, { color: theme.danger }]}>PDF</Text>
            {doc.isEncrypted ? (
              <Ionicons name="lock-closed" size={13} color={theme.tertiaryText} />
            ) : doc.isFavorite ? (
              <Ionicons name="star" size={13} color="#F59E0B" />
            ) : null}
          </View>
          <View style={styles.gridMockLines}>
            <View style={[styles.mockLine, { width: '85%', backgroundColor: theme.separator }]} />
            <View style={[styles.mockLine, { width: '70%', backgroundColor: theme.separator }]} />
            <View style={[styles.mockLine, { width: '92%', backgroundColor: theme.separator }]} />
            <View style={[styles.mockLine, { width: '55%', backgroundColor: theme.separator }]} />
          </View>
          <Text style={[styles.gridPageCount, { color: theme.tertiaryText }]}>
            {doc.pageCount > 0 ? `${doc.pageCount} syf` : formatBytes(doc.sizeBytes)}
          </Text>
        </View>

        <View style={styles.gridInfo}>
          <View style={styles.gridTitleRow}>
            <Text style={[styles.gridTitle, { color: theme.text }]} numberOfLines={1}>
              {doc.title}
            </Text>
            <TouchableOpacity onPress={() => setActionDoc(doc)} hitSlop={8}>
              <Ionicons name="ellipsis-horizontal" size={15} color={theme.tertiaryText} />
            </TouchableOpacity>
          </View>
          <Text style={[styles.gridMeta, { color: theme.secondaryText }]} numberOfLines={1}>
            {folder ? folder.name : formatBytes(doc.sizeBytes)}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background, paddingTop: insets.top }]}>
      <FlatList
        key={viewMode}
        data={filteredDocs}
        keyExtractor={(item) => item.id}
        numColumns={viewMode === 'grid' ? 2 : 1}
        ListHeaderComponent={renderHeader}
        renderItem={viewMode === 'grid' ? renderGridItem : renderListItem}
        columnWrapperStyle={viewMode === 'grid' ? styles.gridRow : undefined}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom + 24, 32) }}
        ListFooterComponent={
          filteredDocs.length > 0 ? (
            <TouchableOpacity
              onPress={handleImport}
              activeOpacity={0.7}
              style={[
                styles.bottomAddRow,
                { borderColor: theme.separator, backgroundColor: theme.secondaryBackground },
              ]}
            >
              <Ionicons name="document-attach-outline" size={17} color={theme.tint} />
              <Text style={[styles.bottomAddText, { color: theme.tint }]}>
                Cihazdan başka bir PDF dosyası aç
              </Text>
            </TouchableOpacity>
          ) : undefined
        }
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Ionicons name="document-outline" size={36} color={theme.tertiaryText} />
            <Text style={[styles.emptyTitle, { color: theme.text }]}>
              {searchQuery ? 'Sonuç bulunamadı' : 'Belge yok'}
            </Text>
            <Text style={[styles.emptySub, { color: theme.secondaryText }]}>
              {searchQuery
                ? 'Arama terimini değiştirerek tekrar deneyin.'
                : 'Cihazınızdan bir PDF dosyası seçerek hemen okuyabilirsiniz.'}
            </Text>
            {!searchQuery && (
              <TouchableOpacity
                onPress={handleImport}
                style={[styles.emptyBtn, { backgroundColor: theme.tint }]}
              >
                <Text style={styles.emptyBtnText}>PDF Dosyası Seç</Text>
              </TouchableOpacity>
            )}
          </View>
        }
      />

      {/* DOCUMENT ACTION SHEET */}
      <Modal
        visible={Boolean(actionDoc)}
        transparent
        animationType="fade"
        onRequestClose={() => setActionDoc(null)}
      >
        <Pressable style={styles.sheetBackdrop} onPress={() => setActionDoc(null)}>
          {actionDoc && (
            <Pressable
              style={[
                styles.actionSheet,
                { backgroundColor: theme.elevatedSurface, borderTopColor: theme.separator },
              ]}
              onPress={(e) => e.stopPropagation()}
            >
              <Text style={[styles.sheetTitle, { color: theme.text }]} numberOfLines={1}>
                {actionDoc.title}
              </Text>
              <Text style={[styles.sheetMeta, { color: theme.secondaryText }]}>
                {actionDoc.pageCount > 0 ? `${actionDoc.pageCount} sayfa · ` : ''}
                {formatBytes(actionDoc.sizeBytes)}
                {actionDoc.isEncrypted ? ' · Şifreli' : ''}
              </Text>

              <View style={[styles.actionGroup, { borderColor: theme.separator }]}>
                <TouchableOpacity
                  onPress={() => {
                    const target = actionDoc;
                    setActionDoc(null);
                    onOpenDocument(target);
                  }}
                  style={[styles.actionRow, { borderBottomColor: theme.separator }]}
                >
                  <Ionicons name="open-outline" size={18} color={theme.text} />
                  <Text style={[styles.actionRowText, { color: theme.text }]}>Aç</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    onToggleFavorite(actionDoc.id);
                    setActionDoc(null);
                  }}
                  style={[styles.actionRow, { borderBottomColor: theme.separator }]}
                >
                  <Ionicons
                    name={actionDoc.isFavorite ? 'star' : 'star-outline'}
                    size={18}
                    color={theme.text}
                  />
                  <Text style={[styles.actionRowText, { color: theme.text }]}>
                    {actionDoc.isFavorite ? 'Favorilerden Çıkar' : 'Favorilere Ekle'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    const target = actionDoc;
                    setActionDoc(null);
                    setMoveSheetDoc(target);
                  }}
                  style={[styles.actionRow, { borderBottomColor: theme.separator }]}
                >
                  <Ionicons name="folder-outline" size={18} color={theme.text} />
                  <Text style={[styles.actionRowText, { color: theme.text }]}>Klasöre Taşı</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    const target = actionDoc;
                    setActionDoc(null);
                    setRenameInput(target.title);
                    setRenameDoc(target);
                  }}
                  style={[styles.actionRow, { borderBottomColor: theme.separator }]}
                >
                  <Ionicons name="create-outline" size={18} color={theme.text} />
                  <Text style={[styles.actionRowText, { color: theme.text }]}>Yeniden Adlandır</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={async () => {
                    const target = actionDoc;
                    setActionDoc(null);
                    await sharePdfDocument(target);
                  }}
                  style={[styles.actionRow, { borderBottomColor: theme.separator }]}
                >
                  <Ionicons name="share-outline" size={18} color={theme.text} />
                  <Text style={[styles.actionRowText, { color: theme.text }]}>Paylaş / İndir</Text>
                </TouchableOpacity>

                {Platform.OS !== 'web' && (
                  <TouchableOpacity
                    onPress={async () => {
                      const target = actionDoc;
                      setActionDoc(null);
                      const ok = await previewPdfWithIOSQuickLook(target);
                      if (!ok) {
                        Alert.alert('Bilgi', 'Quick Look kullanılamıyor.');
                      }
                    }}
                    style={[styles.actionRow, { borderBottomColor: theme.separator }]}
                  >
                    <Ionicons name="eye-outline" size={18} color={theme.text} />
                    <Text style={[styles.actionRowText, { color: theme.text }]}>
                      iOS Quick Look
                    </Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  onPress={() => {
                    const target = actionDoc;
                    setActionDoc(null);
                    confirmDeleteDoc(target);
                  }}
                  style={[styles.actionRow, { borderBottomWidth: 0 }]}
                >
                  <Ionicons name="trash-outline" size={18} color={theme.danger} />
                  <Text style={[styles.actionRowText, { color: theme.danger }]}>Sil</Text>
                </TouchableOpacity>
              </View>
            </Pressable>
          )}
        </Pressable>
      </Modal>

      {/* MOVE TO FOLDER SHEET */}
      <Modal
        visible={Boolean(moveSheetDoc)}
        transparent
        animationType="fade"
        onRequestClose={() => setMoveSheetDoc(null)}
      >
        <Pressable style={styles.sheetBackdrop} onPress={() => setMoveSheetDoc(null)}>
          {moveSheetDoc && (
            <Pressable
              style={[
                styles.actionSheet,
                { backgroundColor: theme.elevatedSurface, borderTopColor: theme.separator },
              ]}
              onPress={(e) => e.stopPropagation()}
            >
              <Text style={[styles.sheetTitle, { color: theme.text }]}>Klasöre Taşı</Text>
              <Text style={[styles.sheetMeta, { color: theme.secondaryText }]}>
                {moveSheetDoc.title}
              </Text>

              <View style={[styles.actionGroup, { borderColor: theme.separator }]}>
                <TouchableOpacity
                  onPress={() => {
                    onMoveDocument(moveSheetDoc.id, null);
                    setMoveSheetDoc(null);
                  }}
                  style={[styles.actionRow, { borderBottomColor: theme.separator }]}
                >
                  <Text style={[styles.actionRowText, { color: theme.text, flex: 1 }]}>
                    Klasörsüz
                  </Text>
                  {moveSheetDoc.folderId === null && (
                    <Ionicons name="checkmark" size={18} color={theme.tint} />
                  )}
                </TouchableOpacity>

                {folders.map((f, i) => (
                  <TouchableOpacity
                    key={f.id}
                    onPress={() => {
                      onMoveDocument(moveSheetDoc.id, f.id);
                      setMoveSheetDoc(null);
                    }}
                    style={[
                      styles.actionRow,
                      i < folders.length - 1
                        ? { borderBottomColor: theme.separator }
                        : { borderBottomWidth: 0 },
                    ]}
                  >
                    <View style={[styles.folderDot, { backgroundColor: f.color }]} />
                    <Text style={[styles.actionRowText, { color: theme.text, flex: 1 }]}>
                      {f.name}
                    </Text>
                    {moveSheetDoc.folderId === f.id && (
                      <Ionicons name="checkmark" size={18} color={theme.tint} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </Pressable>
          )}
        </Pressable>
      </Modal>

      {/* RENAME DOCUMENT MODAL */}
      <Modal
        visible={Boolean(renameDoc)}
        transparent
        animationType="fade"
        onRequestClose={() => setRenameDoc(null)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.centerBackdrop}
        >
          <View
            style={[
              styles.dialogCard,
              { backgroundColor: theme.elevatedSurface, borderColor: theme.separator },
            ]}
          >
            <Text style={[styles.dialogTitle, { color: theme.text }]}>Yeniden Adlandır</Text>
            <TextInput
              value={renameInput}
              onChangeText={setRenameInput}
              autoFocus
              placeholder="Belge adı"
              placeholderTextColor={theme.tertiaryText}
              style={[
                styles.dialogInput,
                {
                  backgroundColor: theme.searchBg,
                  color: theme.text,
                  borderColor: theme.separator,
                },
              ]}
            />
            <View style={styles.dialogBtns}>
              <TouchableOpacity
                onPress={() => setRenameDoc(null)}
                style={[styles.dialogBtn, { backgroundColor: theme.searchBg }]}
              >
                <Text style={[styles.dialogBtnText, { color: theme.text }]}>İptal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  if (renameDoc && renameInput.trim()) {
                    onRenameDocument(renameDoc.id, renameInput.trim());
                  }
                  setRenameDoc(null);
                }}
                style={[styles.dialogBtn, { backgroundColor: theme.tint }]}
              >
                <Text style={[styles.dialogBtnText, { color: '#FFFFFF' }]}>Kaydet</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* NEW FOLDER MODAL */}
      <Modal
        visible={folderModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setFolderModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.centerBackdrop}
        >
          <View
            style={[
              styles.dialogCard,
              { backgroundColor: theme.elevatedSurface, borderColor: theme.separator },
            ]}
          >
            <Text style={[styles.dialogTitle, { color: theme.text }]}>Yeni Klasör</Text>

            <TextInput
              value={folderName}
              onChangeText={setFolderName}
              autoFocus
              placeholder="Klasör adı"
              placeholderTextColor={theme.tertiaryText}
              style={[
                styles.dialogInput,
                {
                  backgroundColor: theme.searchBg,
                  color: theme.text,
                  borderColor: theme.separator,
                },
              ]}
            />

            <View style={styles.swatchRow}>
              {FOLDER_COLORS.map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => setFolderColor(c)}
                  style={[
                    styles.swatchDot,
                    { backgroundColor: c },
                    folderColor === c && { borderWidth: 2, borderColor: theme.text },
                  ]}
                />
              ))}
            </View>

            <View style={styles.dialogBtns}>
              <TouchableOpacity
                onPress={() => setFolderModalVisible(false)}
                style={[styles.dialogBtn, { backgroundColor: theme.searchBg }]}
              >
                <Text style={[styles.dialogBtnText, { color: theme.text }]}>İptal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleCreateFolderSubmit}
                style={[styles.dialogBtn, { backgroundColor: theme.tint }]}
              >
                <Text style={[styles.dialogBtnText, { color: '#FFFFFF' }]}>Oluştur</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* SORT MODAL */}
      <Modal
        visible={sortModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setSortModalVisible(false)}
      >
        <Pressable style={styles.sheetBackdrop} onPress={() => setSortModalVisible(false)}>
          <Pressable
            style={[
              styles.actionSheet,
              { backgroundColor: theme.elevatedSurface, borderTopColor: theme.separator },
            ]}
            onPress={(e) => e.stopPropagation()}
          >
            <Text style={[styles.sheetTitle, { color: theme.text, marginBottom: 12 }]}>
              Sırala
            </Text>
            <View style={[styles.actionGroup, { borderColor: theme.separator }]}>
              {(Object.keys(SORT_LABELS) as LibrarySort[]).map((key, idx, arr) => (
                <TouchableOpacity
                  key={key}
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    setSortBy(key);
                    setSortModalVisible(false);
                  }}
                  style={[
                    styles.actionRow,
                    idx < arr.length - 1
                      ? { borderBottomColor: theme.separator }
                      : { borderBottomWidth: 0 },
                  ]}
                >
                  <Text style={[styles.actionRowText, { color: theme.text, flex: 1 }]}>
                    {SORT_LABELS[key]}
                  </Text>
                  {sortBy === key && <Ionicons name="checkmark" size={18} color={theme.tint} />}
                </TouchableOpacity>
              ))}
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerBlock: { paddingTop: 12 },

  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  topRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryOpenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    height: 34,
    borderRadius: 8,
  },
  primaryOpenBtnText: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '600',
  },

  searchField: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    paddingHorizontal: 11,
    height: 38,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 8,
    marginBottom: 12,
  },
  searchInput: { flex: 1, fontSize: 14.5, paddingVertical: 0 },

  tabsRow: {
    paddingHorizontal: 16,
    gap: 7,
    paddingBottom: 12,
    alignItems: 'center',
  },
  tabChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    height: 30,
    borderRadius: 7,
    borderWidth: StyleSheet.hairlineWidth,
  },
  tabChipText: { fontSize: 12.5, fontWeight: '500' },
  tabDivider: { width: 1, height: 18, marginHorizontal: 2 },
  folderDot: { width: 7, height: 7, borderRadius: 3.5 },

  subBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  subBarText: { fontSize: 12, fontWeight: '500' },
  sortBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  sortText: { fontSize: 12, fontWeight: '500' },

  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  docIconSheet: {
    width: 38,
    height: 46,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docIconTag: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  docInfo: { flex: 1, gap: 3 },
  docTitle: { fontSize: 15, fontWeight: '600', letterSpacing: -0.2 },
  docMeta: { fontSize: 12 },
  rowIconBtn: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },

  gridRow: { paddingHorizontal: 16, gap: 12, marginTop: 12 },
  gridCard: {
    flex: 1,
    maxWidth: '48.4%',
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 10,
    gap: 8,
  },
  gridPreview: {
    height: 118,
    borderRadius: 6,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 10,
    justifyContent: 'space-between',
  },
  gridTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  gridPdfTag: { fontSize: 10, fontWeight: '800' },
  gridMockLines: { gap: 6 },
  mockLine: { height: 3, borderRadius: 2 },
  gridPageCount: { fontSize: 10.5, fontWeight: '500' },
  gridInfo: { gap: 2 },
  gridTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  gridTitle: { flex: 1, fontSize: 13.5, fontWeight: '600' },
  gridMeta: { fontSize: 11.5 },

  bottomAddRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    margin: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },
  bottomAddText: { fontSize: 13.5, fontWeight: '600' },

  emptyWrap: {
    alignItems: 'center',
    paddingVertical: 64,
    paddingHorizontal: 32,
    gap: 8,
  },
  emptyTitle: { fontSize: 16, fontWeight: '600', marginTop: 4 },
  emptySub: { fontSize: 13.5, textAlign: 'center', lineHeight: 19 },
  emptyBtn: {
    marginTop: 10,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
  },
  emptyBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },

  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'flex-end',
  },
  actionSheet: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 28,
  },
  sheetTitle: { fontSize: 15.5, fontWeight: '600' },
  sheetMeta: { fontSize: 12, marginTop: 2, marginBottom: 14 },
  actionGroup: {
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  actionRowText: { fontSize: 14.5, fontWeight: '500' },

  centerBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  dialogCard: {
    width: '100%',
    maxWidth: 320,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 18,
  },
  dialogTitle: { fontSize: 16, fontWeight: '600', marginBottom: 12 },
  dialogInput: {
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    height: 40,
    paddingHorizontal: 12,
    fontSize: 14.5,
    marginBottom: 12,
  },
  swatchRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  swatchDot: { width: 24, height: 24, borderRadius: 12 },
  dialogBtns: { flexDirection: 'row', gap: 8 },
  dialogBtn: {
    flex: 1,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialogBtnText: { fontSize: 14, fontWeight: '600' },
});
