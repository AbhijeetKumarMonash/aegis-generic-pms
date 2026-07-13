import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { Patient } from '../types';

export const usePatientsStore = defineStore('patients', () => {
  const patients = ref<Patient[]>([
    {
      id: 'PT-9042',
      name: 'Aarav Sharma',
      email: 'aarav.sharma@gmail.com',
      phone: '+91 98765 43210',
      dob: '1985-11-10',
      gender: 'male',
      status: 'active',
      createdAt: '2026-01-15T08:00:00Z',
      updatedAt: '2026-07-12T14:30:00Z',
      metadata: {
        bloodType: 'O-positive',
        allergies: ['Sulfa Drugs'],
        emergencyContact: 'Pooja Sharma (+91 98765 43211)',
        riskFactor: 'Hypertension, High Sodium Diet',
        aiPriorityScore: 78
      }
    },
    {
      id: 'PT-1039',
      name: 'Sunita Devi',
      email: 'sunita.devi@outlook.com',
      phone: '+91 87654 32109',
      dob: '1979-04-18',
      gender: 'female',
      status: 'active',
      createdAt: '2026-03-01T10:15:00Z',
      updatedAt: '2026-06-20T09:00:00Z',
      metadata: {
        bloodType: 'A-positive',
        allergies: ['Dust', 'Pollens'],
        emergencyContact: 'Ramesh Devi (+91 87654 32108)',
        riskFactor: 'Type-2 Diabetes, Sedentary Lifestyle',
        aiPriorityScore: 65
      }
    },
    {
      id: 'PT-4482',
      name: 'Amit Patel',
      email: 'amit.patel@yahoo.co.in',
      phone: '+91 76543 21098',
      dob: '1992-10-14',
      gender: 'male',
      status: 'active',
      createdAt: '2026-04-20T11:00:00Z',
      updatedAt: '2026-07-10T16:45:00Z',
      metadata: {
        bloodType: 'B-positive',
        allergies: ['Penicillin'],
        emergencyContact: 'Meera Patel (+91 76543 21097)',
        riskFactor: 'Asthma, Dust Sensitivity',
        aiPriorityScore: 55
      }
    },
    {
      id: 'PT-5521',
      name: 'Rajesh Rao',
      email: 'rajesh.rao@isro.gov.in',
      phone: '+91 99887 76655',
      dob: '1969-12-18',
      gender: 'male',
      status: 'active',
      createdAt: '2026-02-10T09:30:00Z',
      updatedAt: '2026-07-13T19:22:00Z',
      metadata: {
        bloodType: 'AB-positive',
        allergies: [],
        emergencyContact: 'Suresh Rao (+91 99887 76654)',
        riskFactor: 'High Stress, Cardiac Fluctuations',
        aiPriorityScore: 92
      }
    }
  ]);

  const activePatients = computed(() => {
    return patients.value.filter(p => p.status === 'active');
  });

  const getPatientById = (id: string) => {
    return patients.value.find(p => p.id === id);
  };

  const addPatient = (patient: Omit<Patient, 'id' | 'createdAt' | 'updatedAt'>) => {
    const id = `PT-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date().toISOString();
    const newPatient: Patient = {
      ...patient,
      id,
      createdAt: now,
      updatedAt: now
    };
    patients.value.unshift(newPatient);
    return newPatient;
  };

  const updatePatient = (id: string, updates: Partial<Patient>) => {
    const idx = patients.value.findIndex(p => p.id === id);
    if (idx !== -1) {
      patients.value[idx] = {
        ...patients.value[idx],
        ...updates,
        updatedAt: new Date().toISOString()
      };
      return patients.value[idx];
    }
    return null;
  };

  const updatePatientMetadata = (id: string, metadataUpdates: Record<string, any>) => {
    const idx = patients.value.findIndex(p => p.id === id);
    if (idx !== -1) {
      patients.value[idx].metadata = {
        ...patients.value[idx].metadata,
        ...metadataUpdates
      };
      patients.value[idx].updatedAt = new Date().toISOString();
      return patients.value[idx];
    }
    return null;
  };

  return {
    patients,
    activePatients,
    getPatientById,
    addPatient,
    updatePatient,
    updatePatientMetadata
  };
});
