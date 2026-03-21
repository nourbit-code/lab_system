import { Platform, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';

import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { InfoCard } from '@/components/ui/InfoCard';
import { LabHistoryTable } from '@/components/ui/LabHistoryTable';
import { ProfileHeader } from '@/components/ui/ProfileHeader';
import { ResultsViewer } from '@/components/ui/ResultsViewer';
import { ScanHistoryTable } from '@/components/ui/ScanHistoryTable';
import { TabbedView } from '@/components/ui/TabbedView';
import { theme } from '@/constants/theme';

export default function PatientProfile() {
  const params = useLocalSearchParams<{ id?: string }>();
  const patientId = params.id ?? 'unknown';
  const [reports, setReports] = useState<any[]>([]);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    try {
      const stored = window.localStorage.getItem('radiology_reports_by_patient');
      if (!stored) return;
      const parsed = JSON.parse(stored) as Record<string, any[]>;
      setReports(parsed[patientId] ?? []);
    } catch {
      // ignore
    }
  }, [patientId]);

  const sortedReports = useMemo(
    () => [...reports].sort((a, b) => (b?.createdAt ?? '').localeCompare(a?.createdAt ?? '')),
    [reports],
  );

  return (
    <DashboardLayout title="Patient Profile" subtitle="Clinical overview">
      <ProfileHeader />
      <View style={styles.cards}>
        <InfoCard title="Primary Physician" value="Dr. Ahmed" />
        <InfoCard title="Last Test" value="CBC" />
        <InfoCard title="Insurance" value="Premier" />
      </View>
      <TabbedView tabs={['Lab', 'Scans', 'Results']} />
      <LabHistoryTable />
      <ScanHistoryTable />
      <ResultsViewer />
      <View style={styles.section}>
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
      </View>
    </DashboardLayout>
  );
}

const styles = StyleSheet.create({
  cards: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
  },
  section: {
    marginTop: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  sectionTitle: {
    fontFamily: theme.font.heading,
    fontSize: 16,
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
