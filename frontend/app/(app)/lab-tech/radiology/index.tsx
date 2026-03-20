import { useMemo, useState } from 'react';
import { Text } from 'react-native';
import { useRouter, type Href } from 'expo-router';

import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { DataTable } from '@/components/ui/DataTable';
import { FiltersBar } from '@/components/ui/FiltersBar';
import { SearchInput } from '@/components/ui/SearchInput';
import { SelectField } from '@/components/ui/SelectField';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { FormCard } from '@/components/ui/FormCard';
import { theme } from '@/constants/theme';
import { useOrders } from '@/hooks/useOrders';

const statusOptions = ['All', 'Samples Waiting', 'In Progress', 'Completed'] as const;

type StatusFilter = typeof statusOptions[number];

function normalizeStatus(status: string) {
  if (status === 'Pending Sample Collection' || status === 'Ready for Testing' || status === 'Pending') {
    return 'Samples Waiting';
  }
  return status;
}

function hasImaging(order: { tests: { sample?: string }[] }) {
  return order.tests.some((test) => {
    if (test.sample === 'Imaging') return true;
    return false;
  });
}

export default function RadiologyDashboard() {
  const router = useRouter();
  const { orders } = useOrders();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [search, setSearch] = useState('');

  const imagingOrders = useMemo(
    () => orders.filter((order) => hasImaging(order) && order.status !== 'Cancelled'),
    [orders],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return imagingOrders.filter((order) => {
      const status = normalizeStatus(order.status);
      if (statusFilter !== 'All' && status !== statusFilter) return false;
      if (!query) return true;
      const haystack = [
        order.id,
        order.patientName,
        order.tests.map((test) => test.name).join(' '),
      ].join(' ').toLowerCase();
      return haystack.includes(query);
    });
  }, [imagingOrders, search, statusFilter]);

  return (
    <DashboardLayout title="Radiology Uploads">
      <FormCard>
        <Text style={styles.sectionTitle}>Upload Queue</Text>
        <FiltersBar>
          <SearchInput placeholder="Search by patient, test, order" value={search} onChangeText={setSearch} />
          <SelectField
            label="Status"
            value={statusFilter}
            onPress={() => {
              const currentIndex = statusOptions.indexOf(statusFilter);
              const next = statusOptions[(currentIndex + 1) % statusOptions.length];
              setStatusFilter(next);
            }}
          />
        </FiltersBar>
      </FormCard>

      <DataTable
        title="Imaging Orders"
        columns={['Order', 'Patient', 'Tests', 'Status', 'Action']}
        columnWidths={[90, 170, 320, 160, 160]}
        rows={filtered.map((order) => [
          order.id,
          order.patientName,
          order.tests.map((t) => t.name).join(', '),
          <StatusBadge
            status={
              order.status === 'Completed'
                ? 'completed'
                : order.status === 'In Progress' || order.status === 'Ready for Testing'
                  ? 'in-progress'
                  : 'samples-waiting'
            }
          />,
          <PrimaryButton
            label="Open Upload"
            onPress={() => router.push(`/lab-tech/radiology/${order.id}` as Href)}
          />,
        ])}
      />
    </DashboardLayout>
  );
}

const styles = {
  sectionTitle: {
    fontFamily: theme.font.heading,
    fontSize: 16,
    color: theme.colors.ink,
  },
};
