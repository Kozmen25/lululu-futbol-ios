import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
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
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { AnnotationToolbar } from '../components/AnnotationToolbar';
import { AppearanceSheet } from '../components/AppearanceSheet';
import { NavigationDrawerModal } from '../components/NavigationDrawerModal';
import { buildPdfViewerHtml, PDF_VIEWER_BASE_URL } from '../reader/pdfViewerHtml';
import {
  exportAnnotationsReport,
  loadDocumentAnnotations,
  previewPdfWithIOSQuickLook,
  readPdfBase64,
  saveDocumentAnnotations,
  sharePdfDocument,
} from '../services/storage';
import {
  DARK_THEME,
  HIGHLIGHTER_COLORS,
  IOSThemeColors,
  LIGHT_THEME,
  NOTE_COLORS,
  PEN_COLORS,
  READING_THEME_META,
} from '../theme/iosTheme';
import {
  AnnotationStroke,
  AnnotationTool,
  BookmarkItem,
  DocumentAnnotations,
  EMPTY_ANNOTATIONS,
  OutlineNode,
  PdfDocumentItem,
  ReaderSettings,
  SearchMatchItem,
  StickyNoteItem,
} from '../types/pdf';
import { clamp, formatBytes, generateId } from '../utils/formatters';

function KeepAwakeActive() {
  useKeepAwake();
  return null;
}

interface ReaderScreenProps {
  document: PdfDocumentItem;
  appTheme: IOSThemeColors;
  settings: ReaderSettings;
  onUpdateSettings: (partial: Partial<ReaderSettings>) => void;
  onUpdateDocumentMeta: (docId: string, patch: Partial<PdfDocumentItem>) => void;
  onClose: () => void;
}

const CHUNK_SIZE = 380_000;

export function ReaderScreen({
  document: doc,
  appTheme,
  settings,
  onUpdateSettings,
  onUpdateDocumentMeta,
  onClose,
}: ReaderScreenProps) {
  const insets = useSafeAreaInsets();
  const webViewRef = useRef<WebView<Record<string, unknown>>>(null);
  const iframeRef = useRef<any>(null);
  const viewerHtml = useMemo(() => buildPdfViewerHtml(), []);

  // Adaptive chrome theme: automatically switch to dark chrome in Night reading mode
  const chromeTheme: IOSThemeColors =
    settings.readingTheme === 'night'
      ? DARK_THEME
      : appTheme.isDark
      ? DARK_THEME
      : LIGHT_THEME;

  const readerBg = READING_THEME_META[settings.readingTheme].bg;

  // Core viewer state
  const [engineReady, setEngineReady] = useState(false);
  const [pdfLoaded, setPdfLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [numPages, setNumPages] = useState<number>(doc.pageCount || 1);
  const [currentPage, setCurrentPage] = useState<number>(doc.currentPage || 1);
  const [zoom, setZoom] = useState<number>(1.0);
  const [chromeVisible, setChromeVisible] = useState<boolean>(true);

  // Navigation & metadata
  const [outline, setOutline] = useState<OutlineNode[]>([]);
  const [thumbnails, setThumbnails] = useState<Record<number, string>>({});
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [appearanceVisible, setAppearanceVisible] = useState(false);
  const [moreMenuVisible, setMoreMenuVisible] = useState(false);
  const [jumpModalVisible, setJumpModalVisible] = useState(false);
  const [jumpInput, setJumpInput] = useState('');

  // Search state
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchTotal, setSearchTotal] = useState(0);
  const [searchActiveIndex, setSearchActiveIndex] = useState(-1);
  const [searchMatches, setSearchMatches] = useState<SearchMatchItem[]>([]);
  const [searchResultsExpanded, setSearchResultsExpanded] = useState(false);
  const [searching, setSearching] = useState(false);

  // Annotations state
  const [annotations, setAnnotations] = useState<DocumentAnnotations>(EMPTY_ANNOTATIONS);
  const [annotationsLoaded, setAnnotationsLoaded] = useState(false);
  const [annotMode, setAnnotMode] = useState(false);
  const [annotTool, setAnnotTool] = useState<AnnotationTool>('none');
  const [penColor, setPenColor] = useState<string>(PEN_COLORS[0]);
  const [highlighterColor, setHighlighterColor] = useState<string>(HIGHLIGHTER_COLORS[0]);
  const [strokeWidth, setStrokeWidth] = useState<number>(4.5);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  // Password modal state
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Sticky Note modal state
  const [noteModalVisible, setNoteModalVisible] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [draftNotePos, setDraftNotePos] = useState<{ page: number; x: number; y: number } | null>(
    null
  );
  const [draftNoteText, setDraftNoteText] = useState('');
  const [draftNoteColor, setDraftNoteColor] = useState(NOTE_COLORS[0]);

  // Scrubber state
  const scrubberWidthRef = useRef(260);
  const [scrubbingPage, setScrubbingPage] = useState<number | null>(null);

  const annotationsRef = useRef<DocumentAnnotations>(annotations);
  annotationsRef.current = annotations;

  const injectBridge = useCallback((code: string) => {
    if (Platform.OS === 'web') {
      iframeRef.current?.contentWindow?.postMessage(
        { __luminaToEngine: true, code },
        '*'
      );
      return;
    }
    webViewRef.current?.injectJavaScript(`(function(){ try { ${code} } catch(e){} })(); true;`);
  }, []);

  // Load persisted annotations for this document
  useEffect(() => {
    let active = true;
    loadDocumentAnnotations(doc.id).then((loaded) => {
      if (!active) return;
      setAnnotations(loaded);
      setAnnotationsLoaded(true);
    });
    return () => {
      active = false;
    };
  }, [doc.id]);

  // Stream PDF file into WebView once engine & annotations are ready
  useEffect(() => {
    if (!engineReady || !annotationsLoaded) return;
    let cancelled = false;

    const streamPdf = async () => {
      try {
        setLoadError(null);
        const base64 = await readPdfBase64(doc.uri);
        if (cancelled) return;

        const totalChunks = Math.max(1, Math.ceil(base64.length / CHUNK_SIZE));
        const initPayload = JSON.stringify({
          readingTheme: settings.readingTheme,
          scrollMode: settings.scrollMode,
          showPageBadge: settings.showPageBadge,
        });
        const annotPayload = JSON.stringify({
          strokes: annotationsRef.current.strokes,
          notes: annotationsRef.current.notes,
        });

        injectBridge(
          `window.LuminaBridge.beginPdf(${totalChunks}, ${doc.currentPage || 1}, ${initPayload}, ${annotPayload});`
        );

        for (let i = 0; i < totalChunks; i++) {
          if (cancelled) return;
          const chunk = base64.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
          injectBridge(`window.LuminaBridge.pushPdfChunk(${i}, ${JSON.stringify(chunk)});`);
        }

        injectBridge(`window.LuminaBridge.finishPdf("");`);
      } catch (err: any) {
        if (!cancelled) {
          setLoadError(err?.message || 'PDF dosyası okunamadı.');
        }
      }
    };

    streamPdf();
    return () => {
      cancelled = true;
    };
  }, [engineReady, annotationsLoaded, doc.uri, doc.id]);

  // Sync reader settings into WebView
  useEffect(() => {
    if (!engineReady) return;
    injectBridge(`window.LuminaBridge.setTheme(${JSON.stringify(settings.readingTheme)});`);
  }, [settings.readingTheme, engineReady, injectBridge]);

  useEffect(() => {
    if (!engineReady || !pdfLoaded) return;
    injectBridge(`window.LuminaBridge.setScrollMode(${JSON.stringify(settings.scrollMode)});`);
  }, [settings.scrollMode, engineReady, pdfLoaded, injectBridge]);

  useEffect(() => {
    if (!engineReady || !pdfLoaded) return;
    injectBridge(`window.LuminaBridge.setShowPageBadge(${settings.showPageBadge ? 'true' : 'false'});`);
  }, [settings.showPageBadge, engineReady, pdfLoaded, injectBridge]);

  // Sync annotation tool into WebView
  const activeColor = annotTool === 'highlighter' ? highlighterColor : penColor;
  useEffect(() => {
    if (!engineReady) return;
    const effectiveTool: AnnotationTool = annotMode ? annotTool : 'none';
    injectBridge(
      `window.LuminaBridge.setAnnotationTool(${JSON.stringify(effectiveTool)}, ${JSON.stringify(
        activeColor
      )}, ${strokeWidth});`
    );
  }, [annotMode, annotTool, activeColor, strokeWidth, engineReady, injectBridge]);

  const persistAnnotations = useCallback(
    (next: DocumentAnnotations) => {
      setAnnotations(next);
      saveDocumentAnnotations(doc.id, next).catch(() => {});
      onUpdateDocumentMeta(doc.id, {
        annotationCount: next.strokes.length + next.notes.length,
        bookmarkCount: next.bookmarks.length,
      });
    },
    [doc.id, onUpdateDocumentMeta]
  );

  // Handle messages from WebView or Web iframe engine
  const handleEnginePayload = useCallback(
    (msg: any) => {
      if (!msg || typeof msg !== 'object') return;

      switch (msg.type) {
        case 'ENGINE_READY':
          setEngineReady(true);
          break;

        case 'PDF_LOADED':
          setPdfLoaded(true);
          setPasswordModalVisible(false);
          setPasswordError(false);
          setNumPages(msg.numPages || 1);
          setCurrentPage(msg.currentPage || 1);
          onUpdateDocumentMeta(doc.id, {
            pageCount: msg.numPages || 1,
            currentPage: msg.currentPage || 1,
            lastOpenedAt: Date.now(),
            ...(msg.isEncrypted ? { isEncrypted: true } : {}),
          });
          break;

        case 'PASSWORD_REQUIRED':
          setPasswordError(Boolean(msg.incorrect));
          setPasswordModalVisible(true);
          onUpdateDocumentMeta(doc.id, { isEncrypted: true });
          break;

        case 'LOAD_ERROR':
          setLoadError(msg.message || 'Belge yüklenirken hata oluştu.');
          break;

        case 'PAGE_CHANGED':
          if (typeof msg.page === 'number') {
            setCurrentPage(msg.page);
            onUpdateDocumentMeta(doc.id, { currentPage: msg.page, lastOpenedAt: Date.now() });
          }
          break;

        case 'ZOOM_CHANGED':
          if (typeof msg.zoom === 'number') {
            setZoom(msg.zoom);
          }
          break;

        case 'TOGGLE_CHROME':
          if (!annotMode && !searchOpen && settings.autoHideChrome) {
            setChromeVisible((prev) => !prev);
          }
          break;

        case 'OUTLINE_LOADED':
          setOutline(Array.isArray(msg.outline) ? msg.outline : []);
          break;

        case 'THUMBNAIL_READY':
          if (msg.page && msg.dataUrl) {
            setThumbnails((prev) => ({ ...prev, [msg.page]: msg.dataUrl }));
          }
          break;

        case 'SEARCH_RESULTS':
          setSearching(false);
          setSearchTotal(msg.total || 0);
          setSearchActiveIndex(typeof msg.activeIndex === 'number' ? msg.activeIndex : -1);
          setSearchMatches(Array.isArray(msg.matches) ? msg.matches : []);
          break;

        case 'SEARCH_ACTIVE_CHANGED':
          setSearchActiveIndex(typeof msg.activeIndex === 'number' ? msg.activeIndex : -1);
          break;

        case 'STROKES_UPDATED': {
          const strokes: AnnotationStroke[] = Array.isArray(msg.strokes) ? msg.strokes : [];
          setCanUndo(Boolean(msg.canUndo));
          setCanRedo(Boolean(msg.canRedo));
          const next: DocumentAnnotations = {
            ...annotationsRef.current,
            strokes,
          };
          persistAnnotations(next);
          break;
        }

        case 'REQUEST_NEW_NOTE':
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
          setEditingNoteId(null);
          setDraftNotePos({ page: msg.page, x: msg.x, y: msg.y });
          setDraftNoteText('');
          setDraftNoteColor(NOTE_COLORS[0]);
          setNoteModalVisible(true);
          break;

        case 'OPEN_NOTE': {
          const found = annotationsRef.current.notes.find((n) => n.id === msg.noteId);
          if (found) {
            Haptics.selectionAsync().catch(() => {});
            setEditingNoteId(found.id);
            setDraftNotePos({ page: found.page, x: found.x, y: found.y });
            setDraftNoteText(found.text);
            setDraftNoteColor(found.color || NOTE_COLORS[0]);
            setNoteModalVisible(true);
          }
          break;
        }
      }
    },
    [annotMode, doc.id, onUpdateDocumentMeta, persistAnnotations, searchOpen, settings.autoHideChrome]
  );

  const handleWebViewMessage = useCallback(
    (event: WebViewMessageEvent) => {
      try {
        const parsed = JSON.parse(event.nativeEvent.data);
        handleEnginePayload(parsed);
      } catch {
        // Ignore malformed messages
      }
    },
    [handleEnginePayload]
  );

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const onWindowMessage = (ev: any) => {
      if (ev?.data?.__luminaFromEngine && ev.data.payload) {
        handleEnginePayload(ev.data.payload);
      }
    };
    (globalThis as any).window?.addEventListener('message', onWindowMessage);
    return () => {
      (globalThis as any).window?.removeEventListener('message', onWindowMessage);
    };
  }, [handleEnginePayload]);

  // Navigation helpers
  const goToPage = useCallback(
    (page: number) => {
      const target = clamp(Math.round(page), 1, Math.max(1, numPages));
      setCurrentPage(target);
      injectBridge(`window.LuminaBridge.goToPage(${target});`);
    },
    [injectBridge, numPages]
  );

  const handleRequestThumbnails = useCallback(
    (startPage: number, endPage: number) => {
      injectBridge(`window.LuminaBridge.requestThumbnails(${startPage}, ${endPage});`);
    },
    [injectBridge]
  );

  // Bookmark actions
  const currentBookmark = useMemo(
    () => annotations.bookmarks.find((b) => b.page === currentPage) || null,
    [annotations.bookmarks, currentPage]
  );

  const toggleBookmarkCurrentPage = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    if (currentBookmark) {
      const next: DocumentAnnotations = {
        ...annotationsRef.current,
        bookmarks: annotationsRef.current.bookmarks.filter((b) => b.id !== currentBookmark.id),
      };
      persistAnnotations(next);
    } else {
      const bm: BookmarkItem = {
        id: generateId('bm'),
        page: currentPage,
        title: `Sayfa ${currentPage}`,
        createdAt: Date.now(),
      };
      const next: DocumentAnnotations = {
        ...annotationsRef.current,
        bookmarks: [...annotationsRef.current.bookmarks, bm],
      };
      persistAnnotations(next);
    }
  }, [currentBookmark, currentPage, persistAnnotations]);

  const deleteBookmark = useCallback(
    (id: string) => {
      const next: DocumentAnnotations = {
        ...annotationsRef.current,
        bookmarks: annotationsRef.current.bookmarks.filter((b) => b.id !== id),
      };
      persistAnnotations(next);
    },
    [persistAnnotations]
  );

  // Sticky Note actions
  const handleSaveNote = () => {
    const trimmed = draftNoteText.trim();
    if (!trimmed) {
      setNoteModalVisible(false);
      return;
    }

    let nextNotes: StickyNoteItem[];
    if (editingNoteId) {
      nextNotes = annotations.notes.map((n) =>
        n.id === editingNoteId
          ? { ...n, text: trimmed, color: draftNoteColor, updatedAt: Date.now() }
          : n
      );
    } else if (draftNotePos) {
      const created: StickyNoteItem = {
        id: generateId('note'),
        page: draftNotePos.page,
        x: draftNotePos.x,
        y: draftNotePos.y,
        text: trimmed,
        color: draftNoteColor,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      nextNotes = [...annotations.notes, created];
    } else {
      nextNotes = annotations.notes;
    }

    const next: DocumentAnnotations = { ...annotations, notes: nextNotes };
    persistAnnotations(next);
    injectBridge(`window.LuminaBridge.setNotes(${JSON.stringify(nextNotes)});`);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setNoteModalVisible(false);
  };

  const handleDeleteNote = () => {
    if (!editingNoteId) {
      setNoteModalVisible(false);
      return;
    }
    const nextNotes = annotations.notes.filter((n) => n.id !== editingNoteId);
    const next: DocumentAnnotations = { ...annotations, notes: nextNotes };
    persistAnnotations(next);
    injectBridge(`window.LuminaBridge.setNotes(${JSON.stringify(nextNotes)});`);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setNoteModalVisible(false);
  };

  // Search actions
  const runSearch = useCallback(
    (q: string) => {
      setSearchQuery(q);
      if (!q.trim()) {
        setSearchTotal(0);
        setSearchActiveIndex(-1);
        setSearchMatches([]);
        setSearchResultsExpanded(false);
        injectBridge(`window.LuminaBridge.search("");`);
        return;
      }
      setSearching(true);
      injectBridge(`window.LuminaBridge.search(${JSON.stringify(q)});`);
    },
    [injectBridge]
  );

  const closeSearch = () => {
    setSearchOpen(false);
    setSearchResultsExpanded(false);
    runSearch('');
  };

  // Annotation mode toggles
  const toggleAnnotationMode = () => {
    Haptics.selectionAsync().catch(() => {});
    if (annotMode) {
      setAnnotMode(false);
      setAnnotTool('none');
    } else {
      setSearchOpen(false);
      setChromeVisible(true);
      setAnnotMode(true);
      setAnnotTool('pen');
    }
  };

  const handleClearCurrentPage = () => {
    Alert.alert(
      'Sayfa Çizimlerini Temizle',
      `Sayfa ${currentPage} üzerindeki tüm kalem ve fosforlu işaretlemeleri silmek istiyor musunuz?`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Temizle',
          style: 'destructive',
          onPress: () => {
            injectBridge(`window.LuminaBridge.clearPageStrokes(${currentPage});`);
          },
        },
      ]
    );
  };

  // Password submission
  const handleSubmitPassword = () => {
    if (!passwordInput) return;
    setPasswordError(false);
    injectBridge(`window.LuminaBridge.retryWithPassword(${JSON.stringify(passwordInput)});`);
  };

  // Page scrubber gesture
  const scrubPanResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
          const x = evt.nativeEvent.locationX;
          const pct = clamp(x / Math.max(1, scrubberWidthRef.current), 0, 1);
          const p = Math.max(1, Math.round(pct * (numPages - 1)) + 1);
          setScrubbingPage(p);
        },
        onPanResponderMove: (evt) => {
          const x = evt.nativeEvent.locationX;
          const pct = clamp(x / Math.max(1, scrubberWidthRef.current), 0, 1);
          const p = Math.max(1, Math.round(pct * (numPages - 1)) + 1);
          setScrubbingPage(p);
        },
        onPanResponderRelease: (evt) => {
          const x = evt.nativeEvent.locationX;
          const pct = clamp(x / Math.max(1, scrubberWidthRef.current), 0, 1);
          const p = Math.max(1, Math.round(pct * (numPages - 1)) + 1);
          setScrubbingPage(null);
          Haptics.selectionAsync().catch(() => {});
          goToPage(p);
        },
        onPanResponderTerminate: () => setScrubbingPage(null),
      }),
    [numPages, goToPage]
  );

  const displayedPage = scrubbingPage ?? currentPage;
  const progressRatio = numPages > 1 ? (displayedPage - 1) / (numPages - 1) : 1;

  return (
    <View style={[styles.container, { backgroundColor: readerBg }]}>
      {settings.keepAwake && <KeepAwakeActive />}

      {/* Main Embedded PDF.js Engine (WKWebView on iOS, iframe on Web preview) */}
      {Platform.OS === 'web' ? (
        React.createElement('iframe', {
          ref: iframeRef,
          srcDoc: viewerHtml,
          title: 'Lumina PDF Viewer',
          style: {
            width: '100%',
            height: '100%',
            border: 'none',
            backgroundColor: readerBg,
            display: 'block',
          },
        })
      ) : (
        <WebView<Record<string, unknown>>
          ref={webViewRef}
          source={{ html: viewerHtml, baseUrl: PDF_VIEWER_BASE_URL }}
          originWhitelist={['*']}
          javaScriptEnabled
          domStorageEnabled
          allowFileAccess
          allowUniversalAccessFromFileURLs
          allowsInlineMediaPlayback
          bounces={false}
          scrollEnabled={false}
          style={[styles.webView, { backgroundColor: readerBg }]}
          onMessage={handleWebViewMessage}
        />
      )}

      {/* Load Error Overlay */}
      {loadError && (
        <View style={[styles.errorOverlay, { backgroundColor: chromeTheme.background }]}>
          <Ionicons name="alert-circle-outline" size={50} color={chromeTheme.danger} />
          <Text style={[styles.errorTitle, { color: chromeTheme.text }]}>Belge Açılamadı</Text>
          <Text style={[styles.errorMsg, { color: chromeTheme.secondaryText }]}>{loadError}</Text>
          <TouchableOpacity
            onPress={onClose}
            style={[styles.errorBtn, { backgroundColor: chromeTheme.tint }]}
          >
            <Text style={styles.errorBtnText}>Kütüphaneye Dön</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* FLAT TOP HEADER */}
      {chromeVisible && (
        <View style={styles.topOverlay} pointerEvents="box-none">
          <View
            style={[
              styles.topBar,
              {
                paddingTop: insets.top + 6,
                backgroundColor: chromeTheme.background,
                borderBottomColor: chromeTheme.separator,
              },
            ]}
          >
            <TouchableOpacity
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                onClose();
              }}
              style={styles.backBtn}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="chevron-back" size={22} color={chromeTheme.tint} />
            </TouchableOpacity>

            <View style={styles.titleBlock}>
              <Text
                style={[styles.docTitle, { color: chromeTheme.text }]}
                numberOfLines={1}
              >
                {doc.title}
              </Text>
              <Text style={[styles.docSubtitle, { color: chromeTheme.tertiaryText }]}>
                {pdfLoaded ? `${currentPage} / ${numPages}` : 'Yükleniyor...'}
              </Text>
            </View>

            <View style={styles.topActions}>
              <TouchableOpacity
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  if (searchOpen) closeSearch();
                  else {
                    setAnnotMode(false);
                    setAnnotTool('none');
                    setSearchOpen(true);
                  }
                }}
                style={[
                  styles.topIconBtn,
                  searchOpen && { backgroundColor: chromeTheme.tintSoft },
                ]}
              >
                <Ionicons
                  name="search-outline"
                  size={19}
                  color={searchOpen ? chromeTheme.tint : chromeTheme.text}
                />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  setDrawerVisible(true);
                }}
                style={styles.topIconBtn}
              >
                <Ionicons name="list-outline" size={20} color={chromeTheme.text} />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={toggleAnnotationMode}
                style={[
                  styles.topIconBtn,
                  annotMode && { backgroundColor: chromeTheme.tintSoft },
                ]}
              >
                <Ionicons
                  name="pencil-outline"
                  size={19}
                  color={annotMode ? chromeTheme.tint : chromeTheme.text}
                />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  setAppearanceVisible(true);
                }}
                style={styles.topIconBtn}
              >
                <Text style={[styles.aaIconText, { color: chromeTheme.text }]}>Aa</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  setMoreMenuVisible(true);
                }}
                style={styles.topIconBtn}
              >
                <Ionicons name="ellipsis-horizontal" size={19} color={chromeTheme.text} />
              </TouchableOpacity>
            </View>
          </View>

          {/* INLINE SEARCH BAR */}
          {searchOpen && (
            <View
              style={[
                styles.searchPanel,
                {
                  backgroundColor: chromeTheme.background,
                  borderBottomColor: chromeTheme.separator,
                },
              ]}
            >
              <View style={styles.searchRow}>
                <View style={[styles.searchInputWrap, { backgroundColor: chromeTheme.searchBg }]}>
                  <Ionicons name="search" size={16} color={chromeTheme.tertiaryText} />
                  <TextInput
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                    onSubmitEditing={() => runSearch(searchQuery)}
                    placeholder="Belgede ara..."
                    placeholderTextColor={chromeTheme.tertiaryText}
                    returnKeyType="search"
                    autoFocus
                    style={[styles.searchInput, { color: chromeTheme.text }]}
                  />
                  {searching ? (
                    <ActivityIndicator size="small" color={chromeTheme.tint} />
                  ) : searchQuery.length > 0 ? (
                    <TouchableOpacity onPress={() => runSearch('')}>
                      <Ionicons name="close-circle" size={17} color={chromeTheme.tertiaryText} />
                    </TouchableOpacity>
                  ) : null}
                </View>

                <TouchableOpacity
                  onPress={() => runSearch(searchQuery)}
                  style={[styles.searchGoBtn, { backgroundColor: chromeTheme.tint }]}
                >
                  <Text style={styles.searchGoText}>Ara</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={closeSearch} style={styles.searchCloseBtn}>
                  <Ionicons name="close" size={20} color={chromeTheme.secondaryText} />
                </TouchableOpacity>
              </View>

              {searchQuery.trim().length > 0 && !searching && (
                <View style={[styles.searchMetaRow, { borderTopColor: chromeTheme.separator }]}>
                  <TouchableOpacity
                    onPress={() =>
                      searchMatches.length > 0 && setSearchResultsExpanded((v) => !v)
                    }
                    style={styles.searchCountBtn}
                  >
                    <Text style={[styles.searchCountText, { color: chromeTheme.secondaryText }]}>
                      {searchTotal > 0
                        ? `${searchActiveIndex + 1} / ${searchTotal} sonuç`
                        : 'Sonuç bulunamadı'}
                    </Text>
                    {searchMatches.length > 0 && (
                      <Ionicons
                        name={searchResultsExpanded ? 'chevron-up' : 'chevron-down'}
                        size={15}
                        color={chromeTheme.tint}
                      />
                    )}
                  </TouchableOpacity>

                  {searchTotal > 0 && (
                    <View style={styles.searchNavBtns}>
                      <TouchableOpacity
                        onPress={() =>
                          injectBridge(`window.LuminaBridge.goToSearchMatch(${searchActiveIndex - 1});`)
                        }
                        style={[styles.searchNavBtn, { backgroundColor: chromeTheme.searchBg }]}
                      >
                        <Ionicons name="chevron-up" size={18} color={chromeTheme.text} />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() =>
                          injectBridge(`window.LuminaBridge.goToSearchMatch(${searchActiveIndex + 1});`)
                        }
                        style={[styles.searchNavBtn, { backgroundColor: chromeTheme.searchBg }]}
                      >
                        <Ionicons name="chevron-down" size={18} color={chromeTheme.text} />
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              )}

              {searchResultsExpanded && searchMatches.length > 0 && (
                <ScrollView
                  style={[styles.searchResultsList, { borderTopColor: chromeTheme.separator }]}
                  keyboardShouldPersistTaps="handled"
                >
                  {searchMatches.map((m, idx) => (
                    <TouchableOpacity
                      key={`${m.page}_${idx}`}
                      onPress={() => {
                        setSearchResultsExpanded(false);
                        injectBridge(`window.LuminaBridge.goToSearchMatch(${idx});`);
                      }}
                      style={[
                        styles.searchResultItem,
                        {
                          borderBottomColor: chromeTheme.separator,
                          backgroundColor:
                            idx === searchActiveIndex ? chromeTheme.tintSoft : 'transparent',
                        },
                      ]}
                    >
                      <Text style={[styles.searchResultPage, { color: chromeTheme.tint }]}>
                        S.{m.page}
                      </Text>
                      <Text
                        style={[styles.searchResultSnippet, { color: chromeTheme.text }]}
                        numberOfLines={1}
                      >
                        {m.snippet}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
            </View>
          )}

          {/* FLOATING ANNOTATION TOOLBAR */}
          {annotMode && (
            <AnnotationToolbar
              theme={chromeTheme}
              tool={annotTool}
              color={activeColor}
              strokeWidth={strokeWidth}
              canUndo={canUndo}
              canRedo={canRedo}
              onSelectTool={(t) => setAnnotTool(t)}
              onSelectColor={(c) => {
                if (annotTool === 'highlighter') setHighlighterColor(c);
                else setPenColor(c);
              }}
              onSelectWidth={setStrokeWidth}
              onUndo={() => injectBridge(`window.LuminaBridge.undoStroke();`)}
              onRedo={() => injectBridge(`window.LuminaBridge.redoStroke();`)}
              onClearPage={handleClearCurrentPage}
              onDone={() => {
                setAnnotMode(false);
                setAnnotTool('none');
              }}
            />
          )}
        </View>
      )}

      {/* FLAT BOTTOM BAR */}
      {chromeVisible && (
        <View style={styles.bottomOverlay} pointerEvents="box-none">
          {scrubbingPage !== null && (
            <View
              style={[
                styles.scrubBubble,
                {
                  backgroundColor: chromeTheme.elevatedSurface,
                  borderColor: chromeTheme.separator,
                },
              ]}
            >
              <Text style={[styles.scrubBubbleText, { color: chromeTheme.text }]}>
                Sayfa {scrubbingPage} / {numPages}
              </Text>
            </View>
          )}

          <View
            style={[
              styles.bottomBar,
              {
                backgroundColor: chromeTheme.background,
                borderTopColor: chromeTheme.separator,
                paddingBottom: Math.max(insets.bottom, 10),
              },
            ]}
          >
            {/* Interactive Page Scrubber */}
            <View style={styles.scrubberRow}>
              <TouchableOpacity
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  injectBridge(`window.LuminaBridge.prevPage();`);
                }}
                disabled={currentPage <= 1}
                style={[styles.pageStepBtn, currentPage <= 1 && { opacity: 0.3 }]}
              >
                <Ionicons name="chevron-back" size={17} color={chromeTheme.text} />
              </TouchableOpacity>

              <View
                style={styles.scrubberTouchArea}
                onLayout={(e) => {
                  scrubberWidthRef.current = e.nativeEvent.layout.width;
                }}
                {...scrubPanResponder.panHandlers}
              >
                <View style={[styles.scrubberTrack, { backgroundColor: chromeTheme.separator }]}>
                  <View
                    style={[
                      styles.scrubberFill,
                      {
                        backgroundColor: chromeTheme.tint,
                        width: `${Math.round(progressRatio * 100)}%`,
                      },
                    ]}
                  />
                </View>
                <View
                  style={[
                    styles.scrubberThumb,
                    {
                      left: `${Math.round(progressRatio * 100)}%`,
                      backgroundColor: chromeTheme.tint,
                    },
                  ]}
                />
              </View>

              <TouchableOpacity
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  injectBridge(`window.LuminaBridge.nextPage();`);
                }}
                disabled={currentPage >= numPages}
                style={[styles.pageStepBtn, currentPage >= numPages && { opacity: 0.3 }]}
              >
                <Ionicons name="chevron-forward" size={17} color={chromeTheme.text} />
              </TouchableOpacity>
            </View>

            {/* Compact Flat Utility Row */}
            <View style={styles.bottomControlsRow}>
              <TouchableOpacity
                onPress={toggleBookmarkCurrentPage}
                style={styles.bottomIconTextBtn}
              >
                <Ionicons
                  name={currentBookmark ? 'bookmark' : 'bookmark-outline'}
                  size={17}
                  color={currentBookmark ? chromeTheme.danger : chromeTheme.secondaryText}
                />
                <Text
                  style={[
                    styles.bottomPillText,
                    { color: currentBookmark ? chromeTheme.danger : chromeTheme.secondaryText },
                  ]}
                >
                  {currentBookmark ? 'İşaretli' : 'Yer İmi'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  setJumpInput(String(currentPage));
                  setJumpModalVisible(true);
                }}
                style={[styles.pageIndicatorBtn, { backgroundColor: chromeTheme.searchBg }]}
              >
                <Text style={[styles.pageIndicatorText, { color: chromeTheme.text }]}>
                  {displayedPage} / {numPages}
                </Text>
              </TouchableOpacity>

              <View style={styles.zoomCluster}>
                <TouchableOpacity
                  onPress={() =>
                    injectBridge(`window.LuminaBridge.setZoom(${Math.max(0.65, zoom - 0.25)});`)
                  }
                  style={styles.zoomBtn}
                >
                  <Ionicons name="remove" size={16} color={chromeTheme.secondaryText} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => injectBridge(`window.LuminaBridge.setZoom(1.0);`)}
                  style={styles.zoomResetBtn}
                >
                  <Text style={[styles.zoomText, { color: chromeTheme.secondaryText }]}>
                    %{Math.round(zoom * 100)}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() =>
                    injectBridge(`window.LuminaBridge.setZoom(${Math.min(3.0, zoom + 0.25)});`)
                  }
                  style={styles.zoomBtn}
                >
                  <Ionicons name="add" size={16} color={chromeTheme.secondaryText} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      )}

      {/* NAVIGATION DRAWER (Outline / Thumbnails / Bookmarks & Notes) */}
      <NavigationDrawerModal
        visible={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        theme={chromeTheme}
        numPages={numPages}
        currentPage={currentPage}
        outline={outline}
        thumbnails={thumbnails}
        bookmarks={annotations.bookmarks}
        notes={annotations.notes}
        onSelectPage={goToPage}
        onRequestThumbnails={handleRequestThumbnails}
        onToggleBookmarkCurrentPage={toggleBookmarkCurrentPage}
        onDeleteBookmark={deleteBookmark}
        onOpenNote={(note) => {
          setEditingNoteId(note.id);
          setDraftNotePos({ page: note.page, x: note.x, y: note.y });
          setDraftNoteText(note.text);
          setDraftNoteColor(note.color || NOTE_COLORS[0]);
          setNoteModalVisible(true);
        }}
      />

      {/* APPEARANCE & LAYOUT SHEET */}
      <AppearanceSheet
        visible={appearanceVisible}
        onClose={() => setAppearanceVisible(false)}
        theme={chromeTheme}
        settings={settings}
        onUpdateSettings={onUpdateSettings}
      />

      {/* PASSWORD MODAL FOR ENCRYPTED PDFs */}
      <Modal visible={passwordModalVisible} transparent animationType="fade">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalBackdrop}
        >
          <View style={[styles.dialogCard, { backgroundColor: chromeTheme.elevatedSurface }]}>
            <View style={[styles.lockBadge, { backgroundColor: chromeTheme.tintSoft }]}>
              <Ionicons name="lock-closed" size={26} color={chromeTheme.tint} />
            </View>
            <Text style={[styles.dialogTitle, { color: chromeTheme.text }]}>
              Parola Korumalı PDF
            </Text>
            <Text style={[styles.dialogDesc, { color: chromeTheme.secondaryText }]}>
              "{doc.title}" belgesini açmak için şifreyi girin.
            </Text>

            <View style={[styles.passwordField, { backgroundColor: chromeTheme.searchBg }]}>
              <TextInput
                value={passwordInput}
                onChangeText={setPasswordInput}
                placeholder="Belge parolası"
                placeholderTextColor={chromeTheme.tertiaryText}
                secureTextEntry={!showPassword}
                autoFocus
                onSubmitEditing={handleSubmitPassword}
                style={[styles.passwordInput, { color: chromeTheme.text }]}
              />
              <TouchableOpacity onPress={() => setShowPassword((v) => !v)}>
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={chromeTheme.secondaryText}
                />
              </TouchableOpacity>
            </View>

            {passwordError && (
              <Text style={[styles.passwordErrorText, { color: chromeTheme.danger }]}>
                Girilen parola hatalı. Lütfen tekrar deneyin.
              </Text>
            )}

            <View style={styles.dialogBtnRow}>
              <TouchableOpacity
                onPress={() => {
                  setPasswordModalVisible(false);
                  onClose();
                }}
                style={[styles.dialogBtn, { backgroundColor: chromeTheme.searchBg }]}
              >
                <Text style={[styles.dialogBtnText, { color: chromeTheme.text }]}>Vazgeç</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSubmitPassword}
                style={[styles.dialogBtn, { backgroundColor: chromeTheme.tint }]}
              >
                <Text style={[styles.dialogBtnText, { color: '#FFFFFF' }]}>Kilidi Aç</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* STICKY NOTE EDITOR MODAL */}
      <Modal
        visible={noteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setNoteModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalBackdrop}
        >
          <View style={[styles.dialogCard, { backgroundColor: chromeTheme.elevatedSurface }]}>
            <View style={styles.noteModalHeader}>
              <Text style={[styles.dialogTitle, { color: chromeTheme.text, marginBottom: 0 }]}>
                {editingNoteId ? 'Notu Düzenle' : 'Yeni Yapışkan Not'}
              </Text>
              <Text style={[styles.notePageTag, { color: chromeTheme.secondaryText }]}>
                Sayfa {draftNotePos?.page ?? currentPage}
              </Text>
            </View>

            {/* Note Color Swatches */}
            <View style={styles.noteColorsRow}>
              {NOTE_COLORS.map((c) => {
                const selected = draftNoteColor === c;
                return (
                  <TouchableOpacity
                    key={c}
                    onPress={() => setDraftNoteColor(c)}
                    style={[
                      styles.noteColorDot,
                      { backgroundColor: c },
                      selected && { borderWidth: 2.5, borderColor: chromeTheme.tint },
                    ]}
                  />
                );
              })}
            </View>

            <TextInput
              value={draftNoteText}
              onChangeText={setDraftNoteText}
              placeholder="Notunuzu buraya yazın..."
              placeholderTextColor="rgba(28,28,30,0.45)"
              multiline
              autoFocus
              style={[styles.noteTextArea, { backgroundColor: draftNoteColor }]}
            />

            <View style={styles.dialogBtnRow}>
              {editingNoteId ? (
                <TouchableOpacity
                  onPress={handleDeleteNote}
                  style={[styles.dialogBtn, { backgroundColor: 'rgba(255,59,48,0.14)' }]}
                >
                  <Text style={[styles.dialogBtnText, { color: chromeTheme.danger }]}>Sil</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  onPress={() => setNoteModalVisible(false)}
                  style={[styles.dialogBtn, { backgroundColor: chromeTheme.searchBg }]}
                >
                  <Text style={[styles.dialogBtnText, { color: chromeTheme.text }]}>İptal</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                onPress={handleSaveNote}
                style={[styles.dialogBtn, { backgroundColor: chromeTheme.tint }]}
              >
                <Text style={[styles.dialogBtnText, { color: '#FFFFFF' }]}>Kaydet</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* JUMP TO PAGE MODAL */}
      <Modal
        visible={jumpModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setJumpModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalBackdrop}
        >
          <View style={[styles.dialogCard, { backgroundColor: chromeTheme.elevatedSurface }]}>
            <Text style={[styles.dialogTitle, { color: chromeTheme.text }]}>Sayfaya Git</Text>
            <Text style={[styles.dialogDesc, { color: chromeTheme.secondaryText }]}>
              1 ile {numPages} arasında bir sayfa numarası girin.
            </Text>
            <TextInput
              value={jumpInput}
              onChangeText={setJumpInput}
              keyboardType="number-pad"
              autoFocus
              onSubmitEditing={() => {
                const parsed = parseInt(jumpInput, 10);
                if (!isNaN(parsed)) goToPage(parsed);
                setJumpModalVisible(false);
              }}
              style={[
                styles.jumpInput,
                { backgroundColor: chromeTheme.searchBg, color: chromeTheme.text },
              ]}
            />
            <View style={styles.dialogBtnRow}>
              <TouchableOpacity
                onPress={() => setJumpModalVisible(false)}
                style={[styles.dialogBtn, { backgroundColor: chromeTheme.searchBg }]}
              >
                <Text style={[styles.dialogBtnText, { color: chromeTheme.text }]}>İptal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  const parsed = parseInt(jumpInput, 10);
                  if (!isNaN(parsed)) goToPage(parsed);
                  setJumpModalVisible(false);
                }}
                style={[styles.dialogBtn, { backgroundColor: chromeTheme.tint }]}
              >
                <Text style={[styles.dialogBtnText, { color: '#FFFFFF' }]}>Git</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* MORE MENU & DOCUMENT INFO SHEET */}
      <Modal
        visible={moreMenuVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setMoreMenuVisible(false)}
      >
        <Pressable style={styles.sheetBackdrop} onPress={() => setMoreMenuVisible(false)}>
          <Pressable
            style={[styles.moreSheet, { backgroundColor: chromeTheme.elevatedSurface }]}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.sheetGrabber} />
            <Text style={[styles.moreTitle, { color: chromeTheme.text }]} numberOfLines={1}>
              {doc.title}
            </Text>
            <Text style={[styles.moreMeta, { color: chromeTheme.secondaryText }]}>
              {numPages} sayfa • {formatBytes(doc.sizeBytes)} •{' '}
              {annotations.bookmarks.length} yer imi • {annotations.notes.length} not
            </Text>

            <View style={[styles.moreGroup, { backgroundColor: chromeTheme.searchBg }]}>
              <TouchableOpacity
                onPress={async () => {
                  setMoreMenuVisible(false);
                  await sharePdfDocument(doc);
                }}
                style={[styles.moreItem, { borderBottomColor: chromeTheme.separator }]}
              >
                <Ionicons name="share-outline" size={20} color={chromeTheme.tint} />
                <Text style={[styles.moreItemText, { color: chromeTheme.text }]}>
                  PDF Belgesini Paylaş
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={async () => {
                  setMoreMenuVisible(false);
                  const ok = await previewPdfWithIOSQuickLook(doc);
                  if (!ok) {
                    Alert.alert('Bilgi', 'iOS Quick Look bu cihazda kullanılamıyor.');
                  }
                }}
                style={[styles.moreItem, { borderBottomColor: chromeTheme.separator }]}
              >
                <Ionicons name="eye-outline" size={20} color={chromeTheme.tint} />
                <Text style={[styles.moreItemText, { color: chromeTheme.text }]}>
                  iOS Quick Look ile Önizle
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={async () => {
                  setMoreMenuVisible(false);
                  await exportAnnotationsReport(doc, annotations);
                }}
                style={[styles.moreItem, { borderBottomWidth: 0 }]}
              >
                <Ionicons name="document-text-outline" size={20} color={chromeTheme.tint} />
                <Text style={[styles.moreItemText, { color: chromeTheme.text }]}>
                  Notları ve Yer İmlerini Dışa Aktar
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={() => setMoreMenuVisible(false)}
              style={[styles.moreCancelBtn, { backgroundColor: chromeTheme.searchBg }]}
            >
              <Text style={[styles.moreCancelText, { color: chromeTheme.text }]}>Kapat</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  webView: { flex: 1 },
  errorOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    gap: 10,
    zIndex: 30,
  },
  errorTitle: { fontSize: 19, fontWeight: '700' },
  errorMsg: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  errorBtn: {
    marginTop: 10,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 14,
  },
  errorBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },

  topOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingBottom: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 4,
  },
  backBtn: {
    width: 32,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    flex: 1,
    paddingRight: 4,
  },
  docTitle: {
    fontSize: 14.5,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  docSubtitle: {
    fontSize: 11,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 1,
  },
  topIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aaIconText: {
    fontSize: 14,
    fontWeight: '600',
  },

  searchPanel: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    gap: 8,
  },
  searchInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 11,
    paddingHorizontal: 10,
    height: 36,
    gap: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: 14.5,
    paddingVertical: 0,
  },
  searchGoBtn: {
    paddingHorizontal: 12,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchGoText: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '600' },
  searchCloseBtn: { padding: 4 },
  searchMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  searchCountBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  searchCountText: { fontSize: 12.5, fontWeight: '600' },
  searchNavBtns: { flexDirection: 'row', gap: 6 },
  searchNavBtn: {
    width: 30,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchResultsList: {
    maxHeight: 190,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  searchResultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  searchResultPage: { fontSize: 12, fontWeight: '700', width: 34 },
  searchResultSnippet: { flex: 1, fontSize: 13 },

  bottomOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  scrubBubble: {
    alignSelf: 'center',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: 6,
  },
  scrubBubbleText: { fontSize: 12, fontWeight: '600' },
  bottomBar: {
    paddingTop: 6,
    paddingHorizontal: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 6,
  },
  scrubberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pageStepBtn: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrubberTouchArea: {
    flex: 1,
    height: 22,
    justifyContent: 'center',
    position: 'relative',
  },
  scrubberTrack: {
    height: 3,
    borderRadius: 2,
    overflow: 'hidden',
  },
  scrubberFill: {
    height: '100%',
    borderRadius: 2,
  },
  scrubberThumb: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    marginLeft: -7,
    top: 4,
  },
  bottomControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bottomIconTextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  bottomPillText: { fontSize: 12.5, fontWeight: '500' },
  pageIndicatorBtn: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 7,
  },
  pageIndicatorText: { fontSize: 12.5, fontWeight: '600' },
  zoomCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  zoomBtn: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomResetBtn: {
    paddingHorizontal: 4,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomText: { fontSize: 12, fontWeight: '500' },

  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.48)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  dialogCard: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 22,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
  },
  lockBadge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  dialogTitle: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 6,
  },
  dialogDesc: {
    fontSize: 13.5,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 14,
  },
  passwordField: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  passwordInput: { flex: 1, fontSize: 15 },
  passwordErrorText: {
    fontSize: 12.5,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  jumpInput: {
    borderRadius: 12,
    height: 44,
    fontSize: 17,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 4,
  },
  dialogBtnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  dialogBtn: {
    flex: 1,
    height: 44,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialogBtnText: { fontSize: 15, fontWeight: '600' },

  noteModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  notePageTag: { fontSize: 12.5, fontWeight: '600' },
  noteColorsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  noteColorDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  noteTextArea: {
    minHeight: 110,
    maxHeight: 180,
    borderRadius: 14,
    padding: 12,
    fontSize: 15,
    color: '#1C1C1E',
    textAlignVertical: 'top',
  },

  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.42)',
    justifyContent: 'flex-end',
  },
  moreSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 34,
  },
  sheetGrabber: {
    alignSelf: 'center',
    width: 38,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(142,142,147,0.38)',
    marginBottom: 14,
  },
  moreTitle: { fontSize: 17, fontWeight: '700', textAlign: 'center' },
  moreMeta: { fontSize: 12.5, textAlign: 'center', marginTop: 4, marginBottom: 16 },
  moreGroup: { borderRadius: 16, overflow: 'hidden' },
  moreItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  moreItemText: { fontSize: 15, fontWeight: '500' },
  moreCancelBtn: {
    marginTop: 12,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreCancelText: { fontSize: 15.5, fontWeight: '600' },
});
