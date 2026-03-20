import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { DataTable } from '@/components/ui/DataTable';
import { FiltersBar } from '@/components/ui/FiltersBar';
import { SearchInput } from '@/components/ui/SearchInput';
import { SelectField } from '@/components/ui/SelectField';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { FormCard } from '@/components/ui/FormCard';
import { useRouter } from 'expo-router';
import { Text } from 'react-native';
import { theme } from '@/constants/theme';
import { useOrders } from '@/hooks/useOrders';

export default function TestQueue() {
  const router = useRouter();
  const { orders } = useOrders();

  const queue = orders.filter((order) =>
    order.status === 'Pending'
    || order.status === 'In Progress'
    || order.status === 'Pending Sample Collection'
    || order.status === 'Ready for Testing'
  );

  return (
    <DashboardLayout title="Test Queue">
      <FormCard>
        <Text style={styles.sectionTitle}>Queue Filters</Text>
        <FiltersBar>
          <SearchInput placeholder="Search by patient, test, order" />
          <SelectField label="Filter" placeholder="Samples Waiting" />
          <SelectField label="Priority" placeholder="All" />
        </FiltersBar>
      </FormCard>

      <DataTable
        title="Tests"
        columns={['Order', 'Patient', 'Tests', 'Status', 'Action']}
        columnWidths={[90, 160, 320, 120, 140]}
        rows={queue.map((order) => [
          order.id,
          order.patientName,
          order.tests.map((t) => t.name).join(', '),
          <StatusBadge status={order.status === 'In Progress' || order.status === 'Ready for Testing' ? 'in-progress' : 'samples-waiting'} />,
          <PrimaryButton
            label={order.status === 'In Progress' || order.status === 'Ready for Testing' ? 'Open Result' : 'Start Test'}
            tone={order.status === 'In Progress' || order.status === 'Ready for Testing' ? 'default' : 'blue'}
            onPress={() =>
              router.push({
                pathname: order.status === 'In Progress' || order.status === 'Ready for Testing' ? '/lab-tech/results-entry' : '/lab-tech/sample-collection',
                params: { orderId: order.id, patient: order.patientName, testId: order.tests[0]?.id },
              })
            }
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
