import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

interface Props {
  count: number;
  target: number;
  laps: number;
  onTap: () => void;
}

const W = 230;
const H = 280;
const BODY = `M115 10 C186 10 214 62 214 134 C214 214 176 270 115 270 C54 270 16 214 16 134 C16 62 44 10 115 10 Z`;

/** Mihrab'ın kendi zikirmatik çizimi: lacivert gövde, altın çerçeve, altın düğme. */
export const ZikirCounter: React.FC<Props> = ({ count, target, laps, onTap }) => {
  const press = useRef(new Animated.Value(0)).current;
  const scale = press.interpolate({ inputRange: [0, 1], outputRange: [1, 0.93] });
  const digits = String(count % 100000).padStart(5, '0');
  const progress = target > 0 ? Math.min(1, count / target) : 0;

  const pressIn = () => Animated.timing(press, { toValue: 1, duration: 70, useNativeDriver: true }).start();
  const pressOut = () => Animated.spring(press, { toValue: 0, friction: 4, useNativeDriver: true }).start();

  return (
    <View style={{ width: W, height: H, alignSelf: 'center' }}>
      <Svg width={W} height={H} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="body" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#2A4486" />
            <Stop offset="0.55" stopColor="#14275A" />
            <Stop offset="1" stopColor="#0A1534" />
          </LinearGradient>
          <LinearGradient id="rim" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#F6DE9E" />
            <Stop offset="0.5" stopColor="#C99B48" />
            <Stop offset="1" stopColor="#F2D58E" />
          </LinearGradient>
          <LinearGradient id="lcd" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#F4EEDA" />
            <Stop offset="1" stopColor="#DCD3B4" />
          </LinearGradient>
          <RadialGradient id="shine" cx="35%" cy="20%" r="60%">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.22" />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Ellipse cx={115} cy={272} rx={80} ry={7} fill="#000" opacity={0.25} />
        <Path d={BODY} fill="url(#body)" stroke="url(#rim)" strokeWidth={3.5} />
        <Path d={BODY} fill="url(#shine)" />
        {/* LCD */}
        <Rect x={42} y={52} width={146} height={56} rx={12} fill="#0B1534" stroke="url(#rim)" strokeWidth={2} />
        <Rect x={50} y={59} width={130} height={42} rx={7} fill="url(#lcd)" />
        {/* İlerleme çizgisi */}
        <Rect x={60} y={120} width={110} height={3} rx={1.5} fill="#FFFFFF" opacity={0.12} />
        <Rect x={60} y={120} width={110 * progress} height={3} rx={1.5} fill="#E6C57C" />
        {/* Düğme yuvası */}
        <Circle cx={115} cy={190} r={56} fill="#081129" stroke="url(#rim)" strokeWidth={2.5} />
      </Svg>

      <View style={styles.lcd} pointerEvents="none">
        <Text style={styles.digits}>{digits}</Text>
      </View>
      <Text style={styles.meta} pointerEvents="none">
        {target > 0 ? `HEDEF ${target}` : 'SERBEST'}
        {laps > 0 ? `  ·  ${laps}. TUR` : ''}
      </Text>

      <Pressable
        onPress={onTap}
        onPressIn={pressIn}
        onPressOut={pressOut}
        style={styles.btnArea}
        accessibilityRole="button"
        accessibilityLabel="Zikir sayacını artır"
        hitSlop={14}
      >
        <Animated.View style={{ transform: [{ scale }] }}>
          <Svg width={92} height={92}>
            <Defs>
          <RadialGradient id="btn" cx="42%" cy="38%" r="65%">
            <Stop offset="0" stopColor="#FFF7DE" />
            <Stop offset="0.55" stopColor="#E6C57C" />
            <Stop offset="1" stopColor="#9A7433" />
          </RadialGradient>
            </Defs>
            <Circle cx={46} cy={46} r={44} fill="url(#btn)" />
            <Circle cx={46} cy={46} r={44} fill="none" stroke="#FFF3CF" strokeOpacity={0.6} strokeWidth={1.5} />
            <Circle cx={46} cy={46} r={30} fill="none" stroke="#8C6A2A" strokeOpacity={0.35} strokeWidth={1} />
          </Svg>
        </Animated.View>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  lcd: { position: 'absolute', left: 50, top: 59, width: 130, height: 42, alignItems: 'center', justifyContent: 'center' },
  digits: {
    fontFamily: 'Menlo',
    fontSize: 34,
    fontWeight: '700',
    color: '#1B2440',
    letterSpacing: 3,
    fontVariant: ['tabular-nums'],
  },
  meta: {
    position: 'absolute',
    top: 128,
    width: W,
    textAlign: 'center',
    color: '#E6C57C',
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 2,
  },
  btnArea: { position: 'absolute', left: 115 - 46, top: 190 - 46, width: 92, height: 92 },
});
