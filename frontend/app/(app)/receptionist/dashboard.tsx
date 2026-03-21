import { useMemo, useState } from 'react';
import { View, StyleSheet, Text, Pressable } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { StatCard } from '@/components/ui/StatCard';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { FormCard } from '@/components/ui/FormCard';
import { theme } from '@/constants/theme';
import { useOrders, Order } from '@/hooks/useOrders';
import { usePatients } from '@/hooks/usePatients';

const statusOptions = ['All', 'Samples Waiting', 'In Progress', 'Completed', 'Cancelled'] as const;

type StatusFilter = typeof statusOptions[number];

type BadgeStatus = 'samples-waiting' | 'completed' | 'cancelled' | 'in-progress';

function isImagingOrder(order: Order) {
  return order.tests.some((test) => test.sample === 'Imaging');
}

function normalizeStatus(order: Order) {
  if (isImagingOrder(order)) {
    return order.status === 'Completed' ? 'Completed' : 'In Progress';
  }
  if (order.status === 'Pending Sample Collection' || order.status === 'Pending') return 'Samples Waiting';
  if (order.status === 'Ready for Testing') return 'In Progress';
  return order.status;
}

function mapStatusToBadge(status: string): BadgeStatus {
  if (status === 'Samples Waiting') return 'samples-waiting';
  if (status === 'In Progress') return 'in-progress';
  if (status === 'Completed') return 'completed';
  if (status === 'Cancelled') return 'cancelled';
  return 'samples-waiting';
}

export default function ReceptionistDashboard() {
  const router = useRouter();
  const { orders } = useOrders();
  const { patients } = usePatients();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');

  const todayIso = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const ordersToday = useMemo(
    () => orders.filter((order) => order.date === todayIso),
    [orders, todayIso],
  );

  const statusCounts = useMemo(() => {
    const counts = {
      samplesWaiting: 0,
      inProgress: 0,
      completed: 0,
      cancelled: 0,
    };
    orders.forEach((order) => {
      const status = normalizeStatus(order);
      if (status === 'Samples Waiting') counts.samplesWaiting += 1;
      if (status === 'In Progress') counts.inProgress += 1;
      if (status === 'Completed') counts.completed += 1;
      if (status === 'Cancelled') counts.cancelled += 1;
    });
    return counts;
  }, [orders]);


  const paymentsReceived = useMemo(
    () => orders.reduce((sum, order) => sum + (order.amountPaid || 0), 0),
    [orders],
  );

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const status = normalizeStatus(order);
      if (statusFilter !== 'All' && status !== statusFilter) return false;
      return true;
    });
  }, [orders, statusFilter]);

  const patientRows = useMemo(() => {
    return filteredOrders.map((order) => {
      return [
        `#${order.id}`,
        order.patientName,
        order.tests.map((test) => test.name).join(', '),
        <StatusBadge status={mapStatusToBadge(normalizeStatus(order))} />,
        order.date,
      ];
    });
  }, [filteredOrders]);

  return (
    <DashboardLayout title="Reception Dashboard">
      <FormCard>
        <Text style={styles.sectionTitle}>Today's Snapshot</Text>
        <View style={styles.stats}>
          <StatCard
            label="Today's Appointments"
            value={ordersToday.length}
            icon={<Ionicons name="calendar-outline" size={18} color={theme.colors.accent} />}
          />
          <StatCard
            label="Samples Waiting"
            value={statusCounts.samplesWaiting}
            tone="accent"
            icon={<Ionicons name="hourglass-outline" size={18} color={theme.colors.accent} />}
          />
          <StatCard
            label="Pending Lab Requests"
            value={statusCounts.samplesWaiting}
            icon={<Ionicons name="documents-outline" size={18} color={theme.colors.accent} />}
          />
          <StatCard
            label="In Progress Tests"
            value={statusCounts.inProgress}
            icon={<Ionicons name="pulse-outline" size={18} color={theme.colors.accent} />}
          />
          <StatCard
            label="Completed Tests"
            value={statusCounts.completed}
            icon={<Ionicons name="checkmark-done-outline" size={18} color={theme.colors.accent} />}
          />
          <StatCard
            label="Payments Received"
            value={`${paymentsReceived} EGP`}
            icon={<Ionicons name="card-outline" size={18} color={theme.colors.accent} />}
          />
        </View>
      </FormCard>

      <FormCard>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsRow}>
          {[
            { label: 'Add Patient', path: '/receptionist/add-patient', primary: true },
            { label: 'Create Lab Request', path: '/receptionist/create-order', primary: true },
            { label: 'Search Patient', path: '/patients', primary: true },
            { label: 'Billing', path: '/receptionist/billing', primary: true },
            { label: 'Reports', path: '/receptionist/reports', primary: true },
          ].map((action) => (
            <Pressable
              key={action.label}
              style={[styles.actionButton, action.primary && styles.actionButtonPrimary]}
              onPress={() => router.push(action.path as Href)}
            >
              <Text style={[styles.actionButtonText, action.primary && styles.actionButtonTextPrimary]}>
                {action.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </FormCard>

      <FormCard>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Patient Overview</Text>
          <View style={styles.filterRow}>
            {statusOptions.map((option) => (
              <Pressable
                key={option}
                onPress={() => setStatusFilter(option)}
                style={[styles.filterChip, statusFilter === option && styles.filterChipActive]}
              >
                <Text style={[styles.filterChipText, statusFilter === option && styles.filterChipTextActive]}>{option}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </FormCard>

      <DataTable
        columns={['Order', 'Patient', 'Tests', 'Status', 'Date']}
        columnWidths={[90, 170, 340, 160, 130]}
        rows={patientRows}
        rowKeys={filteredOrders.map((order) => order.id)}
        onRowPress={(index) => {
          const order = filteredOrders[index];
          if (order) router.push(`/patients/${order.patientId}` as Href);
        }}
      />


    </DashboardLayout>
  );
}

const styles = StyleSheet.create({
  stats: {
    marginTop: theme.spacing.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
  },
  sectionTitle: {
    fontFamily: theme.font.heading,
    fontSize: 16,
    color: theme.colors.ink,
  },
  sectionHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
  },
  actionsRow: {
    marginTop: theme.spacing.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  actionButton: {
    flex: 1,
    minWidth: 160,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 12,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: 'center',
  },
  actionButtonPrimary: {
    backgroundColor: theme.colors.accent,
    borderColor: theme.colors.accent,
  },
  actionButtonText: {
    fontFamily: theme.font.heading,
    fontSize: 12,
    color: theme.colors.ink,
  },
  actionButtonTextPrimary: {
    color: '#F8FAFC',
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    marginTop: theme.spacing.sm,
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
});
