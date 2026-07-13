import { defineStore } from 'pinia';
import { ref } from 'vue';
import type { RecordSchema, MedicalRecord } from '../types';

export const useClinicalStore = defineStore('clinical', () => {
  // Pre-configured schemas that define dynamic clinical form types
  const schemas = ref<RecordSchema[]>([
    {
      id: 'general_consultation',
      name: 'General Consultation',
      description: 'Standard outpatient consultation record for basic checkups and diagnoses.',
      fields: [
        {
          id: 'symptoms',
          label: 'Chief Complaints / Symptoms',
          type: 'textarea',
          placeholder: 'Describe patient complaints, onset duration, and severity...',
          validation: { required: true, errorMessage: 'Chief complaints are mandatory' }
        },
        {
          id: 'diagnosis',
          label: 'Primary Diagnosis',
          type: 'text',
          placeholder: 'Enter diagnosis (e.g., Acute Sinusitis)',
          validation: { required: true }
        },
        {
          id: 'triage_level',
          label: 'Triage Priority Level',
          type: 'select',
          placeholder: 'Select priority level',
          defaultValue: 'low',
          options: [
            { label: 'Low (Routine care)', value: 'low' },
            { label: 'Medium (Urgent consult)', value: 'medium' },
            { label: 'High (Immediate emergency response)', value: 'high' }
          ],
          validation: { required: true }
        },
        {
          id: 'prescribed_meds',
          label: 'Prescribed Medications',
          type: 'multi-select',
          defaultValue: [],
          options: [
            { label: 'Amoxicillin 500mg', value: 'amoxicillin' },
            { label: 'Ibuprofen 400mg', value: 'ibuprofen' },
            { label: 'Loratadine 10mg', value: 'loratadine' },
            { label: 'Albuterol Inhaler', value: 'albuterol' },
            { label: 'Metformin 850mg', value: 'metformin' }
          ]
        },
        {
          id: 'follow_up_needed',
          label: 'Require Follow-up Checkup?',
          type: 'checkbox',
          defaultValue: false,
          placeholder: 'Schedule follow-up within 14 days'
        }
      ]
    },
    {
      id: 'lab_results',
      name: 'Lab Diagnostics Panel',
      description: 'Structured input for pathology, metabolic profiles, and lab values.',
      fields: [
        {
          id: 'lab_type',
          label: 'Laboratory Test Type',
          type: 'select',
          placeholder: 'Choose panel type',
          options: [
            { label: 'Complete Blood Count (CBC)', value: 'cbc' },
            { label: 'Basic Metabolic Panel (BMP)', value: 'bmp' },
            { label: 'Thyroid Function Panel (TSH)', value: 'tsh' },
            { label: 'Gamma Radiation Concentration', value: 'gamma' }
          ],
          validation: { required: true }
        },
        {
          id: 'test_date',
          label: 'Specimen Collection Date',
          type: 'date',
          validation: { required: true }
        },
        {
          id: 'measurement_value',
          label: 'Result Value (mg/dL or equivalent)',
          type: 'number',
          placeholder: 'Enter numerical output',
          validation: { required: true, min: 0 }
        },
        {
          id: 'interpretation',
          label: 'Pathologist Evaluation Summary',
          type: 'textarea',
          placeholder: 'Describe anomalous elevations, normal ranges, or clinical correlation...'
        },
        {
          id: 'critical_alert',
          label: 'Critical Threshold Alert?',
          type: 'checkbox',
          defaultValue: false,
          placeholder: 'Flag value to medical board immediately'
        }
      ]
    },
    {
      id: 'cardiology_panel',
      name: 'Cardiology Diagnostic Intake',
      description: 'Advanced assessment panel for vitals, blood pressure, and electrocardiogram readings.',
      fields: [
        {
          id: 'systolic_bp',
          label: 'Systolic Blood Pressure (mmHg)',
          type: 'number',
          placeholder: 'e.g. 120',
          validation: { required: true, min: 50, max: 250 }
        },
        {
          id: 'diastolic_bp',
          label: 'Diastolic Blood Pressure (mmHg)',
          type: 'number',
          placeholder: 'e.g. 80',
          validation: { required: true, min: 30, max: 150 }
        },
        {
          id: 'heart_rate',
          label: 'Resting Heart Rate (BPM)',
          type: 'number',
          placeholder: 'e.g. 72',
          validation: { required: true, min: 30, max: 250 }
        },
        {
          id: 'ekg_findings',
          label: 'ECG / EKG Findings',
          type: 'select',
          placeholder: 'Select EKG waveform diagnosis',
          options: [
            { label: 'Normal Sinus Rhythm', value: 'nsr' },
            { label: 'Sinus Tachycardia', value: 'tachycardia' },
            { label: 'Sinus Bradycardia', value: 'bradycardia' },
            { label: 'Atrial Fibrillation (AFib)', value: 'afib' },
            { label: 'Anomalous Gamma Overload Wave', value: 'gamma_wave' }
          ],
          validation: { required: true }
        },
        {
          id: 'cardio_notes',
          label: 'Clinical Cardiology Notes',
          type: 'textarea',
          placeholder: 'Provide recommendations, exercise limits, or pharmaceutical adjustments...'
        }
      ]
    }
  ]);

  // Initial medical records database
  const records = ref<MedicalRecord[]>([
    {
      id: 'REC-3001',
      patientId: 'PT-9042',
      type: 'general_consultation',
      createdAt: '2026-07-12T14:30:00Z',
      updatedAt: '2026-07-12T14:30:00Z',
      data: {
        symptoms: 'Moderate headache, dizziness in morning hours, occasional fatigue.',
        diagnosis: 'Stage 1 Essential Hypertension',
        triage_level: 'medium',
        prescribed_meds: ['ibuprofen'],
        follow_up_needed: true
      },
      metadata: {
        ingestedBy: 'agent-triage-intake',
        aiGeneratedSummary: 'Patient experiencing elevated blood pressure. Recommended low sodium diet, daily monitoring, and lifestyle adjustments.',
        sentimentScore: 0.25
      }
    },
    {
      id: 'REC-3002',
      patientId: 'PT-5521',
      type: 'cardiology_panel',
      createdAt: '2026-07-13T19:22:00Z',
      updatedAt: '2026-07-13T19:22:00Z',
      data: {
        systolic_bp: 155,
        diastolic_bp: 100,
        heart_rate: 98,
        ekg_findings: 'tachycardia',
        cardio_notes: 'Experiencing severe work stress during ISRO satellite project launch prep. Sinus tachycardia noted. Advised complete rest, sodium restriction, and immediate cardiology consult.'
      },
      metadata: {
        alertSent: true,
        alertTarget: 'ISRO Medical Command Centre',
        aiThreatLevel: 'Elevated Tachycardia Warning',
        biologicalTriggerMatched: false
      }
    }
  ]);

  // Actions
  const getSchemaById = (id: string) => {
    return schemas.value.find(s => s.id === id);
  };

  const getRecordsByPatientId = (patientId: string) => {
    return records.value.filter(r => r.patientId === patientId);
  };

  const addMedicalRecord = <T extends Record<string, any> = Record<string, any>>(
    patientId: string, 
    type: string, 
    data: T, 
    metadata: Record<string, any> = {}
  ) => {
    const id = `REC-${Math.floor(3000 + Math.random() * 7000)}`;
    const now = new Date().toISOString();
    const newRecord: MedicalRecord<T> = {
      id,
      patientId,
      type,
      createdAt: now,
      updatedAt: now,
      data,
      metadata: {
        creator: 'clinician-portal',
        ...metadata
      }
    };
    records.value.unshift(newRecord as any);
    return newRecord;
  };

  // Allow dynamic addition of new schemas at runtime (infinite scaling!)
  const addSchema = (schema: RecordSchema) => {
    // Check if schema already exists, if so overwrite, else add
    const idx = schemas.value.findIndex(s => s.id === schema.id);
    if (idx !== -1) {
      schemas.value[idx] = schema;
    } else {
      schemas.value.push(schema);
    }
  };

  return {
    schemas,
    records,
    getSchemaById,
    getRecordsByPatientId,
    addMedicalRecord,
    addSchema
  };
});
