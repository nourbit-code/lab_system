import { PropsWithChildren } from 'react';
import { StyleSheet } from 'react-native';

import { Card } from './Card';
import { theme } from '@/constants/theme';

type FormCardProps = PropsWithChildren<{}>;

export function FormCard({ children }: FormCardProps) {
  return <Card style={styles.card}>{children}</Card>;
}

const styles = StyleSheet.create({
  card: {
    gap: theme.spacing.md,
  },
});
