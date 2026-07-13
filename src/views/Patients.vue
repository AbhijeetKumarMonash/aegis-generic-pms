<script setup lang="ts">
import { ref } from 'vue';
import { usePatientsStore } from '../domains/patients/store/patientsStore';
import Table from '../components/Table.vue';
import Modal from '../components/Modal.vue';
import { Plus, UserPlus, Search, Info } from 'lucide-vue-next';
import type { Patient } from '../domains/patients/types';

const patientsStore = usePatientsStore();

const searchQuery = ref('');
const showAddModal = ref(false);
const showDetailModal = ref(false);
const selectedPatient = ref<Patient | null>(null);

// Form Fields for new patient registration
const formName = ref('');
const formEmail = ref('');
const formPhone = ref('');
const formDob = ref('');
const formGender = ref<'male' | 'female' | 'other'>('male');
const formBloodType = ref('');
const formAllergies = ref('');
const formEmergencyContact = ref('');
const formRiskFactor = ref('');
const formPriorityScore = ref(50);

// Key/Value dynamic metadata fields
const customMetadata = ref<{ key: string; value: string }[]>([]);

const addMetadataField = () => {
  customMetadata.value.push({ key: '', value: '' });
};

const removeMetadataField = (idx: number) => {
  customMetadata.value.splice(idx, 1);
};

const headers = [
  { key: 'id', label: 'Patient ID', class: 'font-mono' },
  { key: 'name', label: 'Full Name' },
  { key: 'email', label: 'Email Contact' },
  { key: 'phone', label: 'Phone Number' },
  { key: 'bloodType', label: 'Blood Group', class: 'text-center' },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: 'Telemetry Actions', class: 'text-right' }
];

const filteredPatients = ref<Patient[]>(patientsStore.patients);

// Simple manual search filtering
const handleSearch = () => {
  const query = searchQuery.value.toLowerCase().trim();
  if (!query) {
    filteredPatients.value = patientsStore.patients;
    return;
  }
  filteredPatients.value = patientsStore.patients.filter(p => 
    p.name.toLowerCase().includes(query) || 
    p.id.toLowerCase().includes(query) || 
    p.email.toLowerCase().includes(query)
  );
};

const openDetails = (patient: Patient) => {
  selectedPatient.value = patient;
  showDetailModal.value = true;
};

const handleRegisterPatient = () => {
  // Convert allergies comma list to string[]
  const allergyList = formAllergies.value
    ? formAllergies.value.split(',').map(s => s.trim()).filter(Boolean)
    : [];

  // Convert custom metadata array to Record<string, any>
  const meta: Record<string, any> = {
    bloodType: formBloodType.value || 'Unknown',
    allergies: allergyList,
    emergencyContact: formEmergencyContact.value,
    riskFactor: formRiskFactor.value || 'Standard Risk',
    aiPriorityScore: Number(formPriorityScore.value)
  };

  customMetadata.value.forEach(item => {
    if (item.key.trim()) {
      meta[item.key.trim()] = item.value.trim();
    }
  });

  patientsStore.addPatient({
    name: formName.value,
    email: formEmail.value,
    phone: formPhone.value,
    dob: formDob.value,
    gender: formGender.value,
    metadata: meta,
    status: 'active'
  });

  // Reset form
  formName.value = '';
  formEmail.value = '';
  formPhone.value = '';
  formDob.value = '';
  formGender.value = 'male';
  formBloodType.value = '';
  formAllergies.value = '';
  formEmergencyContact.value = '';
  formRiskFactor.value = '';
  formPriorityScore.value = 50;
  customMetadata.value = [];

  showAddModal.value = false;
  handleSearch(); // refresh
};
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h2 class="text-xl font-bold uppercase tracking-wider text-slate-100">Patient Directory</h2>
        <p class="text-xs text-slate-500 mt-1 uppercase tracking-wider">Configure demographic indices and custom core schemas</p>
      </div>

      <button 
        @click="showAddModal = true"
        class="self-start sm:self-auto px-4 py-2.5 rounded-lg bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold tracking-wide transition-all duration-150 flex items-center space-x-2 shadow-lg shadow-teal-500/10 cursor-pointer text-xs"
      >
        <UserPlus class="w-4 h-4" />
        <span>Register Patient</span>
      </button>
    </div>

    <!-- Search / Filter bar -->
    <div class="flex items-center space-x-4 bg-slate-900/40 p-4 rounded-xl border border-slate-800/80">
      <div class="relative flex-1">
        <Search class="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input 
          type="text" 
          placeholder="Query name, id, or email telemetry..."
          v-model="searchQuery"
          @input="handleSearch"
          class="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-teal-500 transition-colors"
        />
      </div>
    </div>

    <!-- Data Table -->
    <Table 
      :headers="headers" 
      :items="filteredPatients" 
      empty-message="No registered patients found matching criteria."
    >
      <!-- Blood Type column -->
      <template #cell(bloodType)="{ item }">
        <span class="font-bold text-xs px-2.5 py-0.5 rounded border border-slate-700 bg-slate-800/80 text-slate-200">
          {{ item.metadata.bloodType || 'N/A' }}
        </span>
      </template>

      <!-- Status Column -->
      <template #cell(status)="{ value }">
        <span 
          :class="[
            value === 'active' 
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
              : 'bg-slate-800 text-slate-400 border-slate-700',
            'px-2.5 py-0.5 rounded border text-[11px] font-semibold uppercase'
          ]"
        >
          {{ value }}
        </span>
      </template>

      <!-- Actions Column -->
      <template #cell(actions)="{ item }">
        <div class="flex justify-end items-center">
          <button 
            @click="openDetails(item)"
            class="px-3 py-1.5 rounded bg-slate-900 border border-slate-800 text-teal-400 hover:border-teal-500 transition-all font-bold text-xs flex items-center space-x-1 cursor-pointer"
          >
            <Info class="w-3.5 h-3.5" />
            <span>Profile telemetry</span>
          </button>
        </div>
      </template>
    </Table>

    <!-- Modal: Register Patient -->
    <Modal :show="showAddModal" title="Intake Form: New Patient Profile" @close="showAddModal = false">
      <form @submit.prevent="handleRegisterPatient" class="space-y-6">
        
        <!-- Section: Demographics -->
        <h4 class="text-xs font-bold uppercase tracking-wider text-teal-400 border-b border-slate-800/80 pb-2">Core Demographics</h4>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="flex flex-col space-y-1.5">
            <label class="text-xs font-semibold text-slate-400">Full Name *</label>
            <input type="text" required v-model="formName" class="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-teal-500" />
          </div>
          <div class="flex flex-col space-y-1.5">
            <label class="text-xs font-semibold text-slate-400">Email Address *</label>
            <input type="email" required v-model="formEmail" class="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-teal-500" />
          </div>
          <div class="flex flex-col space-y-1.5">
            <label class="text-xs font-semibold text-slate-400">Phone Telemetry *</label>
            <input type="text" required placeholder="+91 98765 43210" v-model="formPhone" class="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-teal-500" />
          </div>
          <div class="flex flex-col space-y-1.5">
            <label class="text-xs font-semibold text-slate-400">Date of Birth *</label>
            <input type="date" required v-model="formDob" class="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-teal-500" />
          </div>
          <div class="flex flex-col space-y-1.5">
            <label class="text-xs font-semibold text-slate-400">Biological Sex *</label>
            <select v-model="formGender" class="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-teal-500">
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div class="flex flex-col space-y-1.5">
            <label class="text-xs font-semibold text-slate-400">Blood Group</label>
            <input type="text" placeholder="e.g. O+" v-model="formBloodType" class="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-teal-500" />
          </div>
        </div>

        <!-- Section: Initial Medical Attributes -->
        <h4 class="text-xs font-bold uppercase tracking-wider text-teal-400 border-b border-slate-800/80 pb-2 mt-6">Telemetry & Risk Profiles</h4>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="flex flex-col space-y-1.5">
            <label class="text-xs font-semibold text-slate-400">Allergies (comma-separated)</label>
            <input type="text" placeholder="e.g. Penicillin, Sulfa" v-model="formAllergies" class="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-teal-500" />
          </div>
          <div class="flex flex-col space-y-1.5">
            <label class="text-xs font-semibold text-slate-400">Emergency Contact</label>
            <input type="text" placeholder="e.g. Pooja Sharma (+91 98765 43211)" v-model="formEmergencyContact" class="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-teal-500" />
          </div>
          <div class="flex flex-col space-y-1.5 md:col-span-2">
            <label class="text-xs font-semibold text-slate-400">Primary Risk Classification</label>
            <input type="text" placeholder="e.g. Hypertension, Type-2 Diabetes, Dust Allergy" v-model="formRiskFactor" class="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-teal-500" />
          </div>
          <div class="flex flex-col space-y-1.5 md:col-span-2">
            <label class="text-xs font-semibold text-slate-400">AI Priority Score (0-100) : {{ formPriorityScore }}</label>
            <input type="range" min="0" max="100" v-model="formPriorityScore" class="w-full h-1.5 bg-slate-950 border border-slate-800 rounded-lg appearance-none cursor-pointer accent-teal-500" />
          </div>
        </div>

        <!-- Section: Dynamic Custom Fields (Metadata Fallback) -->
        <div class="flex items-center justify-between mt-6 border-b border-slate-800/80 pb-2">
          <h4 class="text-xs font-bold uppercase tracking-wider text-teal-400">Dynamic Metadata Fallback</h4>
          <button 
            type="button" 
            @click="addMetadataField"
            class="px-2 py-1 rounded bg-slate-900 border border-slate-800 hover:border-teal-500 text-teal-400 font-bold text-[10px] flex items-center space-x-1 cursor-pointer"
          >
            <Plus class="w-3.5 h-3.5" />
            <span>Add Custom Field</span>
          </button>
        </div>

        <div class="space-y-3">
          <div v-for="(item, idx) in customMetadata" :key="idx" class="flex items-center space-x-2 animate-fade-in">
            <input type="text" placeholder="Key (e.g. insuranceProvider)" v-model="item.key" class="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-teal-500" />
            <input type="text" placeholder="Value (e.g. Shield Corp)" v-model="item.value" class="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-teal-500" />
            <button 
              type="button" 
              @click="removeMetadataField(idx)"
              class="p-2 text-rose-500 border border-slate-800 rounded-lg hover:border-rose-500 transition-colors"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
          <p v-if="customMetadata.length === 0" class="text-[11px] text-slate-500 italic">No custom metadata attributes attached yet.</p>
        </div>

        <!-- Submit Button -->
        <div class="flex justify-end space-x-2 pt-4 border-t border-slate-800">
          <button 
            type="button" 
            @click="showAddModal = false"
            class="px-4 py-2 bg-slate-900 border border-slate-800 text-slate-300 font-bold rounded-lg text-xs hover:text-slate-100"
          >
            Cancel
          </button>
          <button 
            type="submit" 
            class="px-5 py-2 bg-teal-500 text-slate-950 font-bold rounded-lg text-xs hover:bg-teal-600 shadow-md shadow-teal-500/10"
          >
            Register Patient
          </button>
        </div>
      </form>
    </Modal>

    <!-- Modal: View Profile Telemetry -->
    <Modal :show="showDetailModal" title="Patient Telemetry profile" @close="showDetailModal = false">
      <div v-if="selectedPatient" class="space-y-6">
        <div class="flex items-center space-x-4">
          <div class="w-14 h-14 rounded-full bg-gradient-to-tr from-teal-500 to-blue-500 flex items-center justify-center text-slate-950 font-black text-xl">
            {{ selectedPatient.name.split(' ').map(n => n[0]).join('') }}
          </div>
          <div>
            <h3 class="text-base font-bold text-slate-200">{{ selectedPatient.name }}</h3>
            <p class="text-xs text-slate-400 mt-0.5">ID: {{ selectedPatient.id }} | Registered: {{ new Date(selectedPatient.createdAt).toLocaleDateString() }}</p>
          </div>
        </div>

        <!-- Demographics table details -->
        <div class="grid grid-cols-2 gap-4 bg-slate-950/40 p-4 rounded-xl border border-slate-800/80 text-xs">
          <div>
            <span class="text-slate-500 font-semibold uppercase block">Email Address</span>
            <span class="text-slate-200 mt-0.5 block">{{ selectedPatient.email }}</span>
          </div>
          <div>
            <span class="text-slate-500 font-semibold uppercase block">Phone Telemetry</span>
            <span class="text-slate-200 mt-0.5 block">{{ selectedPatient.phone }}</span>
          </div>
          <div>
            <span class="text-slate-500 font-semibold uppercase block">Date of Birth</span>
            <span class="text-slate-200 mt-0.5 block">{{ selectedPatient.dob }}</span>
          </div>
          <div>
            <span class="text-slate-500 font-semibold uppercase block">Biological Sex</span>
            <span class="text-slate-200 mt-0.5 block capitalize">{{ selectedPatient.gender }}</span>
          </div>
        </div>

        <!-- Metadata Fallback list -->
        <div>
          <h4 class="text-xs font-bold uppercase tracking-wider text-teal-400 border-b border-slate-800/80 pb-2 mb-3">Extensible Telemetry Metadata</h4>
          <div class="glass-card rounded-lg overflow-hidden border border-slate-800">
            <table class="w-full text-left text-xs border-collapse">
              <thead>
                <tr class="bg-slate-900/60 border-b border-slate-800 text-slate-400 uppercase font-semibold">
                  <th class="px-4 py-3">Metadata Index Key</th>
                  <th class="px-4 py-3">Registered Value</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-800/50 text-slate-300">
                <tr v-for="(val, key) in selectedPatient.metadata" :key="key" class="hover:bg-slate-900/30 transition-colors">
                  <td class="px-4 py-2.5 font-mono text-slate-400">{{ key }}</td>
                  <td class="px-4 py-2.5">
                    <span v-if="Array.isArray(val)" class="flex flex-wrap gap-1">
                      <span v-for="v in val" :key="v" class="px-1.5 py-0.5 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded font-medium text-[10px]">
                        {{ v }}
                      </span>
                    </span>
                    <span v-else>{{ val }}</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Footer actions -->
        <div class="flex justify-end pt-4 border-t border-slate-800">
          <button 
            @click="showDetailModal = false"
            class="px-4 py-2 bg-teal-500 text-slate-950 font-bold rounded-lg text-xs hover:bg-teal-600 cursor-pointer"
          >
            Close Telemetry
          </button>
        </div>
      </div>
    </Modal>
  </div>
</template>
