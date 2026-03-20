import { PropsWithChildren, ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { theme } from '@/constants/theme';
import { PageHeader } from '../ui/PageHeader';

type DashboardLayoutProps = PropsWithChildren<{
  title: string;
  subtitle?: string;
  headerAction?: ReactNode;
}>;

export function DashboardLayout({ title, subtitle, headerAction, children }: DashboardLayoutProps) {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} style={styles.scroll}>
        <PageHeader title={title} subtitle={subtitle} action={headerAction} />
        <View style={styles.content}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scroll: {
    flex: 1,
  },
  container: {
    padding: theme.spacing.xl,
    gap: theme.spacing.lg,
    width: '100%',
    maxWidth: 1200,
    alignSelf: 'center',
  },
  content: {
    gap: theme.spacing.lg,
  },
});
