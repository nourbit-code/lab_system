import { View, StyleSheet, Text } from 'react-native';

import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { DataTable } from '@/components/ui/DataTable';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { FormCard } from '@/components/ui/FormCard';
import { theme } from '@/constants/theme';

export default function ReceptionistReports() {
  return (
    <DashboardLayout title="Reports">
      <FormCard>
        <Text style={styles.sectionTitle}>Ready to Print</Text>
      </FormCard>

      <DataTable
        columns={['Order', 'Patient', 'Test', 'Status', 'Action']}
        rows={[
          ['1040', 'Nour', 'CBC', 'Completed', <PrimaryButton label="Print" />],
          ['1041', 'Samir', 'Glucose', 'Completed', <PrimaryButton label="Print" />],
        ]}
      />
    </DashboardLayout>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    fontFamily: theme.font.heading,
    fontSize: 16,
    color: theme.colors.ink,
  },
});
