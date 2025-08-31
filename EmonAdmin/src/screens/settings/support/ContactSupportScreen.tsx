import React from 'react';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const SUPPORT = {
  email: 'support@emon.example.com',
  phone: '+63 993 3726 809',
  helpCenter: 'https://emon.example.com/help',
  responseTime: 'Within 24–48 hours',
  hours: 'Mon–Fri, 9am–6pm (Asia/Manila)',
};

function SectionCard({ children, title, subtitle }: { children?: React.ReactNode; title?: string; subtitle?: string }) {
  return (
    <View style={styles.card}>
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      {children}
    </View>
  );
}

const Row: React.FC<{ icon?: string; label: string; value: string; onPress?: () => void }> = ({ icon, label, value, onPress }) => (
  <TouchableOpacity disabled={!onPress} onPress={onPress} style={styles.row}>
    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
      {icon ? <Text style={styles.rowIcon}>{icon}</Text> : null}
      <Text style={styles.rowLabel} numberOfLines={1}>{label}</Text>
    </View>
    <Text style={[styles.rowValue, onPress && { color: '#2563EB' }]} numberOfLines={1}>{value}</Text>
  </TouchableOpacity>
);

const ActionButton: React.FC<{ icon: string; label: string; onPress: () => void; color: string; bg: string }> = ({ icon, label, onPress, color, bg }) => (
  <TouchableOpacity onPress={onPress} style={[styles.actionBtn, { backgroundColor: bg }]}> 
    <Text style={[styles.actionIcon, { color }]}>{icon}</Text>
    <Text style={[styles.actionLabel, { color }]}>{label}</Text>
  </TouchableOpacity>
);

export default function ContactSupportScreen() {
  const mailto = () => Linking.openURL(`mailto:${SUPPORT.email}`);
  const call = () => Linking.openURL(`tel:${SUPPORT.phone.replace(/\s/g, '')}`);
  const help = () => Linking.openURL(SUPPORT.helpCenter);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#F3F4F6' }} contentContainerStyle={{ padding: 16 }}>
      <SectionCard title="Contact Support" subtitle="We're here to help. Reach us through any of the channels below.">
        <View style={{ height: 4 }} />
        <Row icon="✉️" label="Email" value={SUPPORT.email} onPress={mailto} />
        <Row icon="📞" label="Phone" value={SUPPORT.phone} onPress={call} />
        <Row icon="⏱️" label="Response time" value={SUPPORT.responseTime} />
        <Row icon="🗓️" label="Support hours" value={SUPPORT.hours} />
      </SectionCard>

      <SectionCard title="Quick Actions">
        <View style={styles.actionsRow}>
          <ActionButton icon="✉️" label="Email Support" onPress={mailto} color="#0B61D6" bg="#E3F2FD" />
          <ActionButton icon="📖" label="Help Center" onPress={help} color="#059669" bg="#E6FCEF" />
        </View>
      </SectionCard>

      <SectionCard title="Tips to get faster help">
        <View style={styles.tipItem}><Text style={styles.tipBullet}>•</Text><Text style={styles.tipText}>Describe what you were trying to do</Text></View>
        <View style={styles.tipItem}><Text style={styles.tipBullet}>•</Text><Text style={styles.tipText}>Include screenshots if possible</Text></View>
        <View style={styles.tipItem}><Text style={styles.tipBullet}>•</Text><Text style={styles.tipText}>Share the exact error message</Text></View>
        <View style={styles.tipItem}><Text style={styles.tipBullet}>•</Text><Text style={styles.tipText}>Tell us your device and app version</Text></View>
      </SectionCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    marginBottom: 16,
  },
  title: { fontSize: 18, fontWeight: '800', color: '#111827' },
  subtitle: { marginTop: 6, fontSize: 14, lineHeight: 20, color: '#6B7280' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomColor: '#F3F4F6',
    borderBottomWidth: 1,
  },
  rowIcon: { fontSize: 16, marginRight: 8 },
  rowLabel: { color: '#6B7280', flex: 1, marginRight: 8 },
  rowValue: { color: '#111827', fontWeight: '600', textAlign: 'right' },
  actionsRow: { flexDirection: 'row', gap: 12, marginTop: 8 },
  actionBtn: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIcon: { fontSize: 18, marginBottom: 6, fontWeight: '600' },
  actionLabel: { fontSize: 14, fontWeight: '700' },
  tipItem: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 6 },
  tipBullet: { width: 18, color: '#6B7280' },
  tipText: { flex: 1, color: '#374151', lineHeight: 20 },
});
