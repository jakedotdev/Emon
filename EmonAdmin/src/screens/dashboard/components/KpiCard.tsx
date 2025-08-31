import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useNavigation } from '@react-navigation/native';
import Card from './Card';
import SparkBars from './SparkBars';
import styles from '../styles/dashboardStyles';

export type KPI = {
  label: string;
  value: number | string;
  delta?: number;
  icon: string;
  spark?: number[];
  sparkLabels?: string[];
  route?: string;
};

export default function KpiCard({ kpi }: { kpi: KPI }) {
  const navigation = useNavigation<any>();
  const deltaColor = kpi.delta && kpi.delta >= 0 ? '#059669' : '#DC2626';
  const onPress = () => {
    if (kpi.route) navigation.navigate(kpi.route);
  };
  return (
    <TouchableOpacity activeOpacity={kpi.route ? 0.8 : 1} onPress={onPress}>
      <Card style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View>
            <Text style={styles.kpiLabel}>{kpi.label}</Text>
            <Text style={styles.kpiValue}>{kpi.value}</Text>
            {kpi.delta !== undefined ? (
              <Text style={[styles.kpiDelta, { color: deltaColor }]}> 
                {kpi.delta >= 0 ? '▲' : '▼'} {Math.abs(kpi.delta)}%
              </Text>
            ) : null}
          </View>
          <View style={styles.kpiIconWrap}>
            <Icon name={kpi.icon as any} size={22} color="#111827" />
          </View>
        </View>
        {kpi.spark && kpi.spark.length ? (
          <View style={{ marginTop: 12 }}>
            <SparkBars values={kpi.spark} labels={kpi.sparkLabels} />
          </View>
        ) : null}
      </Card>
    </TouchableOpacity>
  );
}
