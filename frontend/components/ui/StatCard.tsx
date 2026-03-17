import { StyleSheet, Text, View } from 'react-native';

import { theme } from '@/constants/theme';
import { Card } from './Card';

type StatCardProps = {
  label: string;
  value: string | number;
  tone?: 'default' | 'accent';
};

export function StatCard({ label, value, tone = 'default' }: StatCardProps) {
  return (
    <Card style={[styles.card, tone === 'accent' && styles.accent]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 140,
  },
  accent: {
    backgroundColor: theme.colors.accentSoft,
    borderColor: '#99F6E4',
  },
  label: {
    fontFamily: theme.font.body,
    color: theme.colors.slate,
    fontSize: 13,
  },
  value: {
    marginTop: theme.spacing.sm,
    fontFamily: theme.font.body,
    color: theme.colors.ink,
    fontSize: 24,
  },
});
