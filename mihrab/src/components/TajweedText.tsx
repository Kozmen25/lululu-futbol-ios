import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextStyle, View } from 'react-native';
import { AppTheme } from '../theme/theme';
import {
  analyzeTajweed,
  TAJWEED_COLORS,
  TajweedRule,
} from '../services/tajweed';
import { RULE_LABEL, TAJWEED_LESSONS } from '../data/tajweedLessons';

interface Props {
  arabic: string;
  colored: boolean;
  theme: AppTheme;
  style?: TextStyle;
  showLegend?: boolean;
}

export const TajweedText: React.FC<Props> = ({ arabic, colored, theme, style, showLegend = true }) => {
  const segs = useMemo(() => analyzeTajweed(arabic), [arabic]);
  const [openRule, setOpenRule] = useState<TajweedRule | null>(null);
  const dark = theme.mode === 'dark';

  const rulesUsed = useMemo(() => {
    const s = new Set<TajweedRule>();
    segs.forEach((g) => g.rule && s.add(g.rule));
    return Array.from(s);
  }, [segs]);

  const lesson = openRule ? TAJWEED_LESSONS.find((l) => l.rule === openRule) : null;

  return (
    <View>
      <Text style={style}>
        {segs.map((g, i) => {
          if (g.ayahNo) {
            return (
              <Text key={i} style={{ color: theme.gold }}>
                {g.text}
              </Text>
            );
          }
          if (colored && g.rule) {
            const c = TAJWEED_COLORS[g.rule];
            return (
              <Text key={i} style={{ color: dark ? c.dark : c.light }}>
                {g.text}
              </Text>
            );
          }
          return <Text key={i}>{g.text}</Text>;
        })}
      </Text>

      {colored && showLegend && rulesUsed.length > 0 && (
        <View style={styles.legend}>
          {rulesUsed.map((r) => {
            const c = TAJWEED_COLORS[r];
            const active = openRule === r;
            return (
              <Pressable
                key={r}
                onPress={() => setOpenRule(active ? null : r)}
                style={[
                  styles.chip,
                  { borderColor: dark ? c.dark : c.light, backgroundColor: active ? (dark ? c.dark : c.light) : 'transparent' },
                ]}
              >
                <View style={[styles.dot, { backgroundColor: active ? '#FFFFFF' : dark ? c.dark : c.light }]} />
                <Text style={[styles.chipText, { color: active ? '#FFFFFF' : theme.text }]}>{RULE_LABEL[r]}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
      {colored && lesson && (
        <View style={[styles.lessonBox, { backgroundColor: theme.surfaceMuted, borderColor: theme.border }]}>
          <Text style={[styles.lessonTitle, { color: theme.text }]}>{lesson.title}</Text>
          <Text style={[styles.lessonText, { color: theme.textSecondary }]}>{lesson.summary}</Text>
          <Text style={[styles.lessonText, { color: theme.textSecondary }]}>{lesson.how}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1.2,
    borderRadius: 99,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  chipText: { fontSize: 12, fontWeight: '700' },
  lessonBox: { marginTop: 10, borderRadius: 12, borderWidth: 1, padding: 12, gap: 4 },
  lessonTitle: { fontSize: 14, fontWeight: '800' },
  lessonText: { fontSize: 13, lineHeight: 19 },
});
