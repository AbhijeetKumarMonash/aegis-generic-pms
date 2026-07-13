<script setup lang="ts">
import { ref, computed } from 'vue';
import { useClinicalStore } from '../domains/clinical/store/clinicalStore';
import { usePatientsStore } from '../domains/patients/store/patientsStore';
import { useClinicalAgent } from '../domains/clinical/composables/useClinicalAgent';
import DynamicFormBuilder from '../domains/clinical/components/DynamicFormBuilder.vue';
import DynamicRecordViewer from '../domains/clinical/components/DynamicRecordViewer.vue';
import Table from '../components/Table.vue';
import Modal from '../components/Modal.vue';
import { FileText, Plus, Database, Sparkles, Wand2, Eye } from 'lucide-vue-next';
import type { FormFieldSchema, RecordSchema, FieldType } from '../domains/clinical/types';

const clinicalStore = useClinicalStore();
const patientsStore = usePatientsStore();
const { isProcessing, parseClinicalDictation } = useClinicalAgent();

// State managers
const selectedSchemaId = ref('general_consultation');
const selectedPatientId = ref('');
const dictationInput = ref('');

const showFormModal = ref(false);
const showRecordModal = ref(false);
const showSchemaCreatorModal = ref(false);

const activeRecord = ref<any>(null);
const activeRecordSchema = ref<FormFieldSchema[]>([]);
const formModel = ref<Record<string, any>>({});

// Custom schema creator form state
const newSchemaName = ref('');
const newSchemaDesc = ref('');
const newSchemaFields = ref<{ id: string; label: string; type: FieldType; optionsText: string; required: boolean }[]>([]);

const addFieldToNewSchema = () => {
  newSchemaFields.value.push({
    id: '',
    label: '',
    type: 'text',
    optionsText: '',
    required: false
  });
};

const removeFieldFromNewSchema = (idx: number) => {
  newSchemaFields.value.splice(idx, 1);
};

const handleCreateSchema = () => {
  const schemaId = newSchemaName.value.toLowerCase().replace(/[^a-z0-9]/g, '_');
  
  const formattedFields: FormFieldSchema[] = newSchemaFields.value.map(field => {
    let opts = undefined;
    if (field.optionsText && (field.type === 'select' || field.type === 'multi-select')) {
      opts = field.optionsText.split(',').map(o => {
        const parts = o.split(':');
        const label = parts[0]?.trim() || '';
        const value = parts[1]?.trim() || label.toLowerCase().replace(/[^a-z0-9]/g, '_');
        return { label, value };
      });
    }

    return {
      id: field.id.trim(),
      label: field.label.trim(),
      type: field.type,
      options: opts,
      validation: {
        required: field.required,
        errorMessage: field.required ? `${field.label.trim()} is required` : undefined
      }
    };
  });

  const newSchema: RecordSchema = {
    id: schemaId,
    name: newSchemaName.value,
    description: newSchemaDesc.value,
    fields: formattedFields
  };

  clinicalStore.addSchema(newSchema);
  selectedSchemaId.value = schemaId;

  // Reset
  newSchemaName.value = '';
  newSchemaDesc.value = '';
  newSchemaFields.value = [];
  showSchemaCreatorModal.value = false;
};

// Open empty record form
const openRecordIntake = (schemaId: string) => {
  selectedSchemaId.value = schemaId;
  formModel.value = {};
  showFormModal.value = true;
};

// Run simulated AI dictation parsing
const handleAIDictation = async () => {
  if (!dictationInput.value) return;
  const result = await parseClinicalDictation(dictationInput.value, selectedSchemaId.value);
  if (result.success && result.data) {
    formModel.value = {
      ...formModel.value,
      ...result.data
    };
    dictationInput.value = ''; // clear input
  }
};

const handleSaveRecord = (formData: Record<string, any>) => {
  if (!selectedPatientId.value) {
    alert('Please select a patient first');
    return;
  }
  
  clinicalStore.addMedicalRecord(
    selectedPatientId.value,
    selectedSchemaId.value,
    formData,
    {
      source: 'schema-driven-builder',
      ingestionAgent: 'aegis-triage-v1.4'
    }
  );

  showFormModal.value = false;
  selectedPatientId.value = '';
  formModel.value = {};
};

const viewRecordDetail = (record: any) => {
  const schema = clinicalStore.getSchemaById(record.type);
  if (schema) {
    activeRecord.value = record;
    activeRecordSchema.value = schema.fields;
    showRecordModal.value = true;
  }
};

const getPatientName = (id: string) => {
  return patientsStore.getPatientById(id)?.name || 'Unknown';
};

const getSchemaName = (id: string) => {
  return clinicalStore.getSchemaById(id)?.name || id;
};

const recordsHeaders = [
  { key: 'id', label: 'Record ID', class: 'font-mono' },
  { key: 'patientName', label: 'Patient Name' },
  { key: 'type', label: 'Clinical Template' },
  { key: 'createdAt', label: 'Ingested Timestamp' },
  { key: 'actions', label: 'Telemetry Actions', class: 'text-right' }
];

const mappedRecords = computed(() => {
  return clinicalStore.records.map(r => ({
    ...r,
    patientName: getPatientName(r.patientId),
    createdAt: new Date(r.createdAt).toLocaleString()
  }));
});
</script>

<template>
  <div class="space-y-8">
    
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h2 class="text-xl font-bold uppercase tracking-wider text-slate-100">Clinical EMR Schemes</h2>
        <p class="text-xs text-slate-500 mt-1 uppercase tracking-wider">Deploy new diagnostic forms and ingest record streams reactively</p>
      </div>

      <button 
        @click="showSchemaCreatorModal = true"
        class="self-start sm:self-auto px-4 py-2.5 rounded-lg bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold tracking-wide transition-all duration-150 flex items-center space-x-2 shadow-lg shadow-teal-500/10 cursor-pointer text-xs"
      >
        <Plus class="w-4 h-4" />
        <span>Deploy Custom Schema</span>
      </button>
    </div>

    <!-- Active Schema Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div 
        v-for="schema in clinicalStore.schemas" 
        :key="schema.id"
        class="glass-panel p-5 rounded-xl border border-slate-800/80 hover:border-teal-500/40 transition-all duration-300 flex flex-col justify-between"
      >
        <div>
          <div class="flex items-center space-x-2">
            <FileText class="w-5 h-5 text-teal-400" />
            <h4 class="text-sm font-bold text-slate-200">{{ schema.name }}</h4>
          </div>
          <p class="text-xs text-slate-400 mt-2 leading-relaxed">{{ schema.description }}</p>
          <span class="inline-block mt-3 text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider">
            Fields: {{ schema.fields.length }} parameters
          </span>
        </div>

        <button 
          @click="openRecordIntake(schema.id)"
          class="mt-4 w-full py-2 bg-slate-950 hover:bg-teal-500 hover:text-slate-950 border border-slate-800 hover:border-teal-500 font-bold text-xs text-teal-400 rounded-lg transition-all cursor-pointer"
        >
          Intake Record
        </button>
      </div>
    </div>

    <!-- Timeline of EMR Records -->
    <div class="space-y-4">
      <h3 class="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center">
        <Database class="w-4 h-4 mr-2 text-teal-400" />
        Decentralized Clinical EMR Database
      </h3>

      <Table :headers="recordsHeaders" :items="mappedRecords" empty-message="No medical records indexed.">
        <template #cell(type)="{ value }">
          <span class="text-xs font-semibold px-2 py-0.5 rounded border border-teal-500/10 bg-teal-500/5 text-teal-400">
            {{ getSchemaName(value) }}
          </span>
        </template>
        <template #cell(actions)="{ item }">
          <div class="flex justify-end items-center">
            <button 
              @click="viewRecordDetail(item)"
              class="px-3 py-1.5 rounded bg-slate-900 border border-slate-800 text-teal-400 hover:border-teal-500 transition-all font-bold text-xs flex items-center space-x-1 cursor-pointer"
            >
              <Eye class="w-3.5 h-3.5" />
              <span>Inspect record</span>
            </button>
          </div>
        </template>
      </Table>
    </div>

    <!-- Modal: Intake Form Builder (with Copilot dictation) -->
    <Modal :show="showFormModal" :title="`EMR Intake: ${getSchemaName(selectedSchemaId)}`" @close="showFormModal = false">
      <div class="space-y-6">
        
        <!-- Patient selector -->
        <div class="flex flex-col space-y-1.5 p-4 bg-slate-950/40 border border-slate-800/80 rounded-xl">
          <label class="text-xs font-semibold text-slate-400">Associate Patient Telemetry File *</label>
          <select 
            required 
            v-model="selectedPatientId" 
            class="px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-teal-500 cursor-pointer"
          >
            <option value="" disabled>Select patient...</option>
            <option v-for="p in patientsStore.patients" :key="p.id" :value="p.id">
              {{ p.name }} (ID: {{ p.id }})
            </option>
          </select>
        </div>

        <!-- AI Assistant Dictation Box -->
        <div class="flex flex-col space-y-2 p-4 border border-teal-500/20 bg-teal-500/5 rounded-xl">
          <label class="text-xs font-bold text-teal-400 flex items-center">
            <Sparkles class="w-3.5 h-3.5 mr-1.5" />
            AI Dictation Autocomplete Hook
          </label>
          <p class="text-[10px] text-slate-400 leading-normal mb-1">Paste unstructured medical notes, patient complaints, or vitals. The AI Agent will parse this data and dynamically map it directly to the EMR inputs below.</p>
          <div class="flex space-x-2">
            <textarea 
              v-model="dictationInput" 
              placeholder="e.g. Patient complains of severe sinus pressure for 3 days. Recommend follow up." 
              rows="2"
              class="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-teal-500 resize-none font-sans"
            />
            <button 
              type="button" 
              @click="handleAIDictation"
              :disabled="!dictationInput || isProcessing"
              class="px-4 bg-teal-500 disabled:bg-slate-800 text-slate-950 font-bold rounded-lg text-xs hover:bg-teal-600 transition-colors flex flex-col items-center justify-center space-y-1 cursor-pointer shrink-0"
            >
              <Wand2 class="w-4 h-4" />
              <span>Parse</span>
            </button>
          </div>
        </div>

        <div class="border-t border-slate-800 pt-4">
          <h5 class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Core Schema Parameters</h5>
          <!-- Form Builder Component -->
          <DynamicFormBuilder 
            v-if="clinicalStore.getSchemaById(selectedSchemaId)" 
            :schema="clinicalStore.getSchemaById(selectedSchemaId)!.fields"
            v-model="formModel"
            @submit="handleSaveRecord"
          />
        </div>
      </div>
    </Modal>

    <!-- Modal: Inspect Record Details -->
    <Modal :show="showRecordModal" title="EMR Record inspector" @close="showRecordModal = false">
      <div v-if="activeRecord" class="space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-800/80 pb-3">
          <div>
            <h4 class="text-sm font-bold text-slate-200">Record ID: {{ activeRecord.id }}</h4>
            <p class="text-xs text-slate-400 mt-1">Associated Patient: {{ getPatientName(activeRecord.patientId) }}</p>
          </div>
          <div class="text-left sm:text-right mt-2 sm:mt-0">
            <span class="text-xs font-mono text-slate-500 block">Logged Time</span>
            <span class="text-xs text-slate-300 font-semibold block mt-0.5">{{ activeRecord.createdAt }}</span>
          </div>
        </div>

        <!-- Dynamic record viewer -->
        <DynamicRecordViewer 
          :schema="activeRecordSchema" 
          :record-data="activeRecord.data"
          :metadata="activeRecord.metadata"
        />

        <div class="flex justify-end pt-4 border-t border-slate-800">
          <button 
            @click="showRecordModal = false"
            class="px-4 py-2 bg-teal-500 text-slate-950 font-bold rounded-lg text-xs hover:bg-teal-600 cursor-pointer"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </Modal>

    <!-- Modal: Deploy Custom Schema -->
    <Modal :show="showSchemaCreatorModal" title="Configure New Diagnostic Schema" @close="showSchemaCreatorModal = false">
      <form @submit.prevent="handleCreateSchema" class="space-y-6">
        <div class="grid grid-cols-1 gap-4">
          <div class="flex flex-col space-y-1.5">
            <label class="text-xs font-semibold text-slate-400">Schema Template Name *</label>
            <input type="text" required placeholder="e.g. Dermatology Assessment" v-model="newSchemaName" class="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-teal-500" />
          </div>
          <div class="flex flex-col space-y-1.5">
            <label class="text-xs font-semibold text-slate-400">Template Description *</label>
            <input type="text" required placeholder="Describe clinical purposes..." v-model="newSchemaDesc" class="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-teal-500" />
          </div>
        </div>

        <div class="flex items-center justify-between border-b border-slate-800/80 pb-2 mt-6">
          <h4 class="text-xs font-bold uppercase tracking-wider text-teal-400">Configure Parameter Fields</h4>
          <button 
            type="button" 
            @click="addFieldToNewSchema"
            class="px-2 py-1 rounded bg-slate-900 border border-slate-800 hover:border-teal-500 text-teal-400 font-bold text-[10px] flex items-center space-x-1 cursor-pointer"
          >
            <Plus class="w-3.5 h-3.5" />
            <span>Add Field</span>
          </button>
        </div>

        <div class="space-y-4">
          <div 
            v-for="(field, idx) in newSchemaFields" 
            :key="idx" 
            class="p-4 border border-slate-800 bg-slate-950/40 rounded-xl space-y-3 animate-fade-in relative"
          >
            <button 
              type="button" 
              @click="removeFieldFromNewSchema(idx)"
              class="absolute right-3 top-3 p-1 text-slate-500 hover:text-rose-500 transition-colors"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div class="flex flex-col space-y-1">
                <label class="text-[10px] font-semibold text-slate-500">Field ID *</label>
                <input type="text" required placeholder="e.g. lesion_size" v-model="field.id" class="px-2 py-1.5 bg-slate-900 border border-slate-800 rounded text-xs text-slate-200 focus:outline-none" />
              </div>
              <div class="flex flex-col space-y-1">
                <label class="text-[10px] font-semibold text-slate-500">Field Label *</label>
                <input type="text" required placeholder="e.g. Lesion Diameter (mm)" v-model="field.label" class="px-2 py-1.5 bg-slate-900 border border-slate-800 rounded text-xs text-slate-200 focus:outline-none" />
              </div>
              <div class="flex flex-col space-y-1">
                <label class="text-[10px] font-semibold text-slate-500">Field Type *</label>
                <select v-model="field.type" class="px-2 py-1.5 bg-slate-900 border border-slate-800 rounded text-xs text-slate-200 focus:outline-none">
                  <option value="text">Short Text</option>
                  <option value="number">Number</option>
                  <option value="select">Dropdown Select</option>
                  <option value="multi-select">Multi-select Chips</option>
                  <option value="date">Date</option>
                  <option value="textarea">Paragraph Text</option>
                  <option value="checkbox">Yes/No Checkbox</option>
                </select>
              </div>
            </div>

            <!-- Options textbox (visible only for selects) -->
            <div 
              v-if="field.type === 'select' || field.type === 'multi-select'" 
              class="flex flex-col space-y-1 animate-fade-in"
            >
              <label class="text-[10px] font-semibold text-slate-500">Select Options (comma-separated, format: "Label:value" or just "Label")</label>
              <input type="text" required placeholder="e.g. Clear:clear, Anomalous:anomalous, Critical:critical" v-model="field.optionsText" class="px-2 py-1.5 bg-slate-900 border border-slate-800 rounded text-xs text-slate-200 focus:outline-none" />
            </div>

            <div class="flex items-center space-x-2 pt-1">
              <input type="checkbox" :id="`req_${idx}`" v-model="field.required" class="w-3.5 h-3.5 accent-teal-500 rounded border-slate-800 cursor-pointer" />
              <label :for="`req_${idx}`" class="text-xs text-slate-400 select-none cursor-pointer">Mark this field as mandatory / required</label>
            </div>
          </div>

          <p v-if="newSchemaFields.length === 0" class="text-[11px] text-slate-500 italic text-center py-4">Click "Add Field" above to configure schema layout.</p>
        </div>

        <div class="flex justify-end space-x-2 pt-4 border-t border-slate-800">
          <button 
            type="button" 
            @click="showSchemaCreatorModal = false"
            class="px-4 py-2 bg-slate-900 border border-slate-800 text-slate-300 font-bold rounded-lg text-xs hover:text-slate-100"
          >
            Cancel
          </button>
          <button 
            type="submit" 
            :disabled="newSchemaFields.length === 0"
            class="px-5 py-2 bg-teal-500 disabled:bg-slate-800 text-slate-950 font-bold rounded-lg text-xs hover:bg-teal-600 shadow-md shadow-teal-500/10 cursor-pointer"
          >
            Deploy Schema
          </button>
        </div>
      </form>
    </Modal>
  </div>
</template>
