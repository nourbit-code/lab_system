import { StyleSheet, Text, View, Pressable } from 'react-native';

import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { FormCard } from '@/components/ui/FormCard';
import { TextInputField } from '@/components/ui/TextInputField';
import { SelectField } from '@/components/ui/SelectField';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { theme } from '@/constants/theme';
import { useInventory } from '@/hooks/useInventory';
import { useRouter, type Href } from 'expo-router';
import { useState } from 'react';

export default function InventoryAddItem() {
  const router = useRouter();
  const { addItem } = useInventory();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [unit, setUnit] = useState('');
  const [quantity, setQuantity] = useState('');
  const [minStock, setMinStock] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [supplier, setSupplier] = useState('');

  const handleSave = () => {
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
    router.push('/lab-tech/inventory/items' as Href);
  };

  return (
    <DashboardLayout title="Add Inventory Item">
      <FormCard>
        <View style={styles.headerRow}>
          <Text style={styles.sectionTitle}>Item Details</Text>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backText}>Back</Text>
          </Pressable>
        </View>
        <View style={styles.grid}>
          <TextInputField label="Item Name" value={name} onChangeText={setName} />
          <TextInputField label="Category" value={category} onChangeText={setCategory} />
          <TextInputField label="Description" value={description} onChangeText={setDescription} />
          <TextInputField label="Unit Type" value={unit} onChangeText={setUnit} />
          <TextInputField label="Quantity" value={quantity} onChangeText={setQuantity} />
          <TextInputField label="Minimum Stock" value={minStock} onChangeText={setMinStock} />
          <TextInputField label="Expiry Date" value={expiryDate} onChangeText={setExpiryDate} />
          <TextInputField label="Supplier" value={supplier} onChangeText={setSupplier} />
        </View>
        <View style={styles.actions}>
          <PrimaryButton label="Save Item" onPress={handleSave} />
        </View>
      </FormCard>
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
  grid: {
    marginTop: theme.spacing.md,
    gap: theme.spacing.md,
  },
  actions: {
    marginTop: theme.spacing.md,
    alignItems: 'flex-start',
  },
});
