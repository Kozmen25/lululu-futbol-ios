import React, { useMemo } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Svg, {
  Circle,
  G,
  Line,
  Path,
  Polygon,
  Rect,
  Text as SvgText,
} from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import {
  getCardinalDirectionTr,
  getDistanceToKaabaKm,
  getQiblaBearing,
} from '../services/prayerService';
import { normalizeDeg, useQiblaCompass } from '../hooks/useQiblaCompass';

interface Props {
  onOpenCityPicker: () => void;
}

export const QiblaScreen: React.FC<Props> = ({ onOpenCityPicker }) => {
  const { city, theme, detectLocationCity, isLocating } = useApp();

  const initialWebHeading = useMemo(
    () => Math.round(getQiblaBearing(city.latitude, city.longitude) - 22),
    [city.latitude, city.longitude]
  );

  const {
    heading,
    setHeading,
    qiblaBearing,
    deltaToQibla,
    isAligned,
    sensorSource,
  } = useQiblaCompass({
    latitude: city.latitude,
    longitude: city.longitude,
    hapticOnAlign: true,
    initialWebHeading,
  });

  const distanceKm = useMemo(
    () => getDistanceToKaabaKm(city.latitude, city.longitude),
    [city.latitude, city.longitude]
  );

  const cardinalTr = useMemo(
    () => getCardinalDirectionTr(qiblaBearing),
    [qiblaBearing]
  );

  const accuracyNote =
    sensorSource === 'demo'
      ? Platform.OS === 'web'
        ? 'Web önizleme modunda pusula altındaki butonlarla açıyı test edebilirsiniz.'
        : 'Bu cihazda manyetometre sensörü bulunamadı. Manuel önizleme etkin.'
      : 'Telefonu yere paralel tutun; gerekirse 8 çizerek kalibre edin.';

  const turnInstruction = useMemo(() => {
    if (isAligned) return 'Kıble yönündesiniz';
    const absDeg = Math.round(Math.abs(deltaToQibla));
    return deltaToQibla > 0
      ? `Sağa ${absDeg}° dönün`
      : `Sola ${absDeg}° dönün`;
  }, [isAligned, deltaToQibla]);

  // Precompute 72 tick marks around the dial
  const ticks = useMemo(() => {
    return Array.from({ length: 72 }, (_, idx) => {
      const deg = idx * 5;
      const isMajor = deg % 90 === 0;
      const isMedium = deg % 30 === 0;
      const rad = ((deg - 90) * Math.PI) / 180;
      const rOuter = 122;
      const rInner = isMajor ? 106 : isMedium ? 112 : 117;
      return {
        deg,
        isMajor,
        isMedium,
        x1: 140 + rInner * Math.cos(rad),
        y1: 140 + rInner * Math.sin(rad),
        x2: 140 + rOuter * Math.cos(rad),
        y2: 140 + rOuter * Math.sin(rad),
      };
    });
  }, []);

  const dialRotation = -heading;
  const qiblaNeedleRotation = qiblaBearing - heading;

  const formattedDistance = distanceKm
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: theme.screenBg }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Top Location Header */}
      <View
        style={[
          styles.topCard,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
          },
        ]}
      >
        <View>
          <Text style={[styles.eyebrow, { color: theme.gold }]}>
            KIBLE PUSULASI
          </Text>
          <Text style={[styles.cityTitle, { color: theme.text }]}>
            {city.name}
          </Text>
        </View>

        <View style={styles.topActions}>
          <Pressable
            onPress={() => detectLocationCity()}
            disabled={isLocating}
            style={[
              styles.smallActionBtn,
              { backgroundColor: theme.primarySoft },
            ]}
          >
            <Ionicons name="navigate" size={15} color={theme.primary} />
            <Text style={[styles.smallActionText, { color: theme.primary }]}>
              {isLocating ? '...' : 'GPS'}
            </Text>
          </Pressable>

          <Pressable
            onPress={onOpenCityPicker}
            style={[
              styles.smallActionBtn,
              { backgroundColor: theme.surfaceMuted },
            ]}
          >
            <Ionicons
              name="location-outline"
              size={15}
              color={theme.textSecondary}
            />
            <Text
              style={[styles.smallActionText, { color: theme.textSecondary }]}
            >
              Değiştir
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Alignment Status Pill */}
      <View
        style={[
          styles.statusBanner,
          {
            backgroundColor: isAligned ? theme.success : theme.surface,
            borderColor: isAligned ? theme.success : theme.borderStrong,
          },
        ]}
      >
        <Ionicons
          name={isAligned ? 'checkmark-circle' : 'compass-outline'}
          size={20}
          color={isAligned ? '#FFFFFF' : theme.gold}
        />
        <Text
          style={[
            styles.statusText,
            { color: isAligned ? '#FFFFFF' : theme.text },
          ]}
        >
          {turnInstruction}
        </Text>
      </View>

      {/* Main SVG Compass Dial */}
      <View
        style={[
          styles.compassContainer,
          {
            backgroundColor: theme.surface,
            borderColor: isAligned ? theme.success : theme.borderStrong,
            shadowColor: theme.shadowColor,
          },
        ]}
      >
        {/* Fixed top phone pointer */}
        <View style={styles.fixedPointer}>
          <View
            style={[
              styles.pointerTriangle,
              { borderBottomColor: isAligned ? theme.success : theme.gold },
            ]}
          />
        </View>

        <Svg width={280} height={280} viewBox="0 0 280 280">
          {/* Outer decorative ring */}
          <Circle
            cx="140"
            cy="140"
            r="132"
            fill={theme.surfaceMuted}
            stroke={isAligned ? theme.success : theme.borderStrong}
            strokeWidth={isAligned ? 3 : 1.5}
          />
          <Circle
            cx="140"
            cy="140"
            r="122"
            fill={theme.surface}
            stroke={theme.border}
            strokeWidth="1"
          />

          {/* Rotating Compass Rose (North aligned to Earth) */}
          <G transform={`rotate(${dialRotation}, 140, 140)`}>
            {ticks.map((t) => (
              <Line
                key={t.deg}
                x1={t.x1}
                y1={t.y1}
                x2={t.x2}
                y2={t.y2}
                stroke={
                  t.deg === 0
                    ? theme.accentRed
                    : t.isMajor
                    ? theme.text
                    : t.isMedium
                    ? theme.textSecondary
                    : theme.borderStrong
                }
                strokeWidth={t.isMajor ? 2.2 : t.isMedium ? 1.4 : 1}
              />
            ))}

            {/* Cardinal letters */}
            <SvgText
              x="140"
              y="47"
              fill={theme.accentRed}
              fontSize="15"
              fontWeight="800"
              textAnchor="middle"
            >
              K
            </SvgText>
            <SvgText
              x="234"
              y="145"
              fill={theme.textSecondary}
              fontSize="14"
              fontWeight="700"
              textAnchor="middle"
            >
              D
            </SvgText>
            <SvgText
              x="140"
              y="243"
              fill={theme.textSecondary}
              fontSize="14"
              fontWeight="700"
              textAnchor="middle"
            >
              G
            </SvgText>
            <SvgText
              x="46"
              y="145"
              fill={theme.textSecondary}
              fontSize="14"
              fontWeight="700"
              textAnchor="middle"
            >
              B
            </SvgText>

            {/* Inner subtle geometric circle */}
            <Circle
              cx="140"
              cy="140"
              r="72"
              fill="none"
              stroke={theme.border}
              strokeWidth="1"
              strokeDasharray="3,4"
            />
          </G>

          {/* Qibla Pointer Needle & Kaaba Crest */}
          <G transform={`rotate(${qiblaNeedleRotation}, 140, 140)`}>
            <Polygon
              points="140,42 149,140 140,158 131,140"
              fill={isAligned ? theme.success : theme.primary}
            />
            <Polygon
              points="140,158 145,190 140,198 135,190"
              fill={theme.borderStrong}
            />

            {/* Stylized Kaaba Emblem at Qibla tip */}
            <G transform="translate(128, 12)">
              <Rect
                x="0"
                y="0"
                width="24"
                height="24"
                rx="4"
                fill="#1A1B1A"
                stroke={theme.gold}
                strokeWidth="1.6"
              />
              <Rect x="2" y="6" width="20" height="3.2" fill="#E3BC63" />
              <Path d="M10 13 H14 V22 H10 Z" fill="#C99E44" />
            </G>
          </G>

          {/* Center Pivot Cap */}
          <Circle
            cx="140"
            cy="140"
            r="11"
            fill={theme.surface}
            stroke={isAligned ? theme.success : theme.gold}
            strokeWidth="3"
          />
          <Circle
            cx="140"
            cy="140"
            r="4"
            fill={isAligned ? theme.success : theme.primary}
          />
        </Svg>

        {/* Web / Demo test controls */}
        {sensorSource === 'demo' && (
          <View style={styles.demoRow}>
            <Pressable
              onPress={() => setHeading((h) => normalizeDeg(h - 15))}
              style={[styles.demoBtn, { backgroundColor: theme.surfaceMuted }]}
            >
              <Text style={[styles.demoBtnText, { color: theme.text }]}>
                -15° Sola
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setHeading(qiblaBearing)}
              style={[styles.demoBtn, { backgroundColor: theme.primary }]}
            >
              <Text style={[styles.demoBtnText, { color: theme.textOnPrimary }]}>
                Kıbleye Hizala
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setHeading((h) => normalizeDeg(h + 15))}
              style={[styles.demoBtn, { backgroundColor: theme.surfaceMuted }]}
            >
              <Text style={[styles.demoBtnText, { color: theme.text }]}>
                +15° Sağa
              </Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* Telemetry Cards */}
      <View style={styles.metricsRow}>
        <View
          style={[
            styles.metricCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.metricLabel, { color: theme.textMuted }]}>
            KIBLE AÇISI
          </Text>
          <Text style={[styles.metricValue, { color: theme.primary }]}>
            {qiblaBearing.toFixed(1)}° {cardinalTr}
          </Text>
          <Text style={[styles.metricSub, { color: theme.textSecondary }]}>
            Kuzeyden saat yönünde
          </Text>
        </View>

        <View
          style={[
            styles.metricCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.metricLabel, { color: theme.textMuted }]}>
            KÂBE MESAFESİ
          </Text>
          <Text style={[styles.metricValue, { color: theme.text }]}>
            {formattedDistance} km
          </Text>
          <Text style={[styles.metricSub, { color: theme.textSecondary }]}>
            Mekke-i Mükerreme
          </Text>
        </View>
      </View>

      {/* Calibration Tip */}
      <View
        style={[
          styles.tipBox,
          { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
        ]}
      >
        <Ionicons
          name="information-circle-outline"
          size={18}
          color={theme.gold}
        />
        <Text style={[styles.tipText, { color: theme.textSecondary }]}>
          {accuracyNote}
        </Text>
      </View>

      <View style={{ height: 24 }} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 14,
  },
  topCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 18,
    borderWidth: 1,
  },
  eyebrow: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 2,
  },
  cityTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  topActions: {
    flexDirection: 'row',
    gap: 8,
  },
  smallActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
  },
  smallActionText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 15,
    fontWeight: '700',
  },
  compassContainer: {
    alignItems: 'center',
    paddingTop: 16,
    paddingBottom: 20,
    paddingHorizontal: 16,
    borderRadius: 24,
    borderWidth: 1.5,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  fixedPointer: {
    marginBottom: 4,
  },
  pointerTriangle: {
    width: 0,
    height: 0,
    borderLeftWidth: 7,
    borderRightWidth: 7,
    borderBottomWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    transform: [{ rotate: '180deg' }],
  },
  demoRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  demoBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  demoBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  metricCard: {
    flex: 1,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  metricLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 4,
    fontVariant: ['tabular-nums'],
  },
  metricSub: {
    fontSize: 11.5,
    marginTop: 2,
  },
  tipBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  tipText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
  },
});
