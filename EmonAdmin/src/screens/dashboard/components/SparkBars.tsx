import React, { useState } from 'react';
import { View, Pressable, Text } from 'react-native';
import styles from '../styles/dashboardStyles';

export default function SparkBars({ values, labels }: { values: number[]; labels?: string[] }) {
  const max = Math.max(1, ...values);
  const [selected, setSelected] = useState<number | null>(null);

  // Map a value in [0,1] to a color from red (low) -> yellow (mid) -> green (high)
  const valueToColor = (t: number) => {
    const clamp = (x: number) => Math.max(0, Math.min(1, x));
    const v = clamp(t);
    let r = 0, g = 0, b = 0;
    if (v <= 0.5) {
      // Red (255,0,0) -> Yellow (255,255,0)
      const k = v / 0.5; // 0..1
      r = 255;
      g = Math.round(255 * k);
      b = 0;
    } else {
      // Yellow (255,255,0) -> Green (0,128,0)
      const k = (v - 0.5) / 0.5; // 0..1
      r = Math.round(255 * (1 - k));
      g = Math.round(255 - (255 - 128) * k); // 255 -> 128
      b = 0;
    }
    return `rgb(${r},${g},${b})`;
  };

  return (
    <View style={styles.sparkRow}>
      {values.map((v, i) => {
        const t = v <= 0 ? 0 : v / max;
        const height = 24 + (40 * v) / max;
        const backgroundColor = valueToColor(t);
        const isSelected = selected === i;
        return (
          <View key={i} style={{ justifyContent: 'flex-end' }}>
            {isSelected ? (
              <View style={{ position: 'absolute', bottom: height + 8, alignSelf: 'center' }}>
                <View style={{ paddingHorizontal: 8, paddingVertical: 4, backgroundColor: '#111827', borderRadius: 6 }}>
                  <Text style={{ color: '#fff', fontSize: 11, fontWeight: '600' }}>
                    {labels?.[i] ? `${labels[i]} · ${v}` : `${v}`}
                  </Text>
                </View>
              </View>
            ) : null}
            <Pressable onPress={() => setSelected(isSelected ? null : i)}>
              <View style={[styles.sparkBar, { height, backgroundColor }]} />
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

