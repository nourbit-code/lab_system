import { View, StyleSheet, Text } from 'react-native';

import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { StatCard } from '@/components/ui/StatCard';
import { DataTable } from '@/components/ui/DataTable';
import { FormCard } from '@/components/ui/FormCard';
import { theme } from '@/constants/theme';

export default function LabReports() {
  return (
    <DashboardLayout title="Technician Reports">
      <View style={styles.stats}>
        <StatCard label="Tests Completed" value={82} />
        <StatCard label="Avg Processing" value="22 min" tone="accent" />
        <StatCard label="Retests" value={3} />
      </View>

      <FormCard>
        <Text style={styles.sectionTitle}>Quality Metrics</Text>
      </FormCard>

      <DataTable
        columns={['Metric', 'Value']}
        rows={[
          ['Critical Results', '4'],
          ['Errors Logged', '1'],
          ['Samples Delayed', '2'],
        ]}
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
  sectionTitle: {
    fontFamily: theme.font.heading,
    fontSize: 16,
    color: theme.colors.ink,
  },
});
