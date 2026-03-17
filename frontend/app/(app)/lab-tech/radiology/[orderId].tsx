import { useMemo } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { FileUpload } from '@/components/ui/FileUpload';
import { FormCard } from '@/components/ui/FormCard';
import { TextArea } from '@/components/ui/TextArea';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { theme } from '@/constants/theme';
import { useOrders, Order } from '@/hooks/useOrders';

function pickImagingTests(order?: Order) {
  if (!order) return [];
  return order.tests.filter((test) => {
    if (test.sample === 'Imaging') return true;
    return false;
  });
}

export default function RadiologyUploadDetail() {
  const params = useLocalSearchParams<{ orderId?: string }>();
  const { orders } = useOrders();

  const order = useMemo(
    () => orders.find((item) => item.id === params.orderId),
    [orders, params.orderId],
  );
  const imagingTests = pickImagingTests(order);
  const patientName = order?.patientName ?? 'Unknown Patient';
  const orderId = order?.id ?? params.orderId ?? 'Unknown';

  return (
    <DashboardLayout title="Radiology Upload">
      <FormCard>
        <Text style={styles.sectionTitle}>Patient Details</Text>
        <View style={styles.infoGrid}>
          <View style={styles.infoBlock}>
            <Text style={styles.infoLabel}>Order ID</Text>
            <Text style={styles.infoValue}>{orderId}</Text>
          </View>
          <View style={styles.infoBlock}>
            <Text style={styles.infoLabel}>Patient</Text>
            <Text style={styles.infoValue}>{patientName}</Text>
          </View>
          <View style={styles.infoBlockFull}>
            <Text style={styles.infoLabel}>Imaging Tests</Text>
            <Text style={styles.infoValue}>
              {imagingTests.length > 0 ? imagingTests.map((t) => t.name).join(', ') : 'Not specified'}
            </Text>
          </View>
        </View>
      </FormCard>

      <FormCard>
        <Text style={styles.sectionTitle}>Imaging Files</Text>
        <FileUpload label="Upload Image" hint="DICOM, JPG, PNG" />
        <FileUpload label="Upload Report" hint="PDF" />
        <TextArea label="Notes" placeholder="Add notes" />
        <View style={styles.actions}>
          <PrimaryButton label="Submit" />
        </View>
      </FormCard>
    </DashboardLayout>
  );
}

const styles = StyleSheet.create({
  actions: {
    marginTop: theme.spacing.md,
  },
  sectionTitle: {
    fontFamily: theme.font.heading,
    fontSize: 16,
    color: theme.colors.ink,
  },
  infoGrid: {
    marginTop: theme.spacing.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
  },
  infoBlock: {
    minWidth: 180,
    flex: 1,
    gap: 4,
  },
  infoBlockFull: {
    width: '100%',
    gap: 4,
  },
  infoLabel: {
    fontFamily: theme.font.body,
    fontSize: 12,
    color: theme.colors.slate,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  infoValue: {
    fontFamily: theme.font.heading,
    fontSize: 14,
    color: theme.colors.ink,
  },
});
