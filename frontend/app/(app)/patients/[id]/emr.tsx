import { Platform, StyleSheet, Text, View } from 'react-native';
import { useMemo } from 'react';
import { useLocalSearchParams } from 'expo-router';

import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { FormCard } from '@/components/ui/FormCard';
import { InfoCard } from '@/components/ui/InfoCard';
import { theme } from '@/constants/theme';
import { usePatients } from '@/hooks/usePatients';

export default function PatientEmr() {
  const params = useLocalSearchParams<{ id?: string }>();
  const patientId = Array.isArray(params.id) ? params.id[0] : params.id ?? 'unknown';
  const { patients } = usePatients();
  const patient = useMemo(() => patients.find((p) => p.id === patientId), [patients, patientId]);
  const reports = useMemo(() => {
    if (Platform.OS !== 'web') return [];
    try {
      const stored = window.localStorage.getItem('radiology_reports_by_patient');
      if (!stored) return [];
      const parsed = JSON.parse(stored) as Record<string, any[]>;
      return parsed[patientId] ?? [];
    } catch {
      return [];
    }
  }, [patientId]);

  const sortedReports = useMemo(
    () => [...reports].sort((a, b) => (b?.createdAt ?? '').localeCompare(a?.createdAt ?? '')),
    [reports],
  );

  return (
    <DashboardLayout title="EMR" subtitle={`Patient ${patient?.name ?? patientId}`}>
      <View style={styles.grid}>
        <FormCard style={styles.card}>
          <Text style={styles.sectionTitle}>Demographics</Text>
          <View style={styles.infoGrid}>
            <InfoCard title="Patient ID" value={patient?.id ?? '—'} />
            <InfoCard title="Name" value={patient?.name ?? '—'} />
            <InfoCard title="Age" value={patient?.age?.toString() ?? '—'} />
            <InfoCard title="Gender" value={patient?.gender ?? '—'} />
            <InfoCard title="Status" value={patient?.status ?? '—'} />
            <InfoCard title="Last Visit" value={patient?.lastVisit ?? '—'} />
          </View>
        </FormCard>

        <FormCard style={styles.card}>
          <Text style={styles.sectionTitle}>Contact</Text>
          <View style={styles.infoGrid}>
            <InfoCard title="Phone" value={patient?.phone ?? '—'} />
            <InfoCard title="Email" value={patient?.email ?? '—'} />
            <InfoCard title="Address" value={patient?.address ?? '—'} />
          </View>
        </FormCard>

        <FormCard style={styles.card}>
          <Text style={styles.sectionTitle}>Insurance</Text>
          <View style={styles.infoGrid}>
            <InfoCard title="Provider" value={patient?.insuranceProvider ?? '—'} />
            <InfoCard title="Policy #" value={patient?.insurancePolicyNumber ?? '—'} />
            <InfoCard title="Member ID" value={patient?.insuranceMemberId ?? '—'} />
            <InfoCard title="Expiry" value={patient?.insuranceExpiry ?? '—'} />
          </View>
        </FormCard>

        <FormCard style={styles.card}>
          <Text style={styles.sectionTitle}>Medical History</Text>
          <View style={styles.historyGrid}>
            <View style={styles.historyItem}>
              <Text style={styles.historyLabel}>Allergies</Text>
              <Text style={styles.historyValue}>{patient?.medicalHistory?.allergies ?? '—'}</Text>
            </View>
            <View style={styles.historyItem}>
              <Text style={styles.historyLabel}>Chronic Conditions</Text>
              <Text style={styles.historyValue}>{patient?.medicalHistory?.chronicConditions ?? '—'}</Text>
            </View>
            <View style={styles.historyItem}>
              <Text style={styles.historyLabel}>Current Medications</Text>
              <Text style={styles.historyValue}>{patient?.medicalHistory?.currentMedications ?? '—'}</Text>
            </View>
            <View style={styles.historyItem}>
              <Text style={styles.historyLabel}>Abnormal Tests</Text>
              <Text style={styles.historyValue}>{patient?.medicalHistory?.previousAbnormalTests ?? '—'}</Text>
            </View>
            <View style={styles.historyItem}>
              <Text style={styles.historyLabel}>Surgeries</Text>
              <Text style={styles.historyValue}>{patient?.medicalHistory?.previousSurgeries ?? '—'}</Text>
            </View>
          </View>
        </FormCard>

        <FormCard style={styles.card}>
          <Text style={styles.sectionTitle}>Radiology Reports</Text>
          {sortedReports.length === 0 ? (
            <Text style={styles.emptyText}>No radiology reports yet.</Text>
          ) : (
            sortedReports.map((report) => (
              <View key={report.id} style={styles.reportCard}>
                <View style={styles.reportHeader}>
                  <Text style={styles.reportTitle}>Order {report.orderId}</Text>
                  <Text style={styles.reportMeta}>{new Date(report.createdAt).toLocaleString()}</Text>
                </View>
                <View style={styles.reportGrid}>
                  <View style={styles.reportRow}>
                    <Text style={styles.reportLabel}>Modality</Text>
                    <Text style={styles.reportValue}>{report?.diagnostic?.modality ?? '—'}</Text>
                  </View>
                  <View style={styles.reportRow}>
                    <Text style={styles.reportLabel}>Body Part</Text>
                    <Text style={styles.reportValue}>{report?.diagnostic?.bodyPart ?? '—'}</Text>
                  </View>
                  <View style={styles.reportRow}>
                    <Text style={styles.reportLabel}>Laterality</Text>
                    <Text style={styles.reportValue}>{report?.diagnostic?.laterality ?? '—'}</Text>
                  </View>
                  <View style={styles.reportRow}>
                    <Text style={styles.reportLabel}>Severity</Text>
                    <Text style={styles.reportValue}>{report?.diagnostic?.severity ?? '—'}</Text>
                  </View>
                  <View style={styles.reportRow}>
                    <Text style={styles.reportLabel}>Follow-up</Text>
                    <Text style={styles.reportValue}>{report?.diagnostic?.followUp ?? '—'}</Text>
                  </View>
                  <View style={styles.reportRow}>
                    <Text style={styles.reportLabel}>Tech</Text>
                    <Text style={styles.reportValue}>{report?.diagnostic?.techName ?? '—'}</Text>
                  </View>
                </View>
                <View style={styles.reportBlock}>
                  <Text style={styles.reportLabel}>Findings</Text>
                  <Text style={styles.reportValue}>{report?.diagnostic?.findings ?? '—'}</Text>
                </View>
                <View style={styles.reportBlock}>
                  <Text style={styles.reportLabel}>Notes</Text>
                  <Text style={styles.reportValue}>{report?.notes ?? '—'}</Text>
                </View>
                <View style={styles.reportBlock}>
                  <Text style={styles.reportLabel}>Scan IDs</Text>
                  <View style={styles.scanIdRow}>
                    {(report?.scans?.scanIds ?? []).map((id: string) => (
                      <View key={id} style={styles.scanIdChip}>
                        <Text style={styles.scanIdChipText}>{id}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </View>
            ))
          )}
        </FormCard>
      </View>
    </DashboardLayout>
  );
}

const styles = StyleSheet.create({
  grid: {
    gap: theme.spacing.md,
  },
  card: {
    gap: theme.spacing.sm,
  },
  sectionTitle: {
    fontFamily: theme.font.heading,
    fontSize: 16,
    color: theme.colors.ink,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
  },
  historyGrid: {
    gap: theme.spacing.sm,
  },
  historyItem: {
    gap: 4,
  },
  historyLabel: {
    fontFamily: theme.font.body,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: theme.colors.slate,
  },
  historyValue: {
    fontFamily: theme.font.body,
    fontSize: 13,
    color: theme.colors.ink,
  },
  emptyText: {
    fontFamily: theme.font.body,
    fontSize: 13,
    color: theme.colors.slate,
  },
  reportCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  reportHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reportTitle: {
    fontFamily: theme.font.heading,
    fontSize: 14,
    color: theme.colors.ink,
  },
  reportMeta: {
    fontFamily: theme.font.body,
    fontSize: 12,
    color: theme.colors.slate,
  },
  reportGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  reportRow: {
    width: '48%',
    gap: 4,
  },
  reportLabel: {
    fontFamily: theme.font.body,
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: theme.colors.slate,
  },
  reportValue: {
    fontFamily: theme.font.body,
    fontSize: 13,
    color: theme.colors.ink,
  },
  reportBlock: {
    gap: 4,
  },
  scanIdRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.xs,
  },
  scanIdChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#DCE5F0',
    backgroundColor: '#F8FAFC',
  },
  scanIdChipText: {
    fontFamily: theme.font.body,
    fontSize: 12,
    color: theme.colors.ink,
  },
});
