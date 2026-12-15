import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { HIGHLIGHTER_COLORS, IOSThemeColors, PEN_COLORS } from '../theme/iosTheme';
import { AnnotationTool } from '../types/pdf';

interface AnnotationToolbarProps {
  theme: IOSThemeColors;
  tool: AnnotationTool;
  color: string;
  strokeWidth: number;
  canUndo: boolean;
  canRedo: boolean;
  onSelectTool: (tool: AnnotationTool) => void;
  onSelectColor: (color: string) => void;
  onSelectWidth: (width: number) => void;
  onUndo: () => void;
  onRedo: () => void;
  onClearPage: () => void;
  onDone: () => void;
}

const WIDTH_OPTIONS = [
  { label: 'İnce', value: 2.5, dot: 6 },
  { label: 'Orta', value: 4.5, dot: 10 },
  { label: 'Kalın', value: 7.5, dot: 14 },
];

export function AnnotationToolbar({
  theme,
  tool,
  color,
  strokeWidth,
  canUndo,
  canRedo,
  onSelectTool,
  onSelectColor,
  onSelectWidth,
  onUndo,
  onRedo,
  onClearPage,
  onDone,
}: AnnotationToolbarProps) {
  const palette = tool === 'highlighter' ? HIGHLIGHTER_COLORS : PEN_COLORS;

  const tools: Array<{
    key: AnnotationTool;
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
  }> = [
    { key: 'pen', label: 'Kalem', icon: 'pencil' },
    { key: 'highlighter', label: 'Fosforlu', icon: 'color-wand' },
    { key: 'note', label: 'Not', icon: 'document-text' },
    { key: 'eraser', label: 'Silgi', icon: 'backspace-outline' },
  ];

  return (
    <View
      style={[
        styles.wrapper,
        {
          backgroundColor: theme.background,
          borderBottomColor: theme.separator,
        },
      ]}
    >
      {/* Row 1: Tools + Undo/Redo/Clear/Done */}
      <View style={styles.row}>
        <View style={styles.toolGroup}>
          {tools.map((t) => {
            const active = tool === t.key;
            return (
              <TouchableOpacity
                key={t.key}
                activeOpacity={0.75}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  onSelectTool(t.key);
                }}
                style={[
                  styles.toolBtn,
                  active && { backgroundColor: theme.tint },
                ]}
              >
                <Ionicons
                  name={t.icon}
                  size={17}
                  color={active ? '#FFFFFF' : theme.text}
                />
                <Text
                  style={[
                    styles.toolLabel,
                    { color: active ? '#FFFFFF' : theme.secondaryText },
                  ]}
                >
                  {t.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          onPress={onDone}
          style={[styles.donePill, { backgroundColor: theme.tintSoft }]}
        >
          <Text style={[styles.doneText, { color: theme.tint }]}>Bitti</Text>
        </TouchableOpacity>
      </View>

      {/* Row 2: Contextual Color & Thickness OR Helper Hint */}
      <View style={[styles.subRow, { borderTopColor: theme.separator }]}>
        {tool === 'pen' || tool === 'highlighter' ? (
          <>
            <View style={styles.colorsRow}>
              {palette.map((c) => {
                const selected = color.toLowerCase() === c.toLowerCase();
                return (
                  <TouchableOpacity
                    key={c}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      onSelectColor(c);
                    }}
                    style={[
                      styles.colorSwatchOuter,
                      selected && { borderColor: theme.tint },
                    ]}
                  >
                    <View style={[styles.colorSwatch, { backgroundColor: c }]} />
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={[styles.divider, { backgroundColor: theme.separator }]} />

            <View style={styles.widthsRow}>
              {WIDTH_OPTIONS.map((w) => {
                const active = Math.abs(strokeWidth - w.value) < 0.5;
                return (
                  <TouchableOpacity
                    key={w.label}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      onSelectWidth(w.value);
                    }}
                    style={[
                      styles.widthBtn,
                      active && { backgroundColor: theme.tintSoft },
                    ]}
                  >
                    <View
                      style={{
                        width: w.dot,
                        height: w.dot,
                        borderRadius: w.dot / 2,
                        backgroundColor: active ? theme.tint : theme.text,
                      }}
                    />
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        ) : (
          <Text style={[styles.hintText, { color: theme.secondaryText }]}>
            {tool === 'note'
              ? 'Not bırakmak için sayfanın herhangi bir yerine dokunun.'
              : 'Silmek istediğiniz çizimlerin üzerinden parmağınızla geçin.'}
          </Text>
        )}

        <View style={styles.actionGroup}>
          <TouchableOpacity
            onPress={onUndo}
            disabled={!canUndo}
            style={[styles.iconBtn, !canUndo && { opacity: 0.32 }]}
          >
            <Ionicons name="arrow-undo" size={18} color={theme.text} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={onRedo}
            disabled={!canRedo}
            style={[styles.iconBtn, !canRedo && { opacity: 0.32 }]}
          >
            <Ionicons name="arrow-redo" size={18} color={theme.text} />
          </TouchableOpacity>
          <TouchableOpacity onPress={onClearPage} style={styles.iconBtn}>
            <Ionicons name="trash-outline" size={18} color={theme.danger} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 8,
  },
  toolGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  toolBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 10,
  },
  toolLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  donePill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  doneText: {
    fontSize: 13,
    fontWeight: '700',
  },
  subRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  colorsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  colorSwatchOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorSwatch: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(0,0,0,0.2)',
  },
  divider: {
    width: 1,
    height: 20,
  },
  widthsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  widthBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hintText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '500',
  },
  actionGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  iconBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
