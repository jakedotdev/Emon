import React from 'react';
import PolicyScreen, { PolicySectionData } from '../../../components/policy/PolicyScreen';

export default function TermsOfServiceScreen() {
  const updated = 'August 29, 2025';
  const sections: PolicySectionData[] = [
    {
      heading: 'Overview',
      content:
        'These Terms govern your use of EMON Admin. By using the app, you agree to these Terms. If you do not agree, do not use the app.',
    },
    {
      heading: 'Use of Service',
      content:
        'You must use the app in compliance with applicable laws. Do not interfere with the operation of the app or access it using methods other than our interfaces.',
    },
    {
      heading: 'Accounts',
      content:
        'You are responsible for safeguarding your account credentials and for activity under your account. Notify us immediately of any unauthorized use.',
    },
    {
      heading: 'Admin Responsibilities',
      content:
        'Admins must handle user data responsibly, access only necessary information, and respect privacy and security policies.',
    },
    {
      heading: 'Prohibited Activities',
      content:
        'Do not attempt to reverse engineer, decompile, or exploit vulnerabilities. Do not misuse data or infringe on rights of others.',
    },
    {
      heading: 'Termination',
      content:
        'We may suspend or terminate access for violations of these Terms. You may stop using the app at any time.',
    },
    {
      heading: 'Changes to Terms',
      content:
        'We may update these Terms. Continued use after changes constitutes acceptance of the new Terms.',
    },
    {
      heading: 'Contact',
      content: 'Questions about these Terms: support@emon.example.com.',
    },
  ];

  return <PolicyScreen title="Terms of Service" updated={updated} sections={sections} />;
}
