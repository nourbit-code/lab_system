import { View, StyleSheet, Text } from 'react-native';

import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { FormCard } from '@/components/ui/FormCard';
import { TextInputField } from '@/components/ui/TextInputField';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { theme } from '@/constants/theme';

export default function LabTechProfile() {
  return (
    <DashboardLayout title="Profile">
      <FormCard>
        <Text style={styles.sectionTitle}>Profile Information</Text>
        <View style={styles.fieldGrid}>
          <TextInputField label="Name" placeholder="Lab Tech 01" />
          <TextInputField label="Role" placeholder="Lab Technician" />
          <TextInputField label="Department" placeholder="Hematology" />
          <TextInputField label="Shift" placeholder="Morning" />
          <TextInputField label="Contact" placeholder="+20 10 123 4567" />
          <TextInputField label="Password" placeholder="Change password" />
        </View>
        <View style={styles.actions}>
          <PrimaryButton label="Update Profile" />
        </View>
      </FormCard>
    </DashboardLayout>
  );
}

const styles = StyleSheet.create({
  actions: {
    marginTop: theme.spacing.md,
    alignItems: 'flex-start',
  },
  fieldGrid: {
    marginTop: theme.spacing.md,
    gap: theme.spacing.md,
  },
  sectionTitle: {
    fontFamily: theme.font.heading,
    fontSize: 16,
    color: theme.colors.ink,
  },
});
