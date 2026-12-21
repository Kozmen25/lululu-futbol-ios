import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Image,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, G, Polygon, RadialGradient, Stop, Circle } from 'react-native-svg';

export const SUNSET: [string, string, string] = ['#FFB24D', '#D2521A', '#6E1406'];

interface Props {
  ready: boolean;
  onDone: () => void;
}

const { width: W, height: H } = Dimensions.get('window');
const RAYS = 18;

export const IntroSplash: React.FC<Props> = ({ ready, onDone }) => {
  const rot = useRef(new Animated.Value(0)).current;
  const art = useRef(new Animated.Value(0)).current;
  const title = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;
  const out = useRef(new Animated.Value(1)).current;
  const started = useRef(Date.now());

  useEffect(() => {
    Animated.loop(
      Animated.timing(rot, {
        toValue: 1,
        duration: 24000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
    Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 1400, useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0, duration: 1400, useNativeDriver: true }),
      ])
    ).start();
    Animated.sequence([
      Animated.timing(art, {
        toValue: 1,
        duration: 900,
        easing: Easing.out(Easing.back(1.4)),
        useNativeDriver: true,
      }),
      Animated.timing(title, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  useEffect(() => {
    if (!ready) return;
    const wait = Math.max(0, 2300 - (Date.now() - started.current));
    const t = setTimeout(() => {
      Animated.timing(out, {
        toValue: 0,
        duration: 450,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }).start(() => onDone());
    }, wait);
    return () => clearTimeout(t);
  }, [ready]);

  const spin = rot.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const artScale = art.interpolate({ inputRange: [0, 1], outputRange: [0.82, 1] });
  const artY = art.interpolate({ inputRange: [0, 1], outputRange: [30, 0] });
  const titleY = title.interpolate({ inputRange: [0, 1], outputRange: [16, 0] });
  const glowScale = glow.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1.08] });
  const R = Math.max(W, H);
  const artSize = Math.min(W * 0.78, 340);

  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity: out, zIndex: 100 }]}>
      <LinearGradient colors={SUNSET} style={StyleSheet.absoluteFill} />
      <Animated.View
        style={[
          styles.rays,
          { width: R * 2, height: R * 2, left: W / 2 - R, top: H * 0.4 - R, transform: [{ rotate: spin }] },
        ]}
      >
        <Svg width={R * 2} height={R * 2}>
          <G opacity={0.13}>
            {Array.from({ length: RAYS }).map((_, i) => {
              const a0 = (2 * Math.PI * i) / RAYS;
              const a1 = a0 + Math.PI / RAYS / 1.6;
              return (
                <Polygon
                  key={i}
                  points={`${R},${R} ${R + R * Math.cos(a0)},${R + R * Math.sin(a0)} ${R + R * Math.cos(a1)},${R + R * Math.sin(a1)}`}
                  fill="#FFF3D6"
                />
              );
            })}
          </G>
        </Svg>
      </Animated.View>

      <View style={styles.center}>
        <Animated.View style={[styles.glow, { transform: [{ scale: glowScale }] }]}>
          <Svg width={artSize * 1.5} height={artSize * 1.5}>
            <Defs>
              <RadialGradient id="g" cx="50%" cy="50%" r="50%">
                <Stop offset="0" stopColor="#FFE7B0" stopOpacity="0.75" />
                <Stop offset="1" stopColor="#FFE7B0" stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Circle cx={artSize * 0.75} cy={artSize * 0.75} r={artSize * 0.75} fill="url(#g)" />
          </Svg>
        </Animated.View>
        <Animated.Image
          source={require('../../assets/mosque-art.png')}
          resizeMode="contain"
          style={{
            width: artSize,
            height: artSize,
            opacity: art,
            transform: [{ translateY: artY }, { scale: artScale }],
          }}
        />
        <Animated.View style={{ opacity: title, transform: [{ translateY: titleY }], alignItems: 'center' }}>
          <Text style={styles.title}>Mihrab</Text>
          <Text style={styles.subtitle}>EZAN VAKTİ & TAKVİM</Text>
        </Animated.View>
      </View>
      <Animated.Text style={[styles.footer, { opacity: title }]}>
        Vakitler hesaplanıyor…
      </Animated.Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  rays: { position: 'absolute' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 40 },
  glow: { position: 'absolute', top: '22%' },
  title: {
    marginTop: 18,
    color: '#FFF8EC',
    fontSize: 46,
    fontWeight: '800',
    letterSpacing: 1,
    textShadowColor: 'rgba(80,10,0,0.45)',
    textShadowOffset: { width: 0, height: 3 },
    textShadowRadius: 10,
  },
  subtitle: {
    marginTop: 4,
    color: '#FFE2B0',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 4,
  },
  footer: {
    position: 'absolute',
    bottom: 54,
    alignSelf: 'center',
    color: 'rgba(255,240,215,0.85)',
    fontSize: 13,
    letterSpacing: 0.5,
  },
});
