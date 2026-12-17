import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppTheme } from '../theme/theme';
import { DailyLeafContent } from '../data/dailyContent';

interface Props {
  content: DailyLeafContent;
  dateLabel: string;
  theme: AppTheme;
}

type LeafTab = 'ayet' | 'hadis' | 'dua' | 'soz';

const TABS: { key: LeafTab; label: string }[] = [
  { key: 'ayet', label: 'Ayet' },
  { key: 'hadis', label: 'Hadis' },
  { key: 'dua', label: 'Dua' },
  { key: 'soz', label: 'Hikmet' },
];

export const DailyWisdomCard: React.FC<Props> = ({
  content,
  dateLabel,
  theme,
}) => {
  const [activeTab, setActiveTab] = useState<LeafTab>('ayet');

  const getBodyAndSource = () => {
    switch (activeTab) {
      case 'ayet':
        return {
          title: 'Günün Ayet-i Kerimesi',
          body: `“${content.verse}”`,
          source: content.verseSource,
        };
      case 'hadis':
        return {
          title: 'Günün Hadis-i Şerifi',
          body: `“${content.hadith}”`,
          source: content.hadithSource,
        };
      case 'dua':
        return {
          title: 'Günün Duası',
          body: content.dua,
          source: 'Âmin',
        };
      case 'soz':
        return {
          title: 'Takvim Yaprağı Arkası',
          body: `“${content.wisdom}”`,
          source: content.wisdomAuthor,
        };
    }
  };

  const { title, body, source } = getBodyAndSource();

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${dateLabel} • ${title}\n\n${body}\n— ${source}\n\n(Mihrab: Ezan Vakti & Takvim)`,
      });
    } catch {
      // Ignore cancel
    }
  };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
          shadowColor: theme.shadowColor,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <Ionicons name="book-outline" size={16} color={theme.gold} />
          <Text style={[styles.headerTitle, { color: theme.text }]}>
            Takvim Yaprağı
          </Text>
        </View>
        <Pressable
          onPress={handleShare}
          hitSlop={10}
          style={({ pressed }) => [
            styles.shareBtn,
            {
              backgroundColor: theme.surfaceMuted,
              opacity: pressed ? 0.7 : 1,
            },
          ]}
        >
          <Ionicons
            name="share-outline"
            size={14}
            color={theme.textSecondary}
          />
          <Text style={[styles.shareText, { color: theme.textSecondary }]}>
            Paylaş
          </Text>
        </Pressable>
      </View>

      {/* Segmented pills */}
      <View style={[styles.tabRow, { backgroundColor: theme.surfaceMuted }]}>
        {TABS.map((t) => {
          const selected = t.key === activeTab;
          return (
            <Pressable
              key={t.key}
              onPress={() => setActiveTab(t.key)}
              style={[
                styles.tabBtn,
                selected && {
                  backgroundColor: theme.surfaceElevated,
                  borderColor: theme.borderStrong,
                  borderWidth: 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.tabLabel,
                  {
                    color: selected ? theme.primary : theme.textSecondary,
                    fontWeight: selected ? '700' : '500',
                  },
                ]}
              >
                {t.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Quote Body */}
      <View style={styles.quoteContainer}>
        <Text style={[styles.microTitle, { color: theme.gold }]}>
          {title.toLocaleUpperCase('tr-TR')}
        </Text>
        <Text style={[styles.quoteText, { color: theme.text }]}>{body}</Text>
        <Text style={[styles.sourceText, { color: theme.textMuted }]}>
          — {source}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 99,
  },
  shareText: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  tabRow: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 3,
    marginBottom: 14,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    fontSize: 12.5,
  },
  quoteContainer: {
    paddingHorizontal: 4,
    paddingBottom: 2,
  },
  microTitle: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  quoteText: {
    fontSize: 16,
    lineHeight: 25,
    fontFamily: Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia' }),
  },
  sourceText: {
    fontSize: 12.5,
    fontWeight: '600',
    marginTop: 10,
    textAlign: 'right',
  },
});
