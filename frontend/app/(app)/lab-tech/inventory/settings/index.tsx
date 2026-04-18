import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';

import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { FormCard } from '@/components/ui/FormCard';
import { InfoHint } from '@/components/ui/InfoHint';
import { TextInputField } from '@/components/ui/TextInputField';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { theme } from '@/constants/theme';
import { useInventory, type InventoryDropdownField } from '@/hooks/useInventory';

type OptionSectionProps = {
  title: string;
  addLabel: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  onAdd: () => void;
  onRemove: (option: string) => void;
};

function OptionSection({ title, addLabel, options, value, onChange, onAdd, onRemove }: OptionSectionProps) {
  return (
    <View style={styles.sectionBlock}>
      <Text style={styles.blockTitle}>{title}</Text>
      <View style={styles.addRow}>
        <View style={styles.inputWrap}>
          <TextInputField label={addLabel} value={value} onChangeText={onChange} />
        </View>
        <PrimaryButton label="Add" onPress={onAdd} />
      </View>
      <View style={styles.optionList}>
        {options.map((option) => (
          <View key={option} style={styles.optionRow}>
            <Text style={styles.optionText}>{option}</Text>
            <Pressable style={styles.removeButton} onPress={() => onRemove(option)}>
              <Text style={styles.removeText}>Remove</Text>
            </Pressable>
          </View>
        ))}
        {!options.length ? <Text style={styles.emptyText}>No options added yet.</Text> : null}
      </View>
    </View>
  );
}

export default function InventorySettingsPage() {
  const router = useRouter();
  const { dropdownSettings, addDropdownOption, removeDropdownOption } = useInventory();
  const [categoryInput, setCategoryInput] = useState('');
  const [unitInput, setUnitInput] = useState('');
  const [supplierInput, setSupplierInput] = useState('');

  const addOption = (field: InventoryDropdownField, value: string, clear: () => void) => {
    if (!value.trim()) return;
    addDropdownOption(field, value);
    clear();
  };

  return (
    <DashboardLayout title="Inventory Settings">
      <FormCard>
        <View style={styles.headerRow}>
          <View style={styles.titleWrap}>
            <Text style={styles.sectionTitle}>Dropdown Options</Text>
            <InfoHint text="Manage options for Category, Unit Type, and Supplier." />
          </View>
          <Pressable style={styles.backButton} onPress={() => router.push('/lab-tech/settings' as Href)}>
            <Text style={styles.backText}>Back to Settings</Text>
          </Pressable>
        </View>

        <OptionSection
          title="Categories"
          addLabel="New Category"
          options={dropdownSettings.categories}
          value={categoryInput}
          onChange={setCategoryInput}
          onAdd={() => addOption('categories', categoryInput, () => setCategoryInput(''))}
          onRemove={(option) => removeDropdownOption('categories', option)}
        />

        <OptionSection
          title="Units"
          addLabel="New Unit"
          options={dropdownSettings.units}
          value={unitInput}
          onChange={setUnitInput}
          onAdd={() => addOption('units', unitInput, () => setUnitInput(''))}
          onRemove={(option) => removeDropdownOption('units', option)}
        />

        <OptionSection
          title="Suppliers"
          addLabel="New Supplier"
          options={dropdownSettings.suppliers}
          value={supplierInput}
          onChange={setSupplierInput}
          onAdd={() => addOption('suppliers', supplierInput, () => setSupplierInput(''))}
          onRemove={(option) => removeDropdownOption('suppliers', option)}
        />
      </FormCard>
    </DashboardLayout>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
  },
  sectionTitle: {
    fontFamily: theme.font.heading,
    fontSize: 16,
    color: theme.colors.ink,
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  backButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: theme.colors.surface,
  },
  backText: {
    fontFamily: theme.font.body,
    fontSize: 13,
    color: theme.colors.ink,
  },
  sectionBlock: {
    marginTop: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  blockTitle: {
    fontFamily: theme.font.heading,
    fontSize: 15,
    color: theme.colors.ink,
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: theme.spacing.sm,
  },
  inputWrap: {
    flex: 1,
  },
  optionList: {
    gap: theme.spacing.xs,
  },
  optionRow: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  optionText: {
    fontFamily: theme.font.body,
    fontSize: 14,
    color: theme.colors.ink,
  },
  removeButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: theme.radius.sm,
    backgroundColor: '#FEE2E2',
  },
  removeText: {
    fontFamily: theme.font.body,
    fontSize: 12,
    color: '#991B1B',
  },
  emptyText: {
    fontFamily: theme.font.body,
    fontSize: 13,
    color: theme.colors.slate,
  },
});
