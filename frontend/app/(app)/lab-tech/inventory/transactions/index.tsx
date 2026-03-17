import { StyleSheet, Text, Pressable, View } from 'react-native';

import { useRouter } from 'expo-router';

import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { DataTable } from '@/components/ui/DataTable';
import { FormCard } from '@/components/ui/FormCard';
import { theme } from '@/constants/theme';
import { useInventory } from '@/hooks/useInventory';

function formatDate(value: string) {
  const date = new Date(value);
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}

export default function InventoryTransactions() {
  const router = useRouter();
  const { transactions } = useInventory();

  return (
    <DashboardLayout title="Stock Transactions">
      <FormCard>
        <View style={styles.headerRow}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backText}>Back</Text>
          </Pressable>
        </View>
      </FormCard>
      <DataTable
        columns={['Date', 'Item', 'Type', 'Quantity']}
        columnWidths={[110, 180, 120, 100]}
        rows={transactions.map((tx) => ([
          formatDate(tx.date),
          tx.itemName,
          tx.type,
          String(tx.quantity),
        ]))}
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
