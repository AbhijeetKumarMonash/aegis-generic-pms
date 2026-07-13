import { ref } from 'vue';
import { useClinicalStore } from '../store/clinicalStore';
import { usePatientsStore } from '../../patients/store/patientsStore';

export const useClinicalAgent = () => {
  const isProcessing = ref(false);
  const agentOutput = ref<string>('');

  const clinicalStore = useClinicalStore();
  const patientsStore = usePatientsStore();

  // Agentic Hook 1: Automatically generate a clinical patient summary from metadata and EMR history
  const generateClinicalSummary = async (patientId: string) => {
    isProcessing.value = true;
    agentOutput.value = 'Agentic AI is retrieving EMR telemetry files...';
    
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    const patient = patientsStore.getPatientById(patientId);
    const records = clinicalStore.getRecordsByPatientId(patientId);
    
    if (!patient) {
      isProcessing.value = false;
      return 'Error: Patient not found.';
    }

    agentOutput.value = `Analyzing ${records.length} EMR files and active metadata...`;
    await new Promise((resolve) => setTimeout(resolve, 1000));

    let summary = `### Agentic AI Triage Summary for ${patient.name}\n\n`;
    
    // Core summary from patient metadata
    summary += `**Risk Profile:** ${patient.metadata.riskFactor || 'No immediate risks identified.'}\n`;
    summary += `**Allergies:** ${patient.metadata.allergies?.join(', ') || 'No known drug allergies.'}\n`;
    summary += `**Priority Score (AI Triage):** ${patient.metadata.aiPriorityScore || 'Unranked'}/100\n\n`;

    // Clinical Records integration
    if (records.length > 0) {
      summary += `#### Recent EMR Integrations:\n`;
      records.forEach((rec) => {
        const dateStr = new Date(rec.createdAt).toLocaleDateString();
        summary += `- **[${dateStr}] Consultation:**\n`;
        if (rec.type === 'general_consultation') {
          summary += `  - *Diagnosis:* ${rec.data.diagnosis}\n`;
          summary += `  - *Symptoms:* ${rec.data.symptoms}\n`;
        } else if (rec.type === 'cardiology_panel') {
          summary += `  - *EKG Output:* ${rec.data.ekg_findings}\n`;
          summary += `  - *Blood Pressure:* ${rec.data.systolic_bp}/${rec.data.diastolic_bp} mmHg (Heart Rate: ${rec.data.heart_rate} BPM)\n`;
        }
        
        // AI annotations if any
        if (rec.metadata?.aiGeneratedSummary) {
          summary += `  - *AI Insight:* ${rec.metadata.aiGeneratedSummary}\n`;
        }
      });
    } else {
      summary += `*No recent clinical consultations in logs. System recommends immediate baseline vitals capture.*`;
    }

    isProcessing.value = false;
    agentOutput.value = summary;
    return summary;
  };

  // Agentic Hook 2: Ingest unstructured text data (e.g. from chatbot/dictation) and map it to a record schema
  const parseClinicalDictation = async (dictationText: string, schemaId: string) => {
    isProcessing.value = true;
    agentOutput.value = `AI Parsing dictation text against schema: ${schemaId}...`;
    
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const schema = clinicalStore.getSchemaById(schemaId);
    if (!schema) {
      isProcessing.value = false;
      return { success: false, data: null, error: 'Schema not found' };
    }

    // Smart simulated parsing logic mapping dictation to schema fields
    const parsedData: Record<string, any> = {};
    const textLower = dictationText.toLowerCase();

    if (schemaId === 'general_consultation') {
      parsedData.symptoms = dictationText; // full text
      
      // Look for diagnostic words
      if (textLower.includes('cold') || textLower.includes('flu') || textLower.includes('fever')) {
        parsedData.diagnosis = 'Acute Influenza / Viral Illness';
        parsedData.triage_level = 'medium';
        parsedData.prescribed_meds = ['ibuprofen'];
      } else if (textLower.includes('cough') || textLower.includes('sinus')) {
        parsedData.diagnosis = 'Acute Sinus Infection';
        parsedData.triage_level = 'low';
        parsedData.prescribed_meds = ['amoxicillin'];
      } else {
        parsedData.diagnosis = 'Routine Observation';
        parsedData.triage_level = 'low';
        parsedData.prescribed_meds = [];
      }
      parsedData.follow_up_needed = textLower.includes('follow up') || textLower.includes('return');
    } else if (schemaId === 'cardiology_panel') {
      // Find numbers in text
      const numbers = dictationText.match(/\d+/g)?.map(Number) || [];
      parsedData.systolic_bp = numbers[0] || 120;
      parsedData.diastolic_bp = numbers[1] || 80;
      parsedData.heart_rate = numbers[2] || 72;
      
      if (textLower.includes('afib') || textLower.includes('atrial')) {
        parsedData.ekg_findings = 'afib';
      } else if (textLower.includes('gamma') || textLower.includes('hulk')) {
        parsedData.ekg_findings = 'gamma_wave';
      } else {
        parsedData.ekg_findings = 'nsr';
      }
      parsedData.cardio_notes = dictationText;
    }

    isProcessing.value = false;
    agentOutput.value = `Dictation parsed successfully.`;
    return { success: true, data: parsedData, error: null };
  };

  return {
    isProcessing,
    agentOutput,
    generateClinicalSummary,
    parseClinicalDictation
  };
};
