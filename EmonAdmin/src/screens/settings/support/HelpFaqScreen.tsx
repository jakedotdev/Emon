import React, { useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const HelpFaqScreen: React.FC = () => {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#F3F4F6' }} contentContainerStyle={{ padding: 16 }}>
      <View style={styles.section}>
        <View style={styles.card}>
          <Text style={styles.title}>Help & FAQ</Text>
          <Text style={styles.subtitle}>Quick answers to common questions about using EMON Admin.</Text>
          <View style={styles.divider} />

          <FAQItem question="How do I add or manage users?">
            Go to Users. Tap the plus button to invite a user or create an admin. Use search and filters to
            locate users. Tap a user to view details, update roles, or deactivate the account.
          </FAQItem>

          <FAQItem question="How do I update my admin profile and avatar?">
            Open Settings → Profile. Edit your name and email, then tap the avatar to upload a photo. Changes are
            applied to both Admins and Users directories for consistency.
          </FAQItem>

          <FAQItem question="Why aren’t avatars showing in the Users list?">
            Ensure your profile has a valid photoURL or that the image exists in storage under
            {`profile-images/{uid}/profile.jpg`}. Pull-to-refresh the Users list after updating your profile.
          </FAQItem>

          <FAQItem question="How do I review reports and analytics?">
            Navigate to Reports to access generated reports. Use the filters to select time ranges and export as
            needed.
          </FAQItem>

          <FAQItem question="How do I manage devices assigned to a user?">
            From a user's details page, scroll to Devices. You can view, reassign, or remove devices from there.
          </FAQItem>

          <FAQItem question="Need more help?">
            Visit our online Help Center or contact Support. We typically respond within 24–48 hours.
          </FAQItem>

          <View style={styles.ctaBlock}>
            <TouchableOpacity onPress={() => Linking.openURL('mailto:support@emon.example.com?subject=EMON%20Admin%20Support')}>
              <Text style={styles.link}>Email Support →</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => Linking.openURL('https://emon.example.com/help')}>
              <Text style={[styles.link, { marginTop: 8 }]}>View Help Center →</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

export default HelpFaqScreen;

// ---- Local components ----
const FAQItem: React.FC<{ question: string; children: React.ReactNode }> = ({ question, children }) => {
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.faqCard}>
      <TouchableOpacity onPress={() => setOpen(!open)} activeOpacity={0.7} style={styles.faqHeader}>
        <Text style={styles.faqTitle}>{question}</Text>
        <Text style={styles.faqIcon}>{open ? '−' : '+'}</Text>
      </TouchableOpacity>
      {open ? (
        <View style={styles.faqBody}>
          <Text style={styles.answer}>{children}</Text>
        </View>
      ) : null}
    </View>
  );
};

// ---- Local styles ----
const styles = StyleSheet.create({
  section: { },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '800', color: '#111827' },
  subtitle: { marginTop: 6, fontSize: 14, lineHeight: 20, color: '#6B7280' },
  divider: { height: 1, backgroundColor: '#F3F4F6', marginTop: 12, marginBottom: 10 },
  answer: { marginTop: 6, color: '#374151', lineHeight: 20 },
  link: { color: '#2563EB', fontWeight: '600' },
  ctaBlock: { marginTop: 12 },
  faqCard: {
    borderWidth: 1,
    borderColor: '#F3F4F6',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 10,
    backgroundColor: '#FFFFFF',
  },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  faqTitle: { fontSize: 16, lineHeight: 22, fontWeight: '700', color: '#111827', flex: 1, paddingRight: 12 },
  faqIcon: { fontSize: 20, color: '#6B7280', width: 20, textAlign: 'right' },
  faqBody: { marginTop: 6 },
});
