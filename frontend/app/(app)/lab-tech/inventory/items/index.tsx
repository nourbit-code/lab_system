import { StyleSheet, Text, View, Pressable } from 'react-native';
import { useRouter, type Href } from 'expo-router';

import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { DataTable } from '@/components/ui/DataTable';
import { FormCard } from '@/components/ui/FormCard';
import { FiltersBar } from '@/components/ui/FiltersBar';
import { SearchInput } from '@/components/ui/SearchInput';
import { SelectField } from '@/components/ui/SelectField';
import { theme } from '@/constants/theme';
import { useInventory } from '@/hooks/useInventory';

function getStatus(quantity: number, minStock: number, expiry: string) {
  const now = new Date();
  const exp = new Date(expiry);
  if (exp < now) return 'Expired';
  if (quantity <= minStock) return 'Low';
  const days = (exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
  if (days <= 30) return 'Expiring';
  return 'OK';
}

export default function InventoryItems() {
  const router = useRouter();
  const { items } = useInventory();

  return (
    <DashboardLayout title="Inventory Items">
      <FormCard>
        <View style={styles.headerRow}>
          <Text style={styles.sectionTitle}>Items List</Text>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backText}>Back</Text>
          </Pressable>
        </View>
        <FiltersBar>
          <SearchInput placeholder="Search by name, category, supplier" />
          <SelectField label="Category" placeholder="All" />
          <SelectField label="Status" placeholder="All" />
        </FiltersBar>
      </FormCard>

      <DataTable
        columns={['Item ID', 'Item Name', 'Category', 'Qty', 'Unit', 'Expiry', 'Supplier', 'Status', 'Actions']}
        columnWidths={[80, 160, 140, 70, 70, 110, 120, 90, 200]}
        rows={items.map((item) => ([
          item.id,
          item.name,
          item.category,
          String(item.quantity),
          item.unit,
          item.expiryDate,
          item.supplier,
          getStatus(item.quantity, item.minStock, item.expiryDate),
          (
            <View style={styles.actionRow}>
              <Pressable style={styles.actionButton} onPress={() => router.push('/lab-tech/inventory/items' as Href)}>
                <Text style={styles.actionText}>View</Text>
              </Pressable>
              <Pressable style={styles.actionButton} onPress={() => router.push('/lab-tech/inventory/add' as Href)}>
                <Text style={styles.actionText}>Edit</Text>
              </Pressable>
              <Pressable style={styles.actionButton} onPress={() => router.push('/lab-tech/inventory/add' as Href)}>
                <Text style={styles.actionText}>Add Stock</Text>
              </Pressable>
            </View>
          ),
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
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.xs,
  },
  actionButton: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 6,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
  },
  actionText: {
    fontFamily: theme.font.body,
    fontSize: 12,
    color: theme.colors.ink,
  },
});
