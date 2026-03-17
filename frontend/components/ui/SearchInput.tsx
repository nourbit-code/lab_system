import { StyleSheet, TextInput, View } from 'react-native';

import { theme } from '@/constants/theme';

type SearchInputProps = {
  placeholder?: string;
  value?: string;
  onChangeText?: (text: string) => void;
};

export function SearchInput({ placeholder, value, onChangeText }: SearchInputProps) {
  return (
    <View style={styles.wrapper}>
      <TextInput
        placeholder={placeholder ?? 'Search'}
        placeholderTextColor={theme.colors.slate}
        value={value}
        onChangeText={onChangeText}
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
  },
  input: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    fontFamily: theme.font.body,
    fontSize: 15,
    color: theme.colors.ink,
  },
});
