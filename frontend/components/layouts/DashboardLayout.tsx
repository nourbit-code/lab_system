import { PropsWithChildren, ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { theme } from '@/constants/theme';
import { PageHeader } from '../ui/PageHeader';

type DashboardLayoutProps = PropsWithChildren<{
  title: string;
  subtitle?: string;
  headerAction?: ReactNode;
  fullWidth?: boolean;
}>;

export function DashboardLayout({ title, subtitle, headerAction, fullWidth = false, children }: DashboardLayoutProps) {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={[styles.container, fullWidth && styles.containerFull]} style={styles.scroll}>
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
  containerFull: {
    maxWidth: '100%',
    alignSelf: 'stretch',
    paddingHorizontal: 0,
    paddingTop: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
  },
  content: {
    gap: theme.spacing.lg,
  },
});
