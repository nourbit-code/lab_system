import { StyleSheet, Text, View } from 'react-native';

import { theme } from '@/constants/theme';

type PageHeaderProps = {
  title: string;
  subtitle?: string;
};

export function PageHeader({ title, subtitle }: PageHeaderProps) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: theme.spacing.xs,
  },
  title: {
    fontFamily: theme.font.heading,
    fontSize: 30,
    color: theme.colors.ink,
    letterSpacing: 0.2,
  },
  subtitle: {
    fontFamily: theme.font.body,
    fontSize: 15,
    color: theme.colors.slate,
  },
});
