import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { IOSThemeColors } from '../theme/iosTheme';
import { BookmarkItem, OutlineNode, StickyNoteItem } from '../types/pdf';

type DrawerTab = 'outline' | 'thumbnails' | 'bookmarks';

interface NavigationDrawerModalProps {
  visible: boolean;
  onClose: () => void;
  theme: IOSThemeColors;
  numPages: number;
  currentPage: number;
  outline: OutlineNode[];
  thumbnails: Record<number, string>;
  bookmarks: BookmarkItem[];
  notes: StickyNoteItem[];
  onSelectPage: (page: number) => void;
  onRequestThumbnails: (startPage: number, endPage: number) => void;
  onToggleBookmarkCurrentPage: () => void;
  onDeleteBookmark: (id: string) => void;
  onOpenNote: (note: StickyNoteItem) => void;
}

export function NavigationDrawerModal({
  visible,
  onClose,
  theme,
  numPages,
  currentPage,
  outline,
  thumbnails,
  bookmarks,
  notes,
  onSelectPage,
  onRequestThumbnails,
  onToggleBookmarkCurrentPage,
  onDeleteBookmark,
  onOpenNote,
}: NavigationDrawerModalProps) {
  const [activeTab, setActiveTab] = useState<DrawerTab>('thumbnails');

  useEffect(() => {
    if (visible && activeTab === 'thumbnails' && numPages > 0) {
      const end = Math.min(numPages, Math.max(18, currentPage + 12));
      onRequestThumbnails(1, end);
    }
  }, [visible, activeTab, numPages]);

  const pageNumbers = React.useMemo(
    () => Array.from({ length: numPages }, (_, i) => i + 1),
    [numPages]
  );

  const bookmarkedPageSet = React.useMemo(
    () => new Set(bookmarks.map((b) => b.page)),
    [bookmarks]
  );

  const noteCountByPage = React.useMemo(() => {
    const map: Record<number, number> = {};
    for (const n of notes) {
      map[n.page] = (map[n.page] || 0) + 1;
    }
    return map;
  }, [notes]);

  const isCurrentBookmarked = bookmarkedPageSet.has(currentPage);

  const handleJump = (page: number) => {
    Haptics.selectionAsync().catch(() => {});
    onSelectPage(page);
    onClose();
  };

  const renderOutlineNode = (node: OutlineNode, depth = 0): React.ReactNode => {
    return (
      <View key={node.id}>
        <TouchableOpacity
          activeOpacity={0.65}
          onPress={() => node.page && handleJump(node.page)}
          disabled={!node.page}
          style={[
            styles.outlineRow,
            {
              paddingLeft: 16 + depth * 18,
              borderBottomColor: theme.separator,
              backgroundColor:
                node.page === currentPage ? theme.tintSoft : 'transparent',
            },
          ]}
        >
          <Ionicons
            name={depth === 0 ? 'book-outline' : 'return-down-forward-outline'}
            size={16}
            color={node.page === currentPage ? theme.tint : theme.tertiaryText}
            style={{ marginRight: 10 }}
          />
          <Text
            numberOfLines={2}
            style={[
              styles.outlineTitle,
              {
                color: node.page === currentPage ? theme.tint : theme.text,
                fontWeight: depth === 0 ? '600' : '400',
              },
            ]}
          >
            {node.title}
          </Text>
          {node.page !== null && (
            <View style={[styles.pagePill, { backgroundColor: theme.searchBg }]}>
              <Text style={[styles.pagePillText, { color: theme.secondaryText }]}>
                {node.page}
              </Text>
            </View>
          )}
        </TouchableOpacity>
        {node.children?.map((child) => renderOutlineNode(child, depth + 1))}
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
        {/* iOS Sheet Grabber + Header */}
        <View style={[styles.header, { borderBottomColor: theme.separator }]}>
          <View style={styles.grabber} />
          <View style={styles.headerRow}>
            <Text style={[styles.headerTitle, { color: theme.text }]}>Gezinme</Text>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: theme.searchBg }]}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="close" size={18} color={theme.text} />
            </TouchableOpacity>
          </View>

          {/* iOS Segmented Control */}
          <View style={[styles.segmentedTrack, { backgroundColor: theme.searchBg }]}>
            {(
              [
                { key: 'thumbnails', label: 'Sayfalar', icon: 'grid-outline' },
                { key: 'outline', label: 'İçindekiler', icon: 'list-outline' },
                { key: 'bookmarks', label: 'Yer İmi & Not', icon: 'bookmark-outline' },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.key;
              return (
                <Pressable
                  key={tab.key}
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    setActiveTab(tab.key);
                  }}
                  style={[
                    styles.segmentBtn,
                    active && [
                      styles.segmentBtnActive,
                      { backgroundColor: theme.elevatedSurface },
                    ],
                  ]}
                >
                  <Ionicons
                    name={tab.icon}
                    size={15}
                    color={active ? theme.tint : theme.secondaryText}
                  />
                  <Text
                    style={[
                      styles.segmentLabel,
                      {
                        color: active ? theme.text : theme.secondaryText,
                        fontWeight: active ? '600' : '500',
                      },
                    ]}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Tab Content */}
        {activeTab === 'thumbnails' && (
          <FlatList
            data={pageNumbers}
            keyExtractor={(item) => String(item)}
            numColumns={3}
            contentContainerStyle={styles.thumbGrid}
            columnWrapperStyle={styles.thumbRow}
            onEndReached={() => {
              const loadedCount = Object.keys(thumbnails).length;
              if (loadedCount < numPages) {
                onRequestThumbnails(loadedCount + 1, Math.min(numPages, loadedCount + 18));
              }
            }}
            onEndReachedThreshold={0.5}
            renderItem={({ item: page }) => {
              const isCurrent = page === currentPage;
              const thumbUri = thumbnails[page];
              const hasBookmark = bookmarkedPageSet.has(page);
              const nCount = noteCountByPage[page] || 0;

              return (
                <TouchableOpacity
                  activeOpacity={0.78}
                  onPress={() => handleJump(page)}
                  style={styles.thumbItem}
                >
                  <View
                    style={[
                      styles.thumbCard,
                      {
                        backgroundColor: theme.card,
                        borderColor: isCurrent ? theme.tint : theme.separator,
                        borderWidth: isCurrent ? 2.5 : 1,
                      },
                    ]}
                  >
                    {thumbUri ? (
                      <Image
                        source={{ uri: thumbUri }}
                        style={styles.thumbImage}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={styles.thumbPlaceholder}>
                        <Ionicons name="document-outline" size={24} color={theme.tertiaryText} />
                        <Text style={[styles.thumbPhText, { color: theme.tertiaryText }]}>
                          {page}
                        </Text>
                      </View>
                    )}

                    {hasBookmark && (
                      <View style={styles.thumbBookmarkBadge}>
                        <Ionicons name="bookmark" size={12} color="#FFFFFF" />
                      </View>
                    )}

                    {nCount > 0 && (
                      <View style={styles.thumbNoteBadge}>
                        <Ionicons name="document-text" size={10} color="#1C1C1E" />
                        <Text style={styles.thumbNoteBadgeText}>{nCount}</Text>
                      </View>
                    )}
                  </View>

                  <Text
                    style={[
                      styles.thumbLabel,
                      {
                        color: isCurrent ? theme.tint : theme.secondaryText,
                        fontWeight: isCurrent ? '700' : '500',
                      },
                    ]}
                  >
                    Sayfa {page}
                  </Text>
                </TouchableOpacity>
              );
            }}
          />
        )}

        {activeTab === 'outline' && (
          <ScrollView contentContainerStyle={styles.listContent}>
            {outline.length === 0 ? (
              <View style={styles.emptyBox}>
                <Ionicons name="list-circle-outline" size={48} color={theme.tertiaryText} />
                <Text style={[styles.emptyTitle, { color: theme.text }]}>
                  İçindekiler Tablosu Yok
                </Text>
                <Text style={[styles.emptySubtitle, { color: theme.secondaryText }]}>
                  Bu PDF belgesinde gömülü bölüm başlığı bulunmuyor. Sayfalar sekmesinden hızlıca
                  gezinebilirsiniz.
                </Text>
              </View>
            ) : (
              <View style={[styles.groupedCard, { backgroundColor: theme.card }]}>
                {outline.map((node) => renderOutlineNode(node, 0))}
              </View>
            )}
          </ScrollView>
        )}

        {activeTab === 'bookmarks' && (
          <ScrollView contentContainerStyle={styles.listContent}>
            {/* Quick action to bookmark current page */}
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
                onToggleBookmarkCurrentPage();
              }}
              style={[
                styles.quickBookmarkBtn,
                {
                  backgroundColor: isCurrentBookmarked ? theme.tintSoft : theme.tint,
                },
              ]}
            >
              <Ionicons
                name={isCurrentBookmarked ? 'bookmark' : 'bookmark-outline'}
                size={18}
                color={isCurrentBookmarked ? theme.tint : '#FFFFFF'}
              />
              <Text
                style={[
                  styles.quickBookmarkText,
                  { color: isCurrentBookmarked ? theme.tint : '#FFFFFF' },
                ]}
              >
                {isCurrentBookmarked
                  ? `Sayfa ${currentPage} Yer İmlerinde (Kaldır)`
                  : `Sayfa ${currentPage} İçin Yer İmi Ekle`}
              </Text>
            </TouchableOpacity>

            {/* Bookmarks List */}
            <Text style={[styles.sectionHeader, { color: theme.secondaryText }]}>
              YER İMLERİ ({bookmarks.length})
            </Text>
            {bookmarks.length === 0 ? (
              <View style={[styles.emptyCard, { backgroundColor: theme.card }]}>
                <Text style={[styles.emptyCardText, { color: theme.tertiaryText }]}>
                  Henüz yer imi eklenmedi.
                </Text>
              </View>
            ) : (
              <View style={[styles.groupedCard, { backgroundColor: theme.card }]}>
                {[...bookmarks]
                  .sort((a, b) => a.page - b.page)
                  .map((bm, idx, arr) => (
                    <TouchableOpacity
                      key={bm.id}
                      activeOpacity={0.7}
                      onPress={() => handleJump(bm.page)}
                      style={[
                        styles.itemRow,
                        idx < arr.length - 1 && {
                          borderBottomWidth: StyleSheet.hairlineWidth,
                          borderBottomColor: theme.separator,
                        },
                      ]}
                    >
                      <View style={[styles.bmIconBox, { backgroundColor: 'rgba(255,59,48,0.12)' }]}>
                        <Ionicons name="bookmark" size={16} color="#FF3B30" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.itemTitle, { color: theme.text }]} numberOfLines={1}>
                          {bm.title}
                        </Text>
                        <Text style={[styles.itemMeta, { color: theme.secondaryText }]}>
                          Sayfa {bm.page}
                        </Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => onDeleteBookmark(bm.id)}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        style={{ padding: 6 }}
                      >
                        <Ionicons name="trash-outline" size={17} color={theme.danger} />
                      </TouchableOpacity>
                    </TouchableOpacity>
                  ))}
              </View>
            )}

            {/* Sticky Notes List */}
            <Text style={[styles.sectionHeader, { color: theme.secondaryText, marginTop: 22 }]}>
              YAPIŞKAN NOTLAR ({notes.length})
            </Text>
            {notes.length === 0 ? (
              <View style={[styles.emptyCard, { backgroundColor: theme.card }]}>
                <Text style={[styles.emptyCardText, { color: theme.tertiaryText }]}>
                  Henüz yapışkan not eklenmedi. İşaretleme aracından Not Ekle’yi seçerek sayfaya
                  dokunun.
                </Text>
              </View>
            ) : (
              <View style={[styles.groupedCard, { backgroundColor: theme.card }]}>
                {[...notes]
                  .sort((a, b) => a.page - b.page)
                  .map((note, idx, arr) => (
                    <TouchableOpacity
                      key={note.id}
                      activeOpacity={0.7}
                      onPress={() => {
                        onClose();
                        onSelectPage(note.page);
                        setTimeout(() => onOpenNote(note), 220);
                      }}
                      style={[
                        styles.itemRow,
                        idx < arr.length - 1 && {
                          borderBottomWidth: StyleSheet.hairlineWidth,
                          borderBottomColor: theme.separator,
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.bmIconBox,
                          { backgroundColor: note.color || '#FFE66D' },
                        ]}
                      >
                        <Ionicons name="document-text" size={16} color="#1C1C1E" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.itemTitle, { color: theme.text }]} numberOfLines={2}>
                          {note.text}
                        </Text>
                        <Text style={[styles.itemMeta, { color: theme.secondaryText }]}>
                          Sayfa {note.page}
                        </Text>
                      </View>
                      <Ionicons name="chevron-forward" size={16} color={theme.tertiaryText} />
                    </TouchableOpacity>
                  ))}
              </View>
            )}
          </ScrollView>
        )}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  grabber: {
    alignSelf: 'center',
    width: 38,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(142,142,147,0.35)',
    marginBottom: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentedTrack: {
    flexDirection: 'row',
    borderRadius: 11,
    padding: 3,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 7,
    borderRadius: 8,
  },
  segmentBtnActive: {
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  segmentLabel: {
    fontSize: 12.5,
  },
  thumbGrid: {
    padding: 14,
    paddingBottom: 40,
  },
  thumbRow: {
    gap: 12,
    marginBottom: 16,
  },
  thumbItem: {
    flex: 1,
    maxWidth: '32%',
    alignItems: 'center',
  },
  thumbCard: {
    width: '100%',
    aspectRatio: 0.72,
    borderRadius: 10,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  thumbPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  thumbPhText: {
    fontSize: 12,
    fontWeight: '600',
  },
  thumbBookmarkBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FF3B30',
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbNoteBadge: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 8,
    backgroundColor: '#FFE66D',
  },
  thumbNoteBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1C1C1E',
  },
  thumbLabel: {
    marginTop: 6,
    fontSize: 12,
  },
  listContent: {
    padding: 16,
    paddingBottom: 44,
  },
  groupedCard: {
    borderRadius: 14,
    overflow: 'hidden',
  },
  outlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    paddingRight: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  outlineTitle: {
    flex: 1,
    fontSize: 14.5,
    lineHeight: 20,
    marginRight: 10,
  },
  pagePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  pagePillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
    paddingHorizontal: 28,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginTop: 4,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  quickBookmarkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 13,
    marginBottom: 20,
  },
  quickBookmarkText: {
    fontSize: 14.5,
    fontWeight: '600',
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.6,
    marginLeft: 8,
    marginBottom: 8,
  },
  emptyCard: {
    borderRadius: 14,
    padding: 16,
  },
  emptyCardText: {
    fontSize: 13.5,
    lineHeight: 19,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 13,
    gap: 12,
  },
  bmIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemTitle: {
    fontSize: 14.5,
    fontWeight: '500',
  },
  itemMeta: {
    fontSize: 12,
    marginTop: 2,
  },
});
