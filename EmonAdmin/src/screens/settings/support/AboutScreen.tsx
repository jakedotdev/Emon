import React from 'react';
import { ScrollView, View, Text, TouchableOpacity, Linking } from 'react-native';
import { useNavigation } from '@react-navigation/native';

type AboutInfo = {
  appName: string;
  tagline: string;
  version: string;
  build: string;
  company: string;
  website: string;
  supportEmail: string;
  description: string;
};

const ABOUT: AboutInfo = {
  appName: 'EMON Admin',
  tagline: 'Administrative console for users, devices, and reports',
  version: '1.0.0',
  build: '100',
  company: 'EMON Technologies',
  website: 'https://emon.example.com',
  supportEmail: 'support@emon.example.com',
  description:
    'EMON Admin empowers administrators to efficiently manage users, devices, and operational reports. It provides secure access controls, insightful overviews, and streamlined workflows to keep your operations running smoothly.',
};

function SectionCard({ children, title, subtitle }: { children?: React.ReactNode; title?: string; subtitle?: string }) {
  return (
    <View style={{ backgroundColor: '#FFFFFF', borderRadius: 10, padding: 16, borderWidth: 1, borderColor: '#E5E7EB', marginBottom: 16 }}>
      {title ? <Text style={{ fontSize: 16, fontWeight: '800', color: '#111827', marginBottom: subtitle ? 4 : 12 }}>{title}</Text> : null}
      {subtitle ? <Text style={{ color: '#6B7280', marginBottom: 12 }}>{subtitle}</Text> : null}
      {children}
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8 }}>
      <Text style={{ width: 120, color: '#6B7280' }}>{label}</Text>
      <Text style={{ color: '#111827', flex: 1, fontWeight: '600' }}>{value}</Text>
    </View>
  );
}

function LinkRow({ label, url }: { label: string; url: string }) {
  const open = async () => {
    try {
      await Linking.openURL(url);
    } catch {}
  };
  return (
    <TouchableOpacity onPress={open} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 10 }}>
      <Text style={{ color: '#2563EB', fontWeight: '600' }}>{label}</Text>
      <Text style={{ marginLeft: 'auto', color: '#6B7280' }}>→</Text>
    </TouchableOpacity>
  );
}

function MailRow({ label, email }: { label: string; email: string }) {
  return <LinkRow label={label} url={`mailto:${email}`} />;
}

function AppBadge({ name }: { name: string }) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() ?? '')
    .join('');
  return (
    <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: '#111827', alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: '#FFFFFF', fontWeight: '800' }}>{initials || 'EM'}</Text>
    </View>
  );
}

export default function AboutScreen() {
  const navigation = useNavigation();

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#F3F4F6' }} contentContainerStyle={{ padding: 16 }}>
      <SectionCard>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <AppBadge name={ABOUT.appName} />
          <View style={{ marginLeft: 12, flex: 1 }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: '#111827' }}>{ABOUT.appName}</Text>
            <Text style={{ color: '#6B7280' }}>{ABOUT.tagline}</Text>
          </View>
        </View>
      </SectionCard>

      <SectionCard title="About" subtitle="Overview">
        <Text style={{ color: '#4B5563', lineHeight: 20 }}>{ABOUT.description}</Text>
      </SectionCard>

      <SectionCard title="Application">
        <InfoRow label="Version" value={ABOUT.version} />
        <InfoRow label="Build" value={ABOUT.build} />
        <InfoRow label="Company" value={ABOUT.company} />
      </SectionCard>

      <SectionCard title="Resources">
        <LinkRow label="Website" url={ABOUT.website} />
        <MailRow label="Contact Support" email={ABOUT.supportEmail} />
      </SectionCard>

      <SectionCard title="Legal">
        <TouchableOpacity onPress={() => navigation.navigate('PrivacyPolicy' as never)} style={{ paddingVertical: 10 }}>
          <Text style={{ color: '#2563EB', fontWeight: '600' }}>Privacy Policy</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('TermsOfService' as never)} style={{ paddingVertical: 10 }}>
          <Text style={{ color: '#2563EB', fontWeight: '600' }}>Terms of Service</Text>
        </TouchableOpacity>
      </SectionCard>
    </ScrollView>
  );
}
