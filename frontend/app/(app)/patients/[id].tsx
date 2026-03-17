import { View, StyleSheet } from 'react-native';

import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { InfoCard } from '@/components/ui/InfoCard';
import { LabHistoryTable } from '@/components/ui/LabHistoryTable';
import { ProfileHeader } from '@/components/ui/ProfileHeader';
import { ResultsViewer } from '@/components/ui/ResultsViewer';
import { ScanHistoryTable } from '@/components/ui/ScanHistoryTable';
import { TabbedView } from '@/components/ui/TabbedView';
import { theme } from '@/constants/theme';

export default function PatientProfile() {
  return (
    <DashboardLayout title="Patient Profile" subtitle="Clinical overview">
      <ProfileHeader />
      <View style={styles.cards}>
        <InfoCard title="Primary Physician" value="Dr. Ahmed" />
        <InfoCard title="Last Test" value="CBC" />
        <InfoCard title="Insurance" value="Premier" />
      </View>
      <TabbedView tabs={['Lab', 'Scans', 'Results']} />
      <LabHistoryTable />
      <ScanHistoryTable />
      <ResultsViewer />
    </DashboardLayout>
  );
}

const styles = StyleSheet.create({
  cards: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
  },
});
