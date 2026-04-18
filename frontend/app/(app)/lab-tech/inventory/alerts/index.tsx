import { useMemo, useState } from 'react';
import { StyleSheet, Text, View, Pressable, Modal } from 'react-native';
import { useRouter, type Href } from 'expo-router';

import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { FormCard } from '@/components/ui/FormCard';
import { FiltersBar } from '@/components/ui/FiltersBar';
import { SearchInput } from '@/components/ui/SearchInput';
import { SelectField } from '@/components/ui/SelectField';
import { DataTable } from '@/components/ui/DataTable';
import { StatCard } from '@/components/ui/StatCard';
import { InfoHint } from '@/components/ui/InfoHint';
import { theme } from '@/constants/theme';
import { useInventory } from '@/hooks/useInventory';

type AlertType = 'Low Stock' | 'Expiring Soon' | 'Expired';
type SortBy = 'Highest Risk' | 'Soonest Expiry' | 'Largest Shortage';

type AlertRow = {
  id: string;
  itemName: string;
  category: string;
  supplier: string;
  quantity: number;
  minStock: number;
  shortage: number;
  expiryDate: string;
  daysLeft: number;
  types: AlertType[];
  priority: number;
};

const TYPE_OPTIONS: Array<'All' | AlertType> = ['All', 'Low Stock', 'Expiring Soon', 'Expired'];
const SORT_OPTIONS: SortBy[] = ['Highest Risk', 'Soonest Expiry', 'Largest Shortage'];

function daysToExpiry(value: string) {
  const now = new Date();
  const expiry = new Date(value);
  const diff = expiry.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function formatDate(value: string) {
  const date = new Date(value);
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function OptionPickerModal({
  visible,
  title,
  options,
  selected,
  onClose,
  onSelect,
}: {
  visible: boolean;
  title: string;
  options: string[];
  selected: string;
  onClose: () => void;
  onSelect: (value: string) => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.modalBackdrop} onPress={onClose}>
        <Pressable style={styles.modalCard} onPress={() => null}>
          <Text style={styles.modalTitle}>{title}</Text>
          {options.map((option) => {
            const active = option === selected;
            return (
              <Pressable
                key={option}
                style={[styles.modalItem, active && styles.modalItemActive]}
                onPress={() => {
                  onSelect(option);
                  onClose();
                }}
              >
                <Text style={[styles.modalItemText, active && styles.modalItemTextActive]}>{option}</Text>
              </Pressable>
            );
          })}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export default function InventoryAlerts() {
  const router = useRouter();
  const { items } = useInventory();
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | AlertType>('All');
  const [sortBy, setSortBy] = useState<SortBy>('Highest Risk');
  const [showTypePicker, setShowTypePicker] = useState(false);
  const [showSortPicker, setShowSortPicker] = useState(false);

  const alerts = useMemo<AlertRow[]>(() => {
    return items
      .map((item) => {
        const daysLeft = daysToExpiry(item.expiryDate);
        const isExpired = daysLeft < 0;
        const isExpiringSoon = daysLeft >= 0 && daysLeft <= 30;
        const isLowStock = item.quantity <= item.minStock;
        const types: AlertType[] = [];
        if (isExpired) types.push('Expired');
        if (isLowStock) types.push('Low Stock');
        if (!isExpired && isExpiringSoon) types.push('Expiring Soon');
        if (types.length === 0) return null;

        let priority = 1;
        if (types.includes('Expired')) priority = 3;
        else if (types.includes('Low Stock') && types.includes('Expiring Soon')) priority = 2;
        else if (types.includes('Low Stock') || types.includes('Expiring Soon')) priority = 1;

        return {
          id: item.id,
          itemName: item.name,
          category: item.category,
          supplier: item.supplier,
          quantity: item.quantity,
          minStock: item.minStock,
          shortage: Math.max(0, item.minStock - item.quantity),
          expiryDate: item.expiryDate,
          daysLeft,
          types,
          priority,
        };
      })
      .filter(Boolean) as AlertRow[];
  }, [items]);

  const filteredAlerts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const next = alerts.filter((row) => {
      if (typeFilter !== 'All' && !row.types.includes(typeFilter)) return false;
      if (!q) return true;
      const haystack = `${row.itemName} ${row.category} ${row.supplier} ${row.types.join(' ')}`.toLowerCase();
      return haystack.includes(q);
    });

    return next.sort((a, b) => {
      if (sortBy === 'Largest Shortage') return b.shortage - a.shortage;
      if (sortBy === 'Soonest Expiry') return a.daysLeft - b.daysLeft;
      if (a.priority !== b.priority) return b.priority - a.priority;
      if (a.daysLeft !== b.daysLeft) return a.daysLeft - b.daysLeft;
      return b.shortage - a.shortage;
    });
  }, [alerts, query, typeFilter, sortBy]);

  const lowStockCount = alerts.filter((row) => row.types.includes('Low Stock')).length;
  const expiringCount = alerts.filter((row) => row.types.includes('Expiring Soon')).length;
  const expiredCount = alerts.filter((row) => row.types.includes('Expired')).length;

  return (
    <DashboardLayout title="Low Stock Alerts">
      <FormCard>
        <View style={styles.headerRow}>
          <View style={styles.titleWrap}>
            <Text style={styles.sectionTitle}>Alerts Center</Text>
            <InfoHint text="Monitor urgent stock risks and take action quickly." />
          </View>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backText}>Back</Text>
          </Pressable>
        </View>
      </FormCard>

      <View style={styles.stats}>
        <StatCard label="Total Alerts" value={alerts.length} />
        <StatCard label="Low Stock" value={lowStockCount} tone="accent" />
        <StatCard label="Expiring Soon" value={expiringCount} />
        <StatCard label="Expired" value={expiredCount} />
      </View>

      <FormCard>
        <FiltersBar>
          <SearchInput
            placeholder="Search by item, category, supplier"
            value={query}
            onChangeText={setQuery}
          />
          <SelectField label="Type" value={typeFilter} onPress={() => setShowTypePicker(true)} />
          <SelectField label="Sort" value={sortBy} onPress={() => setShowSortPicker(true)} />
        </FiltersBar>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryText}>{filteredAlerts.length} alert(s) shown</Text>
          <Pressable
            style={styles.clearButton}
            onPress={() => {
              setQuery('');
              setTypeFilter('All');
              setSortBy('Highest Risk');
            }}
          >
            <Text style={styles.clearText}>Clear Filters</Text>
          </Pressable>
        </View>
        <DataTable
          embedded
          title="Alerted Items"
          columns={['Item', 'Category', 'Qty / Min', 'Expiry', 'Alert Type', 'Action']}
          columnWidths={[190, 130, 100, 140, 210, 120]}
          rows={filteredAlerts.map((row) => ([
            row.itemName,
            row.category,
            `${row.quantity} / ${row.minStock}`,
            row.daysLeft < 0 ? `Expired (${formatDate(row.expiryDate)})` : `${formatDate(row.expiryDate)} (${row.daysLeft}d)`,
            <Text style={styles.alertTypeText}>{row.types.join(' • ')}</Text>,
            <Pressable style={styles.actionButton} onPress={() => router.push('/lab-tech/inventory/suppliers' as Href)}>
              <Text style={styles.actionText}>New Order</Text>
            </Pressable>,
          ]))}
          bodyMaxHeight={460}
        />
      </FormCard>

      {filteredAlerts.length === 0 ? (
        <FormCard>
          <Text style={styles.emptyTitle}>No alerts found</Text>
          <Text style={styles.emptyText}>Everything looks healthy with the current filters.</Text>
        </FormCard>
      ) : null}

      <OptionPickerModal
        visible={showTypePicker}
        title="Filter Alert Type"
        options={TYPE_OPTIONS}
        selected={typeFilter}
        onClose={() => setShowTypePicker(false)}
        onSelect={(value) => setTypeFilter(value as 'All' | AlertType)}
      />
      <OptionPickerModal
        visible={showSortPicker}
        title="Sort Alerts"
        options={SORT_OPTIONS}
        selected={sortBy}
        onClose={() => setShowSortPicker(false)}
        onSelect={(value) => setSortBy(value as SortBy)}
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
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
  },
  summaryRow: {
    marginTop: theme.spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryText: {
    fontFamily: theme.font.body,
    fontSize: 12,
    color: theme.colors.slate,
  },
  clearButton: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 6,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
  },
  clearText: {
    fontFamily: theme.font.body,
    fontSize: 12,
    color: theme.colors.ink,
  },
  alertTypeText: {
    fontFamily: theme.font.body,
    fontSize: 12,
    color: '#B45309',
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
  emptyTitle: {
    fontFamily: theme.font.heading,
    fontSize: 15,
    color: theme.colors.ink,
  },
  emptyText: {
    marginTop: theme.spacing.xs,
    fontFamily: theme.font.body,
    fontSize: 13,
    color: theme.colors.slate,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  modalCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    gap: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    width: '100%',
    maxWidth: 420,
    maxHeight: '85%',
  },
  modalTitle: {
    fontFamily: theme.font.heading,
    fontSize: 16,
    color: theme.colors.ink,
  },
  modalItem: {
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  modalItemActive: {
    backgroundColor: theme.colors.accentSoft,
    borderRadius: theme.radius.sm,
    paddingHorizontal: theme.spacing.sm,
  },
  modalItemText: {
    fontFamily: theme.font.body,
    fontSize: 14,
    color: theme.colors.ink,
  },
  modalItemTextActive: {
    fontFamily: theme.font.heading,
    color: theme.colors.ink,
  },
});
