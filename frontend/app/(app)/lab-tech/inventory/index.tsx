import { StyleSheet, Text, View, Pressable, Platform, Alert } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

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

function daysToExpiry(date: string) {
  const expiry = new Date(date);
  const now = new Date();
  const diff = expiry.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function formatDate(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function parseDate(value: string) {
  if (!value.trim()) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

type StockFilter = 'All' | 'Low Stock' | 'Expiring Soon' | 'Expired';

export default function InventoryDashboard() {
  const router = useRouter();
  const { items, transactions, addItem } = useInventory();
  const [query, setQuery] = useState('');
  const [stockFilter, setStockFilter] = useState<StockFilter>('All');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [unit, setUnit] = useState('');
  const [quantity, setQuantity] = useState('');
  const [minStock, setMinStock] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [supplier, setSupplier] = useState('');
  const numberOnly = (value: string) => value.replace(/[^0-9]/g, '');

  const lowStock = items.filter((item) => item.quantity <= item.minStock);
  const expiringSoon = items.filter((item) => !isExpired(item.expiryDate) && isExpiringSoon(item.expiryDate));
  const usedToday = transactions.filter((tx) => {
    if (tx.type !== 'Used') return false;
    const d = new Date(tx.date).toDateString();
    return d === new Date().toDateString();
  });

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = items.filter((item) => {
      const low = item.quantity <= item.minStock;
      const expSoon = !isExpired(item.expiryDate) && isExpiringSoon(item.expiryDate);
      const expired = isExpired(item.expiryDate);
      if (stockFilter === 'Low Stock' && !low) return false;
      if (stockFilter === 'Expiring Soon' && !expSoon) return false;
      if (stockFilter === 'Expired' && !expired) return false;
      if (!q) return true;
      const haystack = `${item.id} ${item.name} ${item.category} ${item.supplier}`.toLowerCase();
      return haystack.includes(q);
    });

    return filtered.sort((a, b) => {
      const aExpired = isExpired(a.expiryDate);
      const bExpired = isExpired(b.expiryDate);
      if (aExpired !== bExpired) return aExpired ? -1 : 1;
      const aLow = a.quantity <= a.minStock;
      const bLow = b.quantity <= b.minStock;
      if (aLow !== bLow) return aLow ? -1 : 1;
      const aDays = daysToExpiry(a.expiryDate);
      const bDays = daysToExpiry(b.expiryDate);
      return aDays - bDays;
    });
  }, [items, query, stockFilter]);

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
            { label: 'Settings', path: '/lab-tech/inventory/settings' },
          ].map((item) => (
            <Pressable key={item.label} style={styles.actionButton} onPress={() => router.push(item.path as Href)}>
              <Text style={styles.actionText}>{item.label}</Text>
            </Pressable>
          ))}
        </View>
      </FormCard>

      <FormCard>
        <Text style={styles.sectionTitle}>Inventory Explorer</Text>
        <View style={styles.searchRow}>
          <TextInputField label="Search" value={query} onChangeText={setQuery} placeholder="INV01 / EDTA / BioLab" />
        </View>
        <View style={styles.filterChips}>
          {(['All', 'Low Stock', 'Expiring Soon', 'Expired'] as StockFilter[]).map((option) => (
            <Pressable
              key={option}
              onPress={() => setStockFilter(option)}
              style={[styles.filterChip, stockFilter === option && styles.filterChipActive]}
            >
              <Text style={[styles.filterChipText, stockFilter === option && styles.filterChipTextActive]}>{option}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.tableWrap}>
          <DataTable
            title={`Inventory Items (${filteredItems.length})`}
            columns={['Item ID', 'Item Name', 'Category', 'Qty', 'Min', 'Unit', 'Expiry', 'Status', 'Supplier']}
            columnWidths={[80, 170, 130, 70, 70, 70, 110, 130, 140]}
            rows={filteredItems.map((item) => [
              item.id,
              item.name,
              item.category,
              String(item.quantity),
              String(item.minStock),
              item.unit,
              item.expiryDate,
              isExpired(item.expiryDate)
                ? 'Expired'
                : item.quantity <= item.minStock
                  ? 'Low Stock'
                  : isExpiringSoon(item.expiryDate)
                    ? 'Expiring Soon'
                    : 'Healthy',
              item.supplier,
            ])}
          />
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

      <View style={styles.formWrap}>
        <FormCard>
          <Text style={styles.sectionTitle}>Add Inventory Item</Text>
          <View style={styles.formGrid}>
            <TextInputField label="Item Name *" value={name} onChangeText={setName} />
            <TextInputField label="Category *" value={category} onChangeText={setCategory} />
            <TextInputField label="Unit Type *" value={unit} onChangeText={setUnit} />
            <TextInputField
              label="Quantity *"
              value={quantity}
              keyboardType="number-pad"
              onChangeText={(value) => setQuantity(numberOnly(value))}
            />
            <TextInputField
              label="Minimum Stock *"
              value={minStock}
              keyboardType="number-pad"
              onChangeText={(value) => setMinStock(numberOnly(value))}
            />
            {Platform.OS === 'web' ? (
              <View style={styles.datePickerWrap}>
                <Text style={styles.dateLabel}>Expiry Date *</Text>
                <DatePicker
                  selected={parseDate(expiryDate)}
                  onChange={(date: Date | null) => setExpiryDate(date ? formatDate(date) : '')}
                  dateFormat="yyyy-MM-dd"
                  className="clinic-date-input"
                  popperPlacement="bottom-start"
                  portalId="react-datepicker-portal"
                />
              </View>
            ) : (
              <TextInputField label="Expiry Date *" value={expiryDate} onChangeText={setExpiryDate} />
            )}
            <TextInputField label="Supplier *" value={supplier} onChangeText={setSupplier} />
          </View>
          {formError ? <Text style={styles.errorText}>{formError}</Text> : null}
          {formSuccess ? <Text style={styles.successText}>{formSuccess}</Text> : null}
          <View style={styles.formActions}>
            <PrimaryButton
              label="Save Item"
              onPress={() => {
                if (!name.trim()) {
                  setFormError('Item Name is required.');
                  return;
                }
                if (!category.trim()) {
                  setFormError('Category is required.');
                  return;
                }
                if (!unit.trim()) {
                  setFormError('Unit Type is required.');
                  return;
                }
                if (!quantity.trim()) {
                  setFormError('Quantity is required.');
                  return;
                }
                if (!minStock.trim()) {
                  setFormError('Minimum Stock is required.');
                  return;
                }
                if (!expiryDate.trim()) {
                  setFormError('Expiry Date is required.');
                  return;
                }
                if (!supplier.trim()) {
                  setFormError('Supplier is required.');
                  return;
                }
                const quantityNumber = Number(quantity);
                const minStockNumber = Number(minStock);
                if (!Number.isFinite(quantityNumber) || quantityNumber < 0) {
                  setFormError('Quantity must be a valid number (0 or greater).');
                  return;
                }
                if (!Number.isFinite(minStockNumber) || minStockNumber < 0) {
                  setFormError('Minimum Stock must be a valid number (0 or greater).');
                  return;
                }
                if (!parseDate(expiryDate)) {
                  setFormError('Please choose a valid Expiry Date.');
                  return;
                }
                setFormError('');
                setFormSuccess('');
                addItem({
                  name: name.trim(),
                  category: category.trim(),
                  quantity: quantityNumber,
                  unit: unit.trim(),
                  minStock: minStockNumber,
                  expiryDate: expiryDate.trim(),
                  supplier: supplier.trim(),
                });
                setName('');
                setCategory('');
                setUnit('');
                setQuantity('');
                setMinStock('');
                setExpiryDate('');
                setSupplier('');
                setFormSuccess('Item saved successfully.');
                Alert.alert('Saved', 'Inventory item saved successfully.');
              }}
            />
          </View>
        </FormCard>
      </View>

      <FormCard>
        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        <DataTable
          columns={['Date', 'Item', 'Type', 'Qty', 'By']}
          columnWidths={[140, 180, 110, 80, 130]}
          rows={transactions.slice(0, 6).map((tx) => [
            new Date(tx.date).toLocaleString(),
            tx.itemName,
            tx.type,
            String(tx.quantity),
            tx.performedBy,
          ])}
        />
      </FormCard>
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
  searchRow: {
    marginTop: theme.spacing.md,
  },
  filterChips: {
    marginTop: theme.spacing.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  filterChip: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
  },
  filterChipActive: {
    backgroundColor: theme.colors.accentSoft,
    borderColor: '#99F6E4',
  },
  filterChipText: {
    fontFamily: theme.font.body,
    fontSize: 12,
    color: theme.colors.slate,
  },
  filterChipTextActive: {
    color: theme.colors.ink,
  },
  tableWrap: {
    marginTop: theme.spacing.md,
  },
  errorText: {
    marginTop: theme.spacing.sm,
    fontFamily: theme.font.body,
    fontSize: 12,
    color: '#B91C1C',
  },
  successText: {
    marginTop: theme.spacing.sm,
    fontFamily: theme.font.body,
    fontSize: 12,
    color: '#166534',
  },
  datePickerWrap: {
    gap: theme.spacing.xs,
  },
  dateLabel: {
    fontFamily: theme.font.body,
    color: theme.colors.slate,
    fontSize: 12,
    letterSpacing: 0.4,
  },
});
