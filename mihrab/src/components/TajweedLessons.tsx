import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppTheme } from '../theme/theme';
import { TAJWEED_LESSONS, TajweedLesson } from '../data/tajweedLessons';
import { TAJWEED_COLORS } from '../services/tajweed';
import { TajweedText } from './TajweedText';
import { KURAN_FONT } from './kuran/gorunum';

const GROUPS: TajweedLesson['group'][] = ['Nun sakin ve tenvin', 'Mim sakin', 'Diğer kurallar', 'Medler'];

export const TajweedLessons: React.FC<{ theme: AppTheme }> = ({ theme }) => {
  const [open, setOpen] = useState<string | null>('idgamGunne');
  const dark = theme.mode === 'dark';
  return (
    <View style={{ gap: 14 }}>
      <View style={[styles.intro, { backgroundColor: theme.primarySoft, borderColor: theme.border }]}>
        <Ionicons name="school-outline" size={22} color={theme.primary} />
        <Text style={[styles.introText, { color: theme.textSecondary }]}>
          Kur’an okurken kurallar renkli gösterilir. Okuma ayarlarında bir renge dokununca kuralın açıklaması çıkar.
        </Text>
      </View>
      {GROUPS.map((g) => (
        <View key={g} style={{ gap: 8 }}>
          <Text style={[styles.groupTitle, { color: theme.gold }]}>{g.toLocaleUpperCase('tr-TR')}</Text>
          {TAJWEED_LESSONS.filter((l) => l.group === g).map((l) => {
            const isOpen = open === l.key;
            const color = l.rule ? (dark ? TAJWEED_COLORS[l.rule].dark : TAJWEED_COLORS[l.rule].light) : theme.textMuted;
            return (
              <Pressable
                key={l.key}
                onPress={() => setOpen(isOpen ? null : l.key)}
                style={[styles.card, { backgroundColor: theme.surface, borderColor: isOpen ? color : theme.border }]}
              >
                <View style={styles.cardHead}>
                  <View style={[styles.swatch, { backgroundColor: color }]} />
                  <Text style={[styles.cardTitle, { color: theme.text }]}>{l.title}</Text>
                  {l.letters ? (
                    <Text style={[styles.letters, { color: theme.textMuted }]} numberOfLines={1}>
                      {l.letters}
                    </Text>
                  ) : null}
                  <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={16} color={theme.textMuted} />
                </View>
                {isOpen && (
                  <View style={{ gap: 8, marginTop: 8 }}>
                    <Text style={[styles.body, { color: theme.textSecondary }]}>{l.summary}</Text>
                    <Text style={[styles.body, { color: theme.textSecondary }]}>
                      <Text style={{ fontWeight: '800', color: theme.text }}>Nasıl okunur: </Text>
                      {l.how}
                    </Text>
                    <View style={[styles.example, { backgroundColor: theme.surfaceMuted }]}>
                      <TajweedText
                        arabic={l.example}
                        colored
                        showLegend={false}
                        theme={theme}
                        style={{ fontFamily: KURAN_FONT, fontSize: 30, textAlign: 'center', color: theme.text, lineHeight: 62 }}
                      />
                      <Text style={[styles.exampleRead, { color: theme.textMuted }]}>{l.exampleRead}</Text>
                    </View>
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      ))}
      <Text style={[styles.note, { color: theme.textMuted }]}>
        Kurallar Hafs an Âsım rivayetine göredir. Doğru okuyuş için bir hocadan dinleyerek öğrenmek en iyisidir.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  intro: { flexDirection: 'row', gap: 10, alignItems: 'center', padding: 12, borderRadius: 14, borderWidth: 1 },
  introText: { flex: 1, fontSize: 13, lineHeight: 19 },
  groupTitle: { fontSize: 11, fontWeight: '800', letterSpacing: 1.4, marginTop: 4 },
  card: { borderWidth: 1.2, borderRadius: 14, padding: 12 },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  swatch: { width: 12, height: 12, borderRadius: 6 },
  cardTitle: { fontSize: 15, fontWeight: '800', flexShrink: 0 },
  letters: { flex: 1, textAlign: 'right', fontSize: 15 },
  body: { fontSize: 13.5, lineHeight: 20 },
  example: { borderRadius: 12, padding: 10, alignItems: 'center' },
  exampleRead: { fontSize: 13, fontStyle: 'italic', marginTop: 2 },
  note: { fontSize: 12, lineHeight: 17, textAlign: 'center', marginBottom: 10 },
});
