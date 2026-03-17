import { StyleSheet, Text, View, Pressable } from 'react-native';

import { useRouter } from 'expo-router';

import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { FormCard } from '@/components/ui/FormCard';
import { theme } from '@/constants/theme';
import { useInventory } from '@/hooks/useInventory';

function isExpiringSoon(date: string) {
  const expiry = new Date(date);
  const now = new Date();
  const diff = expiry.getTime() - now.getTime();
  const days = diff / (1000 * 60 * 60 * 24);
  return days <= 30 && days >= 0;
}

export default function InventoryAlerts() {
  const router = useRouter();
  const { items } = useInventory();
  const lowStock = items.filter((item) => item.quantity <= item.minStock);
  const expiringSoon = items.filter((item) => isExpiringSoon(item.expiryDate));

  return (
    <DashboardLayout title="Low Stock Alerts">
      <FormCard>
        <View style={styles.headerRow}>
          <Text style={styles.sectionTitle}>Alerts</Text>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backText}>Back</Text>
          </Pressable>
        </View>
        <View style={styles.list}>
          {lowStock.map((item) => (
            <Text key={item.id} style={styles.alertText}>{`${item.name} ? Only ${item.quantity} remaining`}</Text>
          ))}
          {expiringSoon.map((item) => (
            <Text key={`${item.id}-exp`} style={styles.alertText}>{`${item.name} ? Expiring soon`}</Text>
          ))}
          {lowStock.length === 0 && expiringSoon.length === 0 ? (
            <Text style={styles.alertText}>No alerts right now.</Text>
          ) : null}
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
  list: {
    marginTop: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  alertText: {
    fontFamily: theme.font.body,
    fontSize: 13,
    color: '#B45309',
  },
});
