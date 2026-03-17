import { StyleSheet, Text, Pressable, View } from 'react-native';

import { useRouter } from 'expo-router';

import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { DataTable } from '@/components/ui/DataTable';
import { FormCard } from '@/components/ui/FormCard';
import { theme } from '@/constants/theme';

export default function InventorySuppliers() {
  const router = useRouter();
  return (
    <DashboardLayout title="Suppliers">
      <FormCard>
        <View style={styles.headerRow}>
          <Text style={styles.sectionTitle}>Suppliers</Text>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backText}>Back</Text>
          </Pressable>
        </View>
      </FormCard>
      <DataTable
        columns={['Supplier', 'Phone', 'Email']}
        columnWidths={[200, 140, 200]}
        rows={[
          ['BioLab Egypt', '010xxxxxxx', 'support@biolab.com'],
          ['MedChem Supplies', '011xxxxxxx', 'orders@medchem.com'],
        ]}
      />
    </DashboardLayout>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: theme.colors.surface,
  },
  backText: {
    fontFamily: theme.font.body,
    fontSize: 14,
    color: theme.colors.ink,
  },
  sectionTitle: {
    fontFamily: theme.font.heading,
    fontSize: 16,
    color: theme.colors.ink,
  },
});
