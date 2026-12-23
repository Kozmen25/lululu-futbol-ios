import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, Easing, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, G, Path, Pattern, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg';

/** Günbatımı tonları (geri sayım kartı vb. için kullanılıyor). */
export const SUNSET: [string, string, string] = ['#FFB24D', '#D2521A', '#6E1406'];
/** Açılış ve tanıtım ekranının sade, gece yeşili tonları. */
export const NIGHT: [string, string, string] = ['#16295A', '#0B1636', '#050B1E'];
export const GOLD = '#D4B46A';

interface Props {
  ready: boolean;
  onDone: () => void;
}

const { width: W, height: H } = Dimensions.get('window');
const AnimatedPath = Animated.createAnimatedComponent(Path);

/** Sekiz köşeli yıldız (iki kare üst üste) — hafif geometrik desen. */
function star(cx: number, cy: number, r: number) {
  const pts = (rot: number) =>
    [0, 1, 2, 3]
      .map((i) => {
        const a = rot + (Math.PI / 2) * i;
        return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
      })
      .join(' ');
  return [pts(0), pts(Math.PI / 4)];
}

export const IntroSplash: React.FC<Props> = ({ ready, onDone }) => {
  const art = useRef(new Animated.Value(0)).current;
  const arch = useRef(new Animated.Value(0)).current;
  const title = useRef(new Animated.Value(0)).current;
  const line = useRef(new Animated.Value(0)).current;
  const out = useRef(new Animated.Value(1)).current;
  const started = useRef(Date.now());

  const artSize = Math.min(W * 0.7, 300);
  const archW = artSize * 1.18;
  const archH = artSize * 1.32;
  // Sivri kemer (mihrap nişi) çizgisi
  const archPath = `M ${4} ${archH} L ${4} ${archH * 0.42} Q ${4} ${archH * 0.12} ${archW / 2} ${4} Q ${archW - 4} ${archH * 0.12} ${archW - 4} ${archH * 0.42} L ${archW - 4} ${archH}`;
  const archLen = archH * 2 + archW * 1.1;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(art, { toValue: 1, duration: 1100, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(arch, { toValue: 1, duration: 1400, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }),
      Animated.sequence([
        Animated.delay(450),
        Animated.timing(title, { toValue: 1, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
      Animated.sequence([
        Animated.delay(750),
        Animated.timing(line, { toValue: 1, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  useEffect(() => {
    if (!ready) return;
    const wait = Math.max(0, 1900 - (Date.now() - started.current));
    const t = setTimeout(() => {
      Animated.timing(out, { toValue: 0, duration: 420, easing: Easing.in(Easing.quad), useNativeDriver: true }).start(() =>
        onDone()
      );
    }, wait);
    return () => clearTimeout(t);
  }, [ready]);

  const artScale = art.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] });
  const titleY = title.interpolate({ inputRange: [0, 1], outputRange: [10, 0] });
  const dash = arch.interpolate({ inputRange: [0, 1], outputRange: [archLen, 0] });

  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: out, zIndex: 100 }]}>
      <LinearGradient colors={NIGHT} locations={[0, 0.55, 1]} style={StyleSheet.absoluteFill} />
      <Svg width={W} height={H} style={StyleSheet.absoluteFill}>
        <Defs>
          <Pattern id="p" width={64} height={64} patternUnits="userSpaceOnUse">
            {star(32, 32, 14).map((pt, i) => (
              <Polygon key={i} points={pt} fill="none" stroke={GOLD} strokeWidth={0.8} />
            ))}
          </Pattern>
          <RadialGradient id="fadeMask" cx="50%" cy="38%" r="70%">
            <Stop offset="0" stopColor="#0B1636" stopOpacity="0.85" />
            <Stop offset="1" stopColor="#0B1636" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="glow" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#F3D9A0" stopOpacity="0.20" />
            <Stop offset="1" stopColor="#F3D9A0" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <G opacity={0.07}>
          <Rect width={W} height={H} fill="url(#p)" />
        </G>
        <Rect width={W} height={H} fill="url(#fadeMask)" />
        <Circle cx={W / 2} cy={H * 0.4} r={artSize * 0.85} fill="url(#glow)" />
      </Svg>

      <View style={styles.center}>
        <View style={{ width: archW, height: archH, alignItems: 'center', justifyContent: 'flex-end' }}>
          <Svg width={archW} height={archH} style={StyleSheet.absoluteFill}>
            <AnimatedPath
              d={archPath}
              stroke={GOLD}
              strokeWidth={1.4}
              strokeOpacity={0.7}
              fill="none"
              strokeDasharray={`${archLen}`}
              strokeDashoffset={dash as any}
            />
          </Svg>
          <Animated.Image
            source={require('../../assets/mosque-night.png')}
            resizeMode="contain"
            style={{ width: artSize, height: artSize * 1.05, opacity: art, transform: [{ scale: artScale }] }}
          />
        </View>
        <Animated.View style={{ opacity: title, transform: [{ translateY: titleY }], alignItems: 'center' }}>
          <Text style={styles.title}>Mihrab</Text>
          <Animated.View style={[styles.divider, { transform: [{ scaleX: line }] }]} />
          <Text style={styles.subtitle}>EZAN VAKTİ & TAKVİM</Text>
        </Animated.View>
      </View>
      <Animated.Text style={[styles.footer, { opacity: title }]}>Vakitler hesaplanıyor…</Animated.Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 30 },
  title: {
    marginTop: 26,
    color: '#FFFFFF',
    fontSize: 40,
    fontWeight: '700',
    letterSpacing: 2,
  },
  divider: { width: 44, height: 1.5, backgroundColor: GOLD, marginTop: 10, marginBottom: 10, borderRadius: 1 },
  subtitle: {
    color: GOLD,
    fontSize: 12.5,
    fontWeight: '600',
    letterSpacing: 4.5,
  },
  footer: {
    position: 'absolute',
    bottom: 54,
    alignSelf: 'center',
    color: 'rgba(255,255,255,0.55)',
    fontSize: 13,
    letterSpacing: 0.5,
  },
});
