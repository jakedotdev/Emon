import React from 'react';
import PolicyScreen, { PolicySectionData } from '../../../components/policy/PolicyScreen';

export default function PrivacyPolicyScreen() {
  const updated = 'August 29, 2025';
  const sections: PolicySectionData[] = [
    {
      heading: 'Overview',
      content:
        'EMON Admin respects your privacy. This policy explains what information we collect, why we collect it, and how we handle it.',
    },
    {
      heading: 'Information we collect',
      content:
        'We collect account and profile information (e.g., name, email), app usage logs, and device data necessary to operate and improve EMON.',
    },
    {
      heading: 'How we use information',
      content:
        'We use data to provide and secure our services, personalize your experience, troubleshoot issues, and comply with legal obligations.',
    },
    {
      heading: 'Sharing and disclosure',
      content:
        'We do not sell personal information. We may share data with service providers under strict agreements, or when required by law.',
    },
    {
      heading: 'Data retention',
      content:
        'We retain information for as long as necessary to provide the service and as permitted by law. You can request deletion of your data.',
    },
    {
      heading: 'Your choices',
      content:
        'You can update profile details in Settings. You may request data export or deletion by contacting Support.',
    },
    {
      heading: 'Contact',
      content: 'For privacy questions, contact support@emon.example.com.',
    },
  ];

  return <PolicyScreen title="Privacy Policy" updated={updated} sections={sections} />;
}
