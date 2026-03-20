import { useMemo, useState } from 'react';
import { StyleSheet, View, Text, Pressable, Modal, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import bwipjs from 'bwip-js';

import { DashboardLayout } from '@/components/layouts/DashboardLayout';
import { FormCard } from '@/components/ui/FormCard';
import { SelectField } from '@/components/ui/SelectField';
import { TextInputField } from '@/components/ui/TextInputField';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { FileUpload } from '@/components/ui/FileUpload';
import { theme } from '@/constants/theme';
import { useOrders, Order } from '@/hooks/useOrders';
import { usePatients } from '@/hooks/usePatients';

const priorities = ['Routine', 'Urgent', 'STAT'] as const;
const specimenTypes = ['Whole Blood', 'Serum', 'Plasma', 'Urine', 'Swab'] as const;
const collectionSites = ['Left Arm', 'Right Arm', 'Finger', 'Other'] as const;
const collectionMethods = ['Venipuncture', 'Swab', 'Urine Container', 'Biopsy'] as const;
const conditionOptions = ['Normal', 'Hemolyzed', 'Insufficient', 'Contaminated', 'Clotted'] as const;
const labSections = ['Hematology', 'Chemistry', 'Microbiology', 'Pathology'] as const;
const storageTemps = ['Room Temp', 'Refrigerated', 'Frozen'] as const;

type Option = string;

function generateBarcodeData(text: string) {
  try {
    const canvas = document.createElement('canvas');
    bwipjs.toCanvas(canvas, {
      bcid: 'code128',
      text,
      scale: 3,
      height: 10,
      includetext: false,
    });
    return canvas.toDataURL('image/png');
  } catch {
    return '';
  }
}

function printLabel(sampleId: string, barcode: string) {
  if (!barcode) return;
  const win = window.open('', '_blank', 'width=400,height=300');
  if (!win) return;
  win.document.write(`
    <html>
      <head>
        <title>Label ${sampleId}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 16px; }
          .id { font-size: 12px; color: #475569; }
          img { width: 240px; margin-top: 8px; }
        </style>
      </head>
      <body>
        <div class="id">Sample ID: ${sampleId}</div>
        <img src="${barcode}" />
      </body>
    </html>
  `);
  win.document.close();
  win.focus();
  win.print();
}

export default function SampleCollection() {
  const router = useRouter();
  const { updateOrderStatus, orders } = useOrders();
  const { patients } = usePatients();
  const params = useLocalSearchParams<{ orderId?: string; testId?: string; patient?: string }>();

  const activeOrder = orders.find((order) => order.id === params.orderId) as Order | undefined;
  const patientRecord = patients.find((patient) => patient.id === activeOrder?.patientId);
  const orderId = params.orderId ?? activeOrder?.id ?? '1042';
  const patientName = params.patient ?? activeOrder?.patientName ?? 'Ahmed Hassan';
  const patientId = activeOrder?.patientId ?? 'P-2041';
  const tests = activeOrder?.tests?.map((t) => t.name).join(', ') ?? 'CBC';
  const orderDate = activeOrder?.date ?? '2026-03-17';
  const priority = priorities[0];

  const [specimenType, setSpecimenType] = useState<Option>('Whole Blood');
  const [collectionSite, setCollectionSite] = useState<Option>('Left Arm');
  const [collectionMethod, setCollectionMethod] = useState<Option>('Venipuncture');
  const [volume, setVolume] = useState('3');
  const [tubes, setTubes] = useState('1');
  const [condition, setCondition] = useState<Option>('Normal');
  const [conditionNotes, setConditionNotes] = useState('');
  const [labSection, setLabSection] = useState<Option>('Hematology');
  const [storageTemp, setStorageTemp] = useState<Option>('Room Temp');

  const [showSpecimenPicker, setShowSpecimenPicker] = useState(false);
  const [showSitePicker, setShowSitePicker] = useState(false);
  const [showMethodPicker, setShowMethodPicker] = useState(false);
  const [showSectionPicker, setShowSectionPicker] = useState(false);
  const [showStoragePicker, setShowStoragePicker] = useState(false);

  const collectedAt = useMemo(() => new Date().toLocaleString(), []);
  const sampleId = `SMP-${orderId}`;
  const barcodeId = `${orderId}-BLD`;
  const barcode = Platform.OS === 'web' ? generateBarcodeData(barcodeId) : '';

  const handleCollected = () => {
    if (!orderId) return;
    updateOrderStatus(orderId, 'In Progress');
  };

  const handleSendToLab = () => {
    if (!orderId) return;
    updateOrderStatus(orderId, 'In Progress');
    router.push({
      pathname: '/lab-tech/results-entry',
      params: {
        orderId,
        testId: params.testId ?? activeOrder?.tests[0]?.id,
        patient: patientName,
      },
    });
  };

  return (
    <DashboardLayout title="Sample Collection">
      <View style={styles.pageGrid}>
        <View style={styles.mainColumn}>
          <FormCard>
            <Text style={styles.sectionTitle}>Order / Request Information</Text>
            <View style={styles.infoGrid}>
              <View style={styles.infoBlock}>
                <Text style={styles.infoLabel}>Order ID</Text>
                <Text style={styles.infoValue}>{`LAB-${orderId}`}</Text>
              </View>
              <View style={styles.infoBlock}>
                <Text style={styles.infoLabel}>Patient</Text>
                <Text style={styles.infoValue}>{patientName}</Text>
              </View>
              <View style={styles.infoBlock}>
                <Text style={styles.infoLabel}>Patient ID</Text>
                <Text style={styles.infoValue}>{patientId}</Text>
              </View>
              <View style={styles.infoBlock}>
                <Text style={styles.infoLabel}>Age / Gender</Text>
                <Text style={styles.infoValue}>34 / Male</Text>
              </View>
              <View style={styles.infoBlockFull}>
                <Text style={styles.infoLabel}>Requested Tests</Text>
                <Text style={styles.infoValue}>{tests}</Text>
              </View>
              <View style={styles.infoBlock}>
                <Text style={styles.infoLabel}>Doctor</Text>
                <Text style={styles.infoValue}>Dr Ali</Text>
              </View>
              <View style={styles.infoBlock}>
                <Text style={styles.infoLabel}>Priority</Text>
                <Text style={styles.infoValue}>{priority}</Text>
              </View>
              <View style={styles.infoBlock}>
                <Text style={styles.infoLabel}>Order Date</Text>
                <Text style={styles.infoValue}>{orderDate}</Text>
              </View>
            </View>
          </FormCard>

          <FormCard>
            <Text style={styles.sectionTitle}>Medical History Summary</Text>
            <View style={styles.infoGrid}>
              <View style={styles.infoBlock}>
                <Text style={styles.infoLabel}>Allergies</Text>
                <Text style={styles.infoValue}>{patientRecord?.medicalHistory?.allergies ?? 'None reported'}</Text>
              </View>
              <View style={styles.infoBlock}>
                <Text style={styles.infoLabel}>Chronic Conditions</Text>
                <Text style={styles.infoValue}>{patientRecord?.medicalHistory?.chronicConditions ?? 'None reported'}</Text>
              </View>
              <View style={styles.infoBlock}>
                <Text style={styles.infoLabel}>Current Medications</Text>
                <Text style={styles.infoValue}>{patientRecord?.medicalHistory?.currentMedications ?? 'None reported'}</Text>
              </View>
              <View style={styles.infoBlock}>
                <Text style={styles.infoLabel}>Previous Abnormal Tests</Text>
                <Text style={styles.infoValue}>{patientRecord?.medicalHistory?.previousAbnormalTests ?? 'None reported'}</Text>
              </View>
              <View style={styles.infoBlockFull}>
                <Text style={styles.infoLabel}>Previous Surgeries</Text>
                <Text style={styles.infoValue}>{patientRecord?.medicalHistory?.previousSurgeries ?? 'None reported'}</Text>
              </View>
            </View>
          </FormCard>

          <FormCard>
            <Text style={styles.sectionTitle}>Test Details</Text>
            <View style={styles.detailGrid}>
              <TextInputField label="Test Name" value={tests} editable={false} />
              <TextInputField label="Specimen Type" value={specimenType} editable={false} />
              <TextInputField label="Required Volume" value="3 ml" editable={false} />
              <TextInputField label="Container Type" value="EDTA Tube (Purple)" editable={false} />
              <TextInputField label="Special Instructions" value="Mix gently after collection" editable={false} />
            </View>
          </FormCard>

          <FormCard>
            <Text style={styles.sectionTitle}>Sample Collection Form</Text>
            <View style={styles.formGrid}>
              <SelectField label="Specimen Type" value={specimenType} onPress={() => setShowSpecimenPicker(true)} />
              <SelectField label="Collection Site" value={collectionSite} onPress={() => setShowSitePicker(true)} />
              <SelectField label="Collection Method" value={collectionMethod} onPress={() => setShowMethodPicker(true)} />
              <TextInputField label="Sample Volume (ml)" value={volume} onChangeText={setVolume} />
              <TextInputField label="Number of Tubes" value={tubes} onChangeText={setTubes} />
              <TextInputField label="Collection Date & Time" value={collectedAt} editable={false} />
            </View>
          </FormCard>

          <FormCard>
            <Text style={styles.sectionTitle}>Barcode & Sample Labeling</Text>
            <View style={styles.barcodeRow}>
              <View style={styles.barcodeMeta}>
                <Text style={styles.infoLabel}>Sample ID</Text>
                <Text style={styles.infoValue}>{sampleId}</Text>
              </View>
              <View style={styles.barcodeMeta}>
                <Text style={styles.infoLabel}>Barcode ID</Text>
                <Text style={styles.infoValue}>{barcodeId}</Text>
              </View>
              <Pressable style={styles.printButton} onPress={() => printLabel(sampleId, barcode)}>
                <Text style={styles.printButtonText}>Print Label</Text>
              </Pressable>
            </View>
          </FormCard>

          <FormCard>
            <Text style={styles.sectionTitle}>Sample Condition</Text>
            <View style={styles.chipRow}>
              {conditionOptions.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setCondition(item)}
                  style={[styles.chip, condition === item && styles.chipActive]}
                >
                  <Text style={[styles.chipText, condition === item && styles.chipTextActive]}>{item}</Text>
                </Pressable>
              ))}
            </View>
            <View style={styles.notesRow}>
              <TextInputField label="Condition Notes" value={conditionNotes} onChangeText={setConditionNotes} />
            </View>
          </FormCard>

          <FormCard>
            <Text style={styles.sectionTitle}>Sample Storage / Destination</Text>
            <View style={styles.formGrid}>
              <SelectField label="Lab Section" value={labSection} onPress={() => setShowSectionPicker(true)} />
              <SelectField label="Storage Temperature" value={storageTemp} onPress={() => setShowStoragePicker(true)} />
            </View>
          </FormCard>

          <FormCard>
            <Text style={styles.sectionTitle}>Attach Files</Text>
            <FileUpload label="Upload File" hint="Photo, PDF, or document" />
          </FormCard>

          <FormCard>
            <Text style={styles.sectionTitle}>Technician Information</Text>
            <View style={styles.detailGrid}>
              <TextInputField label="Technician Name" value="Lab Tech 01" editable={false} />
              <TextInputField label="Technician ID" value="TECH-1004" editable={false} />
              <TextInputField label="Collection Time" value={collectedAt} editable={false} />
            </View>
          </FormCard>

          <View style={styles.actions}>
            <PrimaryButton label="Collect Sample" onPress={handleCollected} />
            <PrimaryButton label="Send to Lab Queue" onPress={handleSendToLab} />
            <Pressable style={styles.cancelButton} onPress={() => router.back()}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.sideColumn}>
          <FormCard>
            <Text style={styles.sectionTitle}>Order Summary</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tests</Text>
              <Text style={styles.summaryValue}>{activeOrder?.tests?.length ?? 1}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Specimens</Text>
              <Text style={styles.summaryValue}>{specimenType}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Priority</Text>
              <Text style={styles.summaryValue}>{priority}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Collection Status</Text>
              <StatusBadge status="samples-waiting" />
            </View>
          </FormCard>

          <FormCard>
            <Text style={styles.sectionTitle}>Processing Reminder</Text>
            <Text style={styles.alertText}>Sample should be processed within 30 minutes.</Text>
          </FormCard>
        </View>
      </View>

      <Modal visible={showSpecimenPicker} transparent animationType="fade" onRequestClose={() => setShowSpecimenPicker(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setShowSpecimenPicker(false)}>
          <Pressable style={styles.modalCard} onPress={() => null}>
            <Text style={styles.modalTitle}>Specimen Type</Text>
            {specimenTypes.map((option) => (
              <Pressable
                key={option}
                style={styles.modalItem}
                onPress={() => {
                  setSpecimenType(option);
                  setShowSpecimenPicker(false);
                }}
              >
                <Text style={styles.modalItemText}>{option}</Text>
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      </Modal>

      <Modal visible={showSitePicker} transparent animationType="fade" onRequestClose={() => setShowSitePicker(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setShowSitePicker(false)}>
          <Pressable style={styles.modalCard} onPress={() => null}>
            <Text style={styles.modalTitle}>Collection Site</Text>
            {collectionSites.map((option) => (
              <Pressable
                key={option}
                style={styles.modalItem}
                onPress={() => {
                  setCollectionSite(option);
                  setShowSitePicker(false);
                }}
              >
                <Text style={styles.modalItemText}>{option}</Text>
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      </Modal>

      <Modal visible={showMethodPicker} transparent animationType="fade" onRequestClose={() => setShowMethodPicker(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setShowMethodPicker(false)}>
          <Pressable style={styles.modalCard} onPress={() => null}>
            <Text style={styles.modalTitle}>Collection Method</Text>
            {collectionMethods.map((option) => (
              <Pressable
                key={option}
                style={styles.modalItem}
                onPress={() => {
                  setCollectionMethod(option);
                  setShowMethodPicker(false);
                }}
              >
                <Text style={styles.modalItemText}>{option}</Text>
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      </Modal>

      <Modal visible={showSectionPicker} transparent animationType="fade" onRequestClose={() => setShowSectionPicker(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setShowSectionPicker(false)}>
          <Pressable style={styles.modalCard} onPress={() => null}>
            <Text style={styles.modalTitle}>Lab Section</Text>
            {labSections.map((option) => (
              <Pressable
                key={option}
                style={styles.modalItem}
                onPress={() => {
                  setLabSection(option);
                  setShowSectionPicker(false);
                }}
              >
                <Text style={styles.modalItemText}>{option}</Text>
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      </Modal>

      <Modal visible={showStoragePicker} transparent animationType="fade" onRequestClose={() => setShowStoragePicker(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setShowStoragePicker(false)}>
          <Pressable style={styles.modalCard} onPress={() => null}>
            <Text style={styles.modalTitle}>Storage Temperature</Text>
            {storageTemps.map((option) => (
              <Pressable
                key={option}
                style={styles.modalItem}
                onPress={() => {
                  setStorageTemp(option);
                  setShowStoragePicker(false);
                }}
              >
                <Text style={styles.modalItemText}>{option}</Text>
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      </Modal>
    </DashboardLayout>
  );
}

const styles = StyleSheet.create({
  pageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.lg,
  },
  mainColumn: {
    flex: 1,
    minWidth: 320,
    gap: theme.spacing.lg,
  },
  sideColumn: {
    width: 280,
    gap: theme.spacing.lg,
  },
  sectionTitle: {
    fontFamily: theme.font.heading,
    fontSize: 16,
    color: theme.colors.ink,
  },
  infoGrid: {
    marginTop: theme.spacing.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
  },
  infoBlock: {
    minWidth: 180,
    flex: 1,
    gap: 4,
  },
  infoBlockFull: {
    width: '100%',
    gap: 4,
  },
  infoLabel: {
    fontFamily: theme.font.body,
    fontSize: 12,
    color: theme.colors.slate,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  infoValue: {
    fontFamily: theme.font.heading,
    fontSize: 14,
    color: theme.colors.ink,
  },
  detailGrid: {
    marginTop: theme.spacing.md,
    gap: theme.spacing.md,
  },
  formGrid: {
    marginTop: theme.spacing.md,
    gap: theme.spacing.md,
  },
  barcodeRow: {
    marginTop: theme.spacing.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
    alignItems: 'center',
  },
  barcodeMeta: {
    minWidth: 140,
    gap: 4,
  },
  printButton: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 10,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.accent,
  },
  printButtonText: {
    fontFamily: theme.font.heading,
    fontSize: 12,
    color: '#F8FAFC',
  },
  chipRow: {
    marginTop: theme.spacing.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  chip: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
  },
  chipActive: {
    backgroundColor: theme.colors.accentSoft,
    borderColor: '#99F6E4',
  },
  chipText: {
    fontFamily: theme.font.body,
    fontSize: 12,
    color: theme.colors.slate,
  },
  chipTextActive: {
    color: theme.colors.ink,
  },
  notesRow: {
    marginTop: theme.spacing.md,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    alignItems: 'center',
  },
  cancelButton: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 10,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  cancelText: {
    fontFamily: theme.font.body,
    fontSize: 12,
    color: theme.colors.ink,
  },
  summaryRow: {
    marginTop: theme.spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryLabel: {
    fontFamily: theme.font.body,
    fontSize: 12,
    color: theme.colors.slate,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  summaryValue: {
    fontFamily: theme.font.heading,
    fontSize: 13,
    color: theme.colors.ink,
  },
  alertText: {
    marginTop: theme.spacing.sm,
    fontFamily: theme.font.body,
    fontSize: 12,
    color: '#B45309',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    padding: theme.spacing.lg,
  },
  modalCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    gap: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  modalTitle: {
    fontFamily: theme.font.heading,
    fontSize: 16,
    color: theme.colors.ink,
  },
  modalItem: {
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  modalItemText: {
    fontFamily: theme.font.body,
    fontSize: 14,
    color: theme.colors.ink,
  },
});
