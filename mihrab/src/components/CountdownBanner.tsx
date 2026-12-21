import React from 'react';
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { G, Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { AppTheme } from '../theme/theme';
import { City } from '../data/cities';
import {
  formatTimeHHMM,
  getCardinalDirectionTr,
  NextPrayerInfo,
} from '../services/prayerService';
import { useQiblaCompass } from '../hooks/useQiblaCompass';

interface Props {
  nextInfo: NextPrayerInfo;
  city: City;
  theme: AppTheme;
  onOpenQibla: () => void;
}

export const CountdownBanner: React.FC<Props> = ({
  nextInfo,
  city,
  theme,
  onOpenQibla,
}) => {
  const { qiblaBearing, relativeAngle, isAligned } = useQiblaCompass({
    latitude: city.latitude,
    longitude: city.longitude,
    hapticOnAlign: false,
    initialWebHeading: 0,
  });

  const cardinalTr = getCardinalDirectionTr(qiblaBearing);

  const gradientColors: [string, string, string] =
    theme.mode === 'dark'
      ? ['#B8461A', '#7E220C', '#3E0B04']
      : ['#EE7A2E', '#BF4514', '#741808'];

  const handlePressQibla = () => {
    if (Platform.OS !== 'web') {
      Haptics.selectionAsync().catch(() => {});
    }
    onOpenQibla();
  };

  return (
    <LinearGradient
      colors={gradientColors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.container, { borderColor: 'rgba(255,214,150,0.55)' }]}
    >
      <Image
        source={require('../../assets/mosque-art.png')}
        style={styles.bgArt}
        resizeMode="contain"
      />
      <View style={styles.mainRow}>
        {/* Left: Countdown & Next Prayer Info */}
        <View style={styles.leftCol}>
          <View style={styles.topRow}>
            <View style={styles.pillRow}>
              <View style={styles.liveDot} />
              <Text style={styles.label}>
                {nextInfo.nextLabel.toLocaleUpperCase('tr-TR')} VAKTİNE KALAN
              </Text>
            </View>
          </View>

          <Text style={styles.countdown}>{nextInfo.remainingFormatted}</Text>

          <View style={styles.metaLine}>
            <View style={styles.nextTimeChip}>
              <Ionicons name="time-outline" size={12} color="#DFB762" />
              <Text style={styles.nextTimeText}>
                {formatTimeHHMM(nextInfo.nextTime)}
              </Text>
            </View>
            <Text style={styles.currentSummary}>
              Vakit: <Text style={styles.currentHighlight}>{nextInfo.currentLabel}</Text>
            </Text>
          </View>
        </View>

        {/* Vertical Divider */}
        <View style={styles.divider} />

        {/* Right: Live Mini Qibla Compass Button */}
        <Pressable
          onPress={handlePressQibla}
          style={({ pressed }) => [
            styles.qiblaWrap,
            { opacity: pressed ? 0.8 : 1, transform: [{ scale: pressed ? 0.96 : 1 }] },
          ]}
          accessibilityRole="button"
          accessibilityLabel={`Canlı kıble yönü ${Math.round(qiblaBearing)} derece. Tam pusulayı açmak için dokunun.`}
        >
          <View
            style={[
              styles.qiblaCircle,
              {
                backgroundColor: isAligned ? '#239B6D' : '#8A3A12',
                borderColor: isAligned ? '#A7F3D0' : '#E5C675',
              },
            ]}
          >
            <Svg width={36} height={36} viewBox="0 0 36 36">
              <G transform={`rotate(${relativeAngle}, 18, 18)`}>
                <Path
                  d="M18 6 L27 28 L18 22.8 L9 28 Z"
                  fill="rgba(255,255,255,0.16)"
                  stroke="#FFFFFF"
                  strokeWidth="2.1"
                  strokeLinejoin="round"
                />
              </G>
            </Svg>
          </View>
          <Text
            style={[
              styles.qiblaCaption,
              { color: isAligned ? '#86EFAC' : '#FFDA8A' },
            ]}
          >
            {isAligned ? 'Kıble ✓' : `${Math.round(qiblaBearing)}° ${cardinalTr}`}
          </Text>
        </Pressable>
      </View>

      {/* Progress Track */}
      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${Math.round(nextInfo.progress * 100)}%`,
            },
          ]}
        />
      </View>

      {nextInfo.isKerahet && nextInfo.kerahetMessage && (
        <View style={styles.kerahetRow}>
          <Ionicons name="alert-circle-outline" size={14} color="#F5D08A" />
          <Text style={styles.kerahetText}>{nextInfo.kerahetMessage}</Text>
        </View>
      )}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingVertical: 18,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#7A1608',
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  bgArt: {
    position: 'absolute',
    width: 230,
    height: 230,
    right: -38,
    bottom: -70,
    opacity: 0.22,
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  leftCol: {
    flex: 1,
    paddingRight: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  pillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#FFDA8A',
  },
  label: {
    color: 'rgba(255,246,230,0.92)',
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 1.1,
  },
  countdown: {
    color: '#FAF7F0',
    fontSize: 44,
    fontWeight: '800',
    letterSpacing: 0.8,
    fontVariant: ['tabular-nums'],
    lineHeight: 52,
    textShadowColor: 'rgba(70,10,0,0.35)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  metaLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 5,
  },
  nextTimeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: 99,
  },
  nextTimeText: {
    color: '#FAF7F0',
    fontSize: 11.5,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  currentSummary: {
    color: 'rgba(250,247,240,0.7)',
    fontSize: 12,
    fontWeight: '500',
  },
  currentHighlight: {
    color: '#FFDA8A',
    fontWeight: '700',
  },
  divider: {
    width: 1,
    height: 66,
    backgroundColor: 'rgba(250,247,240,0.2)',
    marginRight: 14,
  },
  qiblaWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  qiblaCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qiblaCaption: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.4,
    fontVariant: ['tabular-nums'],
  },
  progressTrack: {
    height: 5,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.14)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 99,
    backgroundColor: '#FFDA8A',
  },
  kerahetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  kerahetText: {
    color: '#F5D08A',
    fontSize: 12,
    fontWeight: '600',
  },
});
