import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

export type PolicySectionData = {
  heading: string;
  content: string;
};

export type PolicyScreenProps = {
  title: string;
  updated?: string;
  sections: PolicySectionData[];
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

function PolicySection({ heading, content }: PolicySectionData) {
  return (
    <View style={{ marginTop: 12 }}>
      <Text style={styles.sectionHeading}>{heading}</Text>
      <Text style={styles.paragraph}>{content}</Text>
    </View>
  );
}

export default function PolicyScreen({ title, updated, sections }: PolicyScreenProps) {
  const subtitle = updated ? `Last updated: ${updated}` : undefined;
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#F3F4F6' }}
      contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
      showsVerticalScrollIndicator={true}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      scrollEventThrottle={16}
      contentInsetAdjustmentBehavior="automatic"
    >
      <SectionCard title={title} subtitle={subtitle}>
        {sections.map((s, idx) => (
          <PolicySection key={`${s.heading}-${idx}`} heading={s.heading} content={s.content} />
        ))}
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
  subtitle: { marginTop: 6, fontSize: 12, lineHeight: 18, color: '#6B7280' },
  sectionHeading: { fontSize: 14, fontWeight: '800', color: '#111827' },
  paragraph: { marginTop: 6, color: '#374151', lineHeight: 20 },
});
