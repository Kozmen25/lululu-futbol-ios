import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  StyleSheet,
  useColorScheme,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SettingsModal } from './src/components/SettingsModal';
import { LibraryScreen } from './src/screens/LibraryScreen';
import { ReaderScreen } from './src/screens/ReaderScreen';
import {
  deletePdfFileAndData,
  importPdfsFromDevice,
  loadReaderSettings,
  saveDocuments,
  saveFolders,
  saveReaderSettings,
  seedSampleLibrary,
} from './src/services/storage';
import { DARK_THEME, LIGHT_THEME } from './src/theme/iosTheme';
import {
  DEFAULT_READER_SETTINGS,
  FolderItem,
  PdfDocumentItem,
  ReaderSettings,
} from './src/types/pdf';
import { generateId } from './src/utils/formatters';

function LuminaApp() {
  const systemScheme = useColorScheme();

  const [ready, setReady] = useState(false);
  const [documents, setDocuments] = useState<PdfDocumentItem[]>([]);
  const [folders, setFolders] = useState<FolderItem[]>([]);
  const [settings, setSettings] = useState<ReaderSettings>(DEFAULT_READER_SETTINGS);
  const [activeDocId, setActiveDocId] = useState<string | null>(null);
  const [settingsVisible, setSettingsVisible] = useState(false);

  const isDark =
    settings.appTheme === 'dark' ||
    (settings.appTheme === 'system' && systemScheme === 'dark');
  const appTheme = isDark ? DARK_THEME : LIGHT_THEME;

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [seeded, loadedSettings] = await Promise.all([
          seedSampleLibrary(false),
          loadReaderSettings(),
        ]);
        if (!mounted) return;
        setDocuments(seeded.documents);
        setFolders(seeded.folders);
        setSettings(loadedSettings);
      } catch {
        // Fallback cleanly
      } finally {
        if (mounted) setReady(true);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const activeDoc = useMemo(
    () => documents.find((d) => d.id === activeDocId) ?? null,
    [documents, activeDocId]
  );

  const totalBytes = useMemo(
    () => documents.reduce((acc, d) => acc + (d.sizeBytes || 0), 0),
    [documents]
  );

  const handleUpdateSettings = useCallback((partial: Partial<ReaderSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      saveReaderSettings(next).catch(() => {});
      return next;
    });
  }, []);

  const handleUpdateDocMeta = useCallback(
    (docId: string, patch: Partial<PdfDocumentItem>) => {
      setDocuments((prev) => {
        const next = prev.map((d) => (d.id === docId ? { ...d, ...patch } : d));
        saveDocuments(next).catch(() => {});
        return next;
      });
    },
    []
  );

  const handleImportPdfs = useCallback(
    async (targetFolderId: string | null) => {
      try {
        const imported = await importPdfsFromDevice(documents.length, targetFolderId);
        if (imported.length === 0) return;

        setDocuments((prev) => {
          const next = [...imported, ...prev];
          saveDocuments(next).catch(() => {});
          return next;
        });

        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});

        if (imported.length === 1) {
          setActiveDocId(imported[0].id);
        }
      } catch (err: any) {
        Alert.alert(
          'İçe Aktarma Hatası',
          err?.message || 'PDF dosyası içe aktarılırken bir sorun oluştu.'
        );
      }
    },
    [documents.length]
  );

  const handleToggleFavorite = useCallback((docId: string) => {
    setDocuments((prev) => {
      const next = prev.map((d) =>
        d.id === docId ? { ...d, isFavorite: !d.isFavorite } : d
      );
      saveDocuments(next).catch(() => {});
      return next;
    });
  }, []);

  const handleRenameDocument = useCallback((docId: string, newTitle: string) => {
    setDocuments((prev) => {
      const next = prev.map((d) => (d.id === docId ? { ...d, title: newTitle } : d));
      saveDocuments(next).catch(() => {});
      return next;
    });
  }, []);

  const handleMoveDocument = useCallback((docId: string, folderId: string | null) => {
    setDocuments((prev) => {
      const next = prev.map((d) => (d.id === docId ? { ...d, folderId } : d));
      saveDocuments(next).catch(() => {});
      return next;
    });
  }, []);

  const handleDeleteDocument = useCallback(async (doc: PdfDocumentItem) => {
    await deletePdfFileAndData(doc);
    setDocuments((prev) => {
      const next = prev.filter((d) => d.id !== doc.id);
      saveDocuments(next).catch(() => {});
      return next;
    });
    setActiveDocId((curr) => (curr === doc.id ? null : curr));
  }, []);

  const handleCreateFolder = useCallback((name: string, color: string, icon: string) => {
    const newFolder: FolderItem = {
      id: generateId('folder'),
      name,
      color,
      icon,
      createdAt: Date.now(),
    };
    setFolders((prev) => {
      const next = [newFolder, ...prev];
      saveFolders(next).catch(() => {});
      return next;
    });
  }, []);

  const handleDeleteFolder = useCallback((folderId: string) => {
    setFolders((prev) => {
      const next = prev.filter((f) => f.id !== folderId);
      saveFolders(next).catch(() => {});
      return next;
    });
    setDocuments((prev) => {
      const next = prev.map((d) => (d.folderId === folderId ? { ...d, folderId: null } : d));
      saveDocuments(next).catch(() => {});
      return next;
    });
  }, []);

  const handleRestoreSamples = useCallback(async () => {
    const res = await seedSampleLibrary(true);
    setDocuments(res.documents);
    setFolders(res.folders);
  }, []);

  const statusBarStyle = activeDoc
    ? settings.readingTheme === 'night'
      ? 'light'
      : appTheme.statusBarStyle
    : appTheme.statusBarStyle;

  if (!ready) {
    return (
      <View style={[styles.splash, { backgroundColor: appTheme.background }]}>
        <ActivityIndicator size="small" color={appTheme.tint} />
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: appTheme.background }]}>
      <StatusBar style={statusBarStyle} />

      {activeDoc ? (
        <ReaderScreen
          document={activeDoc}
          appTheme={appTheme}
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onUpdateDocumentMeta={handleUpdateDocMeta}
          onClose={() => setActiveDocId(null)}
        />
      ) : (
        <LibraryScreen
          theme={appTheme}
          documents={documents}
          folders={folders}
          onOpenDocument={(doc) => {
            handleUpdateDocMeta(doc.id, { lastOpenedAt: Date.now() });
            setActiveDocId(doc.id);
          }}
          onImportPdfs={handleImportPdfs}
          onToggleFavorite={handleToggleFavorite}
          onRenameDocument={handleRenameDocument}
          onMoveDocument={handleMoveDocument}
          onDeleteDocument={handleDeleteDocument}
          onCreateFolder={handleCreateFolder}
          onDeleteFolder={handleDeleteFolder}
          onOpenSettings={() => setSettingsVisible(true)}
        />
      )}

      <SettingsModal
        visible={settingsVisible}
        onClose={() => setSettingsVisible(false)}
        theme={appTheme}
        settings={settings}
        totalDocuments={documents.length}
        totalBytes={totalBytes}
        onUpdateSettings={handleUpdateSettings}
        onRestoreSamples={handleRestoreSamples}
      />
    </View>
  );
}

export default function App() {
  const { width } = useWindowDimensions();
  const useMobileCanvas = Platform.OS === 'web' && width > 520;

  if (useMobileCanvas) {
    return (
      <View style={styles.webBackdrop}>
        <View style={styles.mobileSheet}>
          <SafeAreaProvider>
            <LuminaApp />
          </SafeAreaProvider>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <LuminaApp />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  webBackdrop: {
    flex: 1,
    backgroundColor: '#E9E9ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mobileSheet: {
    width: 430,
    maxWidth: '100%',
    height: '100%',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#D8D8DF',
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
});
