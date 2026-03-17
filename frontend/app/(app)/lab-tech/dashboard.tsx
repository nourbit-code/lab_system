import { View, StyleSheet, Text } from 'react-native';
import { useRouter, type Href } from 'expo-router';

import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { StatCard } from '@/components/ui/StatCard';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { FormCard } from '@/components/ui/FormCard';
import { theme } from '@/constants/theme';

export default function LabTechDashboard() {
  const router = useRouter();

  return (
    <DashboardLayout title="Lab Technician">
      <View style={styles.stats}>
        <StatCard label="Pending Tests" value={34} />
        <StatCard label="In Progress" value={12} tone="accent" />
        <StatCard label="Completed Today" value={85} />
        <StatCard label="Samples Waiting" value={9} />
      </View>

      <FormCard>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actions}>
          <PrimaryButton label="Go to Test Queue" onPress={() => router.push('/lab-tech/test-queue' as Href)} />
          <PrimaryButton label="Open Results Dashboard" onPress={() => router.push('/lab-tech/results-dashboard' as Href)} />
        </View>
      </FormCard>

      <FormCard>
        <Text style={styles.sectionTitle}>Latest Orders</Text>
      </FormCard>
      <DataTable
        columns={['Order', 'Patient', 'Test', 'Status']}
        rows={[
          ['1042', 'Ahmed', 'CBC', <StatusBadge status="pending" />],
          ['1043', 'Sara', 'Glucose', <StatusBadge status="in-progress" />],
          ['1044', 'Mona', 'Lipid Panel', <StatusBadge status="pending" />],
        ]}
      />

      <FormCard>
        <Text style={styles.sectionTitle}>Critical Alerts</Text>
      </FormCard>
      <DataTable
        columns={['Patient', 'Test', 'Value', 'Action']}
        rows={[[
          'Ahmed',
          'Potassium',
          '6.8 mmol/L',
          <StatusBadge status="ready" />,
        ]]}
      />
    </DashboardLayout>
  );
}

const styles = StyleSheet.create({
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.md,
  },
  sectionTitle: {
    fontFamily: theme.font.heading,
    fontSize: 16,
    color: theme.colors.ink,
  },
});
