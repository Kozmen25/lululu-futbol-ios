import React, { useMemo } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Defs, G, LinearGradient as SvgLinear, Path, Rect, Stop } from 'react-native-svg';

/** Gece modunun zemini: lacivert gökyüzü, yıldızlar ve altın ışıklı silüet. */
export const NAVY: [string, string, string] = ['#16295A', '#0B1636', '#050B1E'];
export const GOLD_LINE = '#D4B46A';

const { width: W, height: H } = Dimensions.get('window');

function rand(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Özgün, sade cami silüeti (kubbeler ve minareler). */
function skyline(w: number, base: number): string {
  const u = w / 100;
  const parts: string[] = [`M0 ${base}`];
  const dome = (cx: number, r: number, y: number) =>
    `L${(cx - r) * u} ${y} A${r * u} ${r * u * 0.95} 0 0 1 ${(cx + r) * u} ${y}`;
  const minaret = (x: number, top: number, y: number) =>
    `L${(x - 0.9) * u} ${y} L${(x - 0.9) * u} ${top + 6} L${x * u} ${top} L${(x + 0.9) * u} ${top + 6} L${(x + 0.9) * u} ${y}`;
  const y0 = base - 18;
  parts.push(`L${4 * u} ${y0 + 6}`, dome(10, 4, y0 + 6), `L${18 * u} ${y0 + 6}`);
  parts.push(minaret(22, base - 70, y0));
  parts.push(`L${28 * u} ${y0}`, dome(36, 8, y0 - 4), dome(50, 13, y0 - 14), dome(64, 8, y0 - 4), `L${72 * u} ${y0}`);
  parts.push(minaret(78, base - 70, y0));
  parts.push(`L${84 * u} ${y0 + 6}`, dome(90, 4, y0 + 6), `L${w} ${y0 + 8}`, `L${w} ${base}`, 'Z');
  return parts.join(' ');
}

export const StarryBackground: React.FC = () => {
  const stars = useMemo(() => {
    const r = rand(1447);
    return Array.from({ length: 110 }).map(() => ({
      x: r() * W,
      y: r() * H * 0.82,
      s: r() < 0.08 ? 1.5 : r() * 0.9 + 0.3,
      o: 0.25 + r() * 0.6,
    }));
  }, []);
  const base = H;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient colors={NAVY} locations={[0, 0.5, 1]} style={StyleSheet.absoluteFill} />
      <Svg width={W} height={H} style={StyleSheet.absoluteFill}>
        <Defs>
          <SvgLinear id="hz" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#E9C27A" stopOpacity="0" />
            <Stop offset="1" stopColor="#E9C27A" stopOpacity="0.10" />
          </SvgLinear>
        </Defs>
        <G>
          {stars.map((s, i) => (
            <Circle key={i} cx={s.x} cy={s.y} r={s.s} fill="#FFF6DF" opacity={s.o} />
          ))}
        </G>
        <Rect x={0} y={H * 0.72} width={W} height={H * 0.28} fill="url(#hz)" />
        <Path d={skyline(W, base)} fill="#040917" opacity={0.75} />
      </Svg>
    </View>
  );
};
