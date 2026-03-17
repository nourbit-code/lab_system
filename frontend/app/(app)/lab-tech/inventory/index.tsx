import { StyleSheet, Text, View, Pressable } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { useState } from 'react';

import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { StatCard } from '@/components/ui/StatCard';
import { FormCard } from '@/components/ui/FormCard';
import { DataTable } from '@/components/ui/DataTable';
import { TextInputField } from '@/components/ui/TextInputField';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { theme } from '@/constants/theme';
import { useInventory } from '@/hooks/useInventory';

function isExpiringSoon(date: string) {
  const expiry = new Date(date);
  const now = new Date();
  const diff = expiry.getTime() - now.getTime();
  const days = diff / (1000 * 60 * 60 * 24);
  return days <= 30 && days >= 0;
}

function isExpired(date: string) {
  return new Date(date) < new Date();
}

export default function InventoryDashboard() {
  const router = useRouter();
  const { items, transactions, addItem } = useInventory();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [unit, setUnit] = useState('');
  const [quantity, setQuantity] = useState('');
  const [minStock, setMinStock] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [supplier, setSupplier] = useState('');

  const lowStock = items.filter((item) => item.quantity <= item.minStock);
  const expiringSoon = items.filter((item) => !isExpired(item.expiryDate) && isExpiringSoon(item.expiryDate));
  const usedToday = transactions.filter((tx) => {
    if (tx.type !== 'Used') return false;
    const d = new Date(tx.date).toDateString();
    return d === new Date().toDateString();
  });

  return (
    <DashboardLayout title="Inventory">
      <View style={styles.stats}>
        <StatCard label="Total Items" value={items.length} />
        <StatCard label="Low Stock" value={lowStock.length} tone="accent" />
        <StatCard label="Expiring Soon" value={expiringSoon.length} />
        <StatCard label="Used Today" value={usedToday.length} />
      </View>

      <FormCard>
        <Text style={styles.sectionTitle}>Quick Access</Text>
        <View style={styles.actionRow}>
          {[
            { label: 'Items List', path: '/lab-tech/inventory/items' },
            { label: 'Add Item', path: '/lab-tech/inventory/add' },
            { label: 'Transactions', path: '/lab-tech/inventory/transactions' },
            { label: 'Low Stock Alerts', path: '/lab-tech/inventory/alerts' },
            { label: 'Suppliers', path: '/lab-tech/inventory/suppliers' },
            { label: 'Reports', path: '/lab-tech/inventory/reports' },
          ].map((item) => (
            <Pressable key={item.label} style={styles.actionButton} onPress={() => router.push(item.path as Href)}>
              <Text style={styles.actionText}>{item.label}</Text>
            </Pressable>
          ))}
        </View>
      </FormCard>


      <FormCard>
        <Text style={styles.sectionTitle}>Stock Alerts</Text>
        <View style={styles.alertList}>
          {lowStock.slice(0, 3).map((item) => (
            <Text key={item.id} style={styles.alertText}>{`${item.name} - Low Stock`}</Text>
          ))}
          {expiringSoon.slice(0, 3).map((item) => (
            <Text key={item.id} style={styles.alertText}>{`${item.name} - Expiring soon`}</Text>
          ))}
          {lowStock.length === 0 && expiringSoon.length === 0 ? (
            <Text style={styles.alertText}>All stock levels look healthy.</Text>
          ) : null}
        </View>
      </FormCard>

      <DataTable
        title="Inventory Items"
        columns={['Item ID', 'Item Name', 'Category', 'Qty', 'Unit', 'Expiry']}
        columnWidths={[80, 170, 140, 70, 70, 110]}
        rows={items.map((item) => [
          item.id,
          item.name,
          item.category,
          String(item.quantity),
          item.unit,
          item.expiryDate,
        ])}
      />

      <View style={styles.formWrap}>
        <FormCard>
          <Text style={styles.sectionTitle}>Add Inventory Item</Text>
          <View style={styles.formGrid}>
            <TextInputField label="Item Name" value={name} onChangeText={setName} />
            <TextInputField label="Category" value={category} onChangeText={setCategory} />
            <TextInputField label="Unit" value={unit} onChangeText={setUnit} />
            <TextInputField label="Quantity" value={quantity} onChangeText={setQuantity} />
            <TextInputField label="Minimum Stock" value={minStock} onChangeText={setMinStock} />
            <TextInputField label="Expiry Date" value={expiryDate} onChangeText={setExpiryDate} />
            <TextInputField label="Supplier" value={supplier} onChangeText={setSupplier} />
          </View>
          <View style={styles.formActions}>
            <PrimaryButton
              label="Save Item"
              onPress={() => {
                if (!name.trim()) return;
                addItem({
                  name: name.trim(),
                  category: category.trim() || 'General',
                  quantity: Number(quantity) || 0,
                  unit: unit.trim() || 'pcs',
                  minStock: Number(minStock) || 0,
                  expiryDate: expiryDate.trim() || '2026-12-31',
                  supplier: supplier.trim() || 'Unknown',
                });
                setName('');
                setCategory('');
                setUnit('');
                setQuantity('');
                setMinStock('');
                setExpiryDate('');
                setSupplier('');
              }}
            />
          </View>
        </FormCard>
      </View>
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
  alertList: {
    marginTop: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  alertText: {
    fontFamily: theme.font.body,
    fontSize: 13,
    color: '#B45309',
  },
  formGrid: {
    marginTop: theme.spacing.md,
    gap: theme.spacing.md,
  },
  formActions: {
    marginTop: theme.spacing.md,
    alignItems: 'flex-start',
  },
  formWrap: {
    alignSelf: 'flex-start',
    width: '100%',
    maxWidth: 520,
  },
  actionRow: {
    marginTop: theme.spacing.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  actionButton: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 10,
    borderRadius: theme.radius.md,
    backgroundColor: '#16A34A',
  },
  actionText: {
    fontFamily: theme.font.body,
    fontSize: 12,
    color: '#F8FAFC',
  },
});
