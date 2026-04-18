import React, { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';

type MedicalSummary = {
  allergies: string;
  chronicConditions: string;
  currentMedications: string;
  previousSurgeries: string;
};

type Patient = {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  phone: string;
  email?: string;
  address?: string;
  insuranceProvider?: string;
  insurancePolicyNumber?: string;
  insuranceMemberId?: string;
  insuranceExpiry?: string;
  status: 'Active' | 'Pending' | 'Inactive';
  lastVisit: string; // display
  lastVisitDate: string; // ISO date
  lastTest: string;
  medicalHistory?: MedicalSummary;
};

type PatientsState = {
  patients: Patient[];
  addPatient: (patient: Omit<Patient, 'id' | 'lastVisit' | 'lastVisitDate' | 'status' | 'lastTest'> & Partial<Pick<Patient, 'status' | 'lastTest'>>) => void;
  updatePatient: (id: string, updates: Partial<Pick<Patient, 'phone' | 'email' | 'address'>>) => void;
};

const PatientsContext = createContext<PatientsState | undefined>(undefined);

const STORAGE_KEY = 'clinic_patients';

const getTodayISODate = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatDisplayVisitDate = (isoDate: string) => {
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit' }).format(
    new Date(year, month - 1, day),
  );
};

const seedPatients: Patient[] = [
  {
    id: '2844',
    name: 'Amina Hassan',
    age: 32,
    gender: 'Female',
    phone: '+20 10 111 2233',
    insuranceProvider: 'AXA',
    insurancePolicyNumber: 'POL-123456',
    insuranceMemberId: 'MEM-445566',
    insuranceExpiry: '2026-12-31',
    status: 'Active',
    lastVisit: 'Mar 09',
    lastVisitDate: '2026-03-09',
    lastTest: 'CBC',
    medicalHistory: {
      allergies: 'Penicillin',
      chronicConditions: 'Diabetes',
      currentMedications: 'Metformin',
      previousSurgeries: 'None',
    },
  },
  {
    id: '2841',
    name: 'Omar Ali',
    age: 41,
    gender: 'Male',
    phone: '+20 10 222 3344',
    insuranceProvider: 'MetLife',
    insurancePolicyNumber: 'POL-998877',
    insuranceMemberId: 'MEM-102938',
    insuranceExpiry: '2026-08-10',
    status: 'Pending',
    lastVisit: 'Mar 07',
    lastVisitDate: '2026-03-07',
    lastTest: 'Glucose',
    medicalHistory: {
      allergies: 'None reported',
      chronicConditions: 'Hypertension',
      currentMedications: 'Amlodipine',
      previousSurgeries: 'Appendectomy (2018)',
    },
  },
  {
    id: '2812',
    name: 'Lamia Said',
    age: 29,
    gender: 'Female',
    phone: '+20 10 333 4455',
    status: 'Active',
    lastVisit: 'Mar 05',
    lastVisitDate: '2026-03-05',
    lastTest: 'Vitamin D',
    medicalHistory: {
      allergies: 'Latex',
      chronicConditions: 'None reported',
      currentMedications: 'None',
      previousSurgeries: 'None',
    },
  },
  {
    id: '2804',
    name: 'Nour Samir',
    age: 36,
    gender: 'Female',
    phone: '+20 10 444 5566',
    status: 'Inactive',
    lastVisit: 'Mar 01',
    lastVisitDate: '2026-03-01',
    lastTest: 'Lipid Profile',
    medicalHistory: {
      allergies: 'Seafood',
      chronicConditions: 'Hypertension',
      currentMedications: 'Amlodipine',
      previousSurgeries: 'C-section (2016)',
    },
  },
];

export function PatientsProvider({ children }: PropsWithChildren) {
  const [patients, setPatients] = useState<Patient[]>(seedPatients);

  useEffect(() => {
    if (Platform.OS === 'web') {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          const parsed = JSON.parse(stored) as Patient[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setPatients(parsed);
          }
        } catch {
          // ignore
        }
      }
    }
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web') {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
    }
  }, [patients]);

  const addPatient: PatientsState['addPatient'] = (patient) => {
    const id = (Date.now() % 100000).toString().padStart(5, '0');
    const today = getTodayISODate();
    const newPatient: Patient = {
      id,
      name: patient.name,
      age: patient.age,
      gender: patient.gender,
      phone: patient.phone,
      email: patient.email,
      address: patient.address,
      insuranceProvider: patient.insuranceProvider,
      insurancePolicyNumber: patient.insurancePolicyNumber,
      insuranceMemberId: patient.insuranceMemberId,
      insuranceExpiry: patient.insuranceExpiry,
      medicalHistory: patient.medicalHistory,
      status: patient.status ?? 'Pending',
      lastVisit: formatDisplayVisitDate(today),
      lastVisitDate: today,
      lastTest: patient.lastTest ?? 'New Registration',
    };
    setPatients((prev) => [newPatient, ...prev]);
  };

  const updatePatient: PatientsState['updatePatient'] = (id, updates) => {
    setPatients((prev) =>
      prev.map((patient) => (patient.id === id ? { ...patient, ...updates } : patient)),
    );
  };

  const value = useMemo(() => ({ patients, addPatient, updatePatient }), [patients]);

  return React.createElement(PatientsContext.Provider, { value }, children);
}

export function usePatients() {
  const ctx = useContext(PatientsContext);
  if (!ctx) {
    throw new Error('usePatients must be used within PatientsProvider');
  }
  return ctx;
}

export type { Patient, MedicalSummary };
