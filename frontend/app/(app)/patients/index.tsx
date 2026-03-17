import { useMemo, useState } from 'react';
import { View, StyleSheet, Text, Pressable, Modal } from 'react-native';
import { useRouter } from 'expo-router';

import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { DataTable } from '@/components/ui/DataTable';
import { FiltersBar } from '@/components/ui/FiltersBar';
import { Pagination } from '@/components/ui/Pagination';
import { SearchInput } from '@/components/ui/SearchInput';
import { SelectField } from '@/components/ui/SelectField';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Drawer } from '@/components/ui/Drawer';
import { InfoCard } from '@/components/ui/InfoCard';
import { TextInputField } from '@/components/ui/TextInputField';
import { FormCard } from '@/components/ui/FormCard';
import { theme } from '@/constants/theme';
import { usePatients, Patient } from '@/hooks/usePatients';

const statusOptions = ['All', 'Active', 'Pending', 'Inactive'] as const;
const genderOptions = ['All', 'Male', 'Female', 'Other'] as const;
const testOptions = ['All', 'CBC', 'Glucose', 'Vitamin D', 'Lipid Profile'] as const;
const intervalOptions = ['All', 'Last 7 days', 'Last 30 days', 'Last 90 days'] as const;

const today = new Date('2026-03-11');

type SortKey = 'name' | 'lastVisitDate' | 'age';

type SortDir = 'asc' | 'desc';

export default function PatientsList() {
  const router = useRouter();
  const { patients } = usePatients();
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [statusFilter, setStatusFilter] = useState<typeof statusOptions[number]>('All');
  const [genderFilter, setGenderFilter] = useState<typeof genderOptions[number]>('All');
  const [testFilter, setTestFilter] = useState<typeof testOptions[number]>('All');
  const [intervalFilter, setIntervalFilter] = useState<typeof intervalOptions[number]>('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [selected, setSelected] = useState<Patient | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const resetFilters = () => {
    setStatusFilter('All');
    setGenderFilter('All');
    setTestFilter('All');
    setIntervalFilter('All');
    setFromDate('');
    setToDate('');
  };

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return patients.filter((p) => {
      if (query) {
        const haystack = `${p.name} ${p.id} ${p.phone}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      if (statusFilter !== 'All' && p.status !== statusFilter) return false;
      if (genderFilter !== 'All' && p.gender !== genderFilter) return false;
      if (testFilter !== 'All' && p.lastTest !== testFilter) return false;

      if (intervalFilter !== 'All') {
        const lastVisit = new Date(p.lastVisitDate);
        const days = intervalFilter === 'Last 7 days' ? 7 : intervalFilter === 'Last 30 days' ? 30 : 90;
        const cutoff = new Date(today);
        cutoff.setDate(cutoff.getDate() - days);
        if (lastVisit < cutoff) return false;
      }

      if (fromDate && toDate) {
        const lastVisit = new Date(p.lastVisitDate);
        const from = new Date(fromDate);
        const to = new Date(toDate);
        if (lastVisit < from || lastVisit > to) return false;
      }

      return true;
    });
  }, [patients, search, statusFilter, genderFilter, testFilter, intervalFilter, fromDate, toDate]);

  const sorted = useMemo(() => {
    return [...filtered].sort((a, b) => {
      const valueA = a[sortKey];
      const valueB = b[sortKey];
      if (valueA < valueB) return sortDir === 'asc' ? -1 : 1;
      if (valueA > valueB) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filtered, sortKey, sortDir]);

  return (
    <DashboardLayout title="Patient Directory">
      <FormCard>
        <Text style={styles.sectionTitle}>Search Patients</Text>
        <FiltersBar>
          <SearchInput placeholder="Search patients" value={search} onChangeText={setSearch} />
          <Pressable style={styles.filterButton} onPress={() => setShowFilters(true)}>
            <Text style={styles.filterButtonText}>Filters</Text>
          </Pressable>
        </FiltersBar>
      </FormCard>

      <FormCard>
        <Text style={styles.sectionTitle}>Sort</Text>
        <View style={styles.sortRow}>
          {([
            { key: 'name', label: 'Name' },
            { key: 'lastVisitDate', label: 'Last Visit' },
            { key: 'age', label: 'Age' },
          ] as { key: SortKey; label: string }[]).map((item) => (
            <Pressable
              key={item.key}
              onPress={() => {
                if (sortKey === item.key) {
                  setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
                } else {
                  setSortKey(item.key);
                  setSortDir('asc');
                }
              }}
              style={[styles.sortChip, sortKey === item.key && styles.sortChipActive]}
            >
              <Text style={[styles.sortChipText, sortKey === item.key && styles.sortChipTextActive]}>
                {item.label} {sortKey === item.key ? (sortDir === 'asc' ? '?' : '?') : ''}
              </Text>
            </Pressable>
          ))}
          <View style={styles.actions}>
            <PrimaryButton label="New Patient" onPress={() => router.push('/receptionist/add-patient')} />
          </View>
        </View>
      </FormCard>

      <DataTable
        title={`Patients (${sorted.length})`}
        columns={['Patient', 'ID', 'Last Visit', 'Gender', 'Age', 'Action']}
        rows={sorted.map((p) => [
          p.name,
          p.id,
          p.lastVisit,
          p.gender,
          p.age.toString(),
          <PrimaryButton label="Create Order" onPress={() => router.push({ pathname: '/receptionist/create-order', params: { patientId: p.id } })} />,
        ])}
        rowKeys={sorted.map((p) => p.id)}
        onRowPress={(index) => setSelected(sorted[index])}
      />
      <View style={styles.pagination}>
        <Pagination current={1} total={4} />
      </View>

      <Modal visible={showFilters} transparent animationType="fade" onRequestClose={() => setShowFilters(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setShowFilters(false)}>
          <Pressable style={styles.modalCard} onPress={() => null}>
            <Text style={styles.modalTitle}>Filters</Text>

            <Text style={styles.sectionLabel}>Status</Text>
            <View style={styles.chipRow}>
              {statusOptions.map((option) => (
                <Pressable
                  key={option}
                  onPress={() => setStatusFilter(option)}
                  style={[styles.filterChip, statusFilter === option && styles.filterChipActive]}
                >
                  <Text style={[styles.filterText, statusFilter === option && styles.filterTextActive]}>{option}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.sectionLabel}>Gender</Text>
            <View style={styles.chipRow}>
              {genderOptions.map((option) => (
                <Pressable
                  key={option}
                  onPress={() => setGenderFilter(option)}
                  style={[styles.filterChip, genderFilter === option && styles.filterChipActive]}
                >
                  <Text style={[styles.filterText, genderFilter === option && styles.filterTextActive]}>{option}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.sectionLabel}>Test Type</Text>
            <View style={styles.chipRow}>
              {testOptions.map((option) => (
                <Pressable
                  key={option}
                  onPress={() => setTestFilter(option)}
                  style={[styles.filterChip, testFilter === option && styles.filterChipActive]}
                >
                  <Text style={[styles.filterText, testFilter === option && styles.filterTextActive]}>{option}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.sectionLabel}>Last Visit Interval</Text>
            <View style={styles.chipRow}>
              {intervalOptions.map((option) => (
                <Pressable
                  key={option}
                  onPress={() => setIntervalFilter(option)}
                  style={[styles.filterChip, intervalFilter === option && styles.filterChipActive]}
                >
                  <Text style={[styles.filterText, intervalFilter === option && styles.filterTextActive]}>{option}</Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.dateRow}>
              <TextInputField label="From (YYYY-MM-DD)" placeholder="2026-03-01" value={fromDate} onChangeText={setFromDate} />
              <TextInputField label="To (YYYY-MM-DD)" placeholder="2026-03-11" value={toDate} onChangeText={setToDate} />
            </View>

            <View style={styles.modalActions}>
              <Pressable style={styles.clearButton} onPress={resetFilters}>
                <Text style={styles.clearText}>Clear</Text>
              </Pressable>
              <PrimaryButton label="Apply" onPress={() => setShowFilters(false)} />
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      <Drawer visible={!!selected} onClose={() => setSelected(null)}>
        {selected ? (
          <View style={styles.drawerContent}>
            <Text style={styles.drawerTitle}>{selected.name}</Text>
            <InfoCard title="Patient ID" value={selected.id} />
            <InfoCard title="Phone" value={selected.phone} />
            <InfoCard title="Age" value={selected.age.toString()} />
            <InfoCard title="Gender" value={selected.gender} />
            <InfoCard title="Last Test" value={selected.lastTest} />
            <PrimaryButton label="Close" onPress={() => setSelected(null)} />
          </View>
        ) : null}
      </Drawer>
    </DashboardLayout>
  );
}

const styles = StyleSheet.create({
  filterButton: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  filterButtonText: {
    fontFamily: theme.font.body,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: theme.colors.ink,
  },
  sectionTitle: {
    fontFamily: theme.font.heading,
    fontSize: 16,
    color: theme.colors.ink,
  },
  sortRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  sortChip: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
  },
  sortChipActive: {
    backgroundColor: theme.colors.accentSoft,
    borderColor: '#99F6E4',
  },
  sortChipText: {
    fontFamily: theme.font.body,
    fontSize: 12,
    color: theme.colors.slate,
  },
  sortChipTextActive: {
    color: theme.colors.ink,
  },
  actions: {
    marginLeft: 'auto',
  },
  pagination: {
    alignItems: 'flex-end',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    padding: theme.spacing.lg,
  },
  modalCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  modalTitle: {
    fontFamily: theme.font.heading,
    fontSize: 18,
    color: theme.colors.ink,
  },
  sectionLabel: {
    fontFamily: theme.font.body,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: theme.colors.slate,
  },
  chipRow: {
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
  filterText: {
    fontFamily: theme.font.body,
    fontSize: 12,
    color: theme.colors.slate,
  },
  filterTextActive: {
    color: theme.colors.ink,
  },
  dateRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
  },
  modalActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
  },
  clearButton: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  clearText: {
    fontFamily: theme.font.body,
    fontSize: 12,
    color: theme.colors.ink,
  },
  drawerContent: {
    gap: theme.spacing.sm,
  },
  drawerTitle: {
    fontFamily: theme.font.heading,
    fontSize: 18,
    color: theme.colors.ink,
  },
});
