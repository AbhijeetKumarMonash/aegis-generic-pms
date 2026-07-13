<script setup lang="ts">
import { ref, computed } from 'vue';
import { usePatientsStore } from '../domains/patients/store/patientsStore';
import { useAppointmentsStore } from '../domains/appointments/store/appointmentsStore';
import { useBillingStore } from '../domains/billing/store/billingStore';
import { useClinicalAgent } from '../domains/clinical/composables/useClinicalAgent';
import { 
  Users, 
  Calendar, 
  CreditCard, 
  BrainCircuit, 
  Activity, 
  TrendingUp, 
  AlertTriangle,
  Play
} from 'lucide-vue-next';

const patientsStore = usePatientsStore();
const appointmentsStore = useAppointmentsStore();
const billingStore = useBillingStore();
const { isProcessing, agentOutput, generateClinicalSummary } = useClinicalAgent();

const selectedPatientId = ref('');
const showAgentPanel = ref(false);

const stats = computed(() => [
  { name: 'Active Telemetry Patients', value: patientsStore.patients.length, icon: Users, change: '+12% vs last month', color: 'text-teal-400' },
  { name: 'Consultations Scheduled', value: appointmentsStore.appointments.filter(a => a.status === 'scheduled').length, icon: Calendar, change: '+4 today', color: 'text-blue-400' },
  { name: 'Outstanding Billings', value: `₹${billingStore.invoices.filter(i => i.status === 'unpaid').reduce((sum, i) => sum + i.amount, 0).toLocaleString('en-IN')}`, icon: CreditCard, change: '2 overdue invoices', color: 'text-amber-400' },
  { name: 'Global Bio-Triage Alert', value: 'Level Yellow', icon: Activity, change: '1 patient critical', color: 'text-rose-500' }
]);

const highPriorityPatients = computed(() => {
  return [...patientsStore.patients]
    .sort((a, b) => (b.metadata.aiPriorityScore || 0) - (a.metadata.aiPriorityScore || 0));
});

const handleRunSummaryAgent = async () => {
  if (!selectedPatientId.value) return;
  showAgentPanel.value = true;
  await generateClinicalSummary(selectedPatientId.value);
};

// Simple custom markdown renderer helper for rendering our Agent output
const renderMarkdown = (text: string) => {
  if (!text) return '';
  let html = text;
  // Replace headers
  html = html.replace(/### (.*)/g, '<h3 class="text-base font-bold text-teal-400 mt-4 mb-2">$1</h3>');
  html = html.replace(/#### (.*)/g, '<h4 class="text-sm font-semibold text-slate-300 mt-3 mb-1">$1</h4>');
  // Replace bold
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="text-slate-100 font-semibold">$1</strong>');
  // Replace italics
  html = html.replace(/\*(.*?)\*/g, '<em class="text-slate-300 italic">$1</em>');
  // Replace lists
  html = html.replace(/^- (.*)/gm, '<li class="ml-4 list-disc text-slate-300 py-0.5">$1</li>');
  return html;
};
</script>

<template>
  <div class="space-y-8">
    <!-- Page Header -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
      <div>
        <h2 class="text-2xl font-bold tracking-tight text-slate-100 flex items-center">
          <Activity class="w-6 h-6 mr-2 text-teal-400" />
          AEGIS CONTROL PLATFORM
        </h2>
        <p class="text-xs text-slate-500 mt-1 uppercase tracking-wider">PMS Neural Dashboard & Diagnostics Ingest Engine</p>
      </div>

      <!-- Quick Triage Selector -->
      <div class="flex items-center space-x-3 bg-slate-900/60 p-2 rounded-lg border border-slate-800/80">
        <span class="text-xs text-slate-400 font-semibold">Triage Patient:</span>
        <select 
          v-model="selectedPatientId" 
          class="bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-200 focus:outline-none focus:border-teal-500 cursor-pointer"
        >
          <option value="" disabled>Select patient...</option>
          <option v-for="p in patientsStore.patients" :key="p.id" :value="p.id">
            {{ p.name }} (Score: {{ p.metadata.aiPriorityScore || 'N/A' }})
          </option>
        </select>
        <button 
          @click="handleRunSummaryAgent"
          :disabled="!selectedPatientId || isProcessing"
          class="px-3 py-1 bg-teal-500 disabled:bg-slate-800 text-slate-950 font-bold rounded text-xs hover:bg-teal-600 transition-colors flex items-center space-x-1 cursor-pointer"
        >
          <BrainCircuit class="w-3.5 h-3.5" />
          <span>Triage</span>
        </button>
      </div>
    </div>

    <!-- Quick Stats Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      <div 
        v-for="stat in stats" 
        :key="stat.name"
        class="glass-panel p-6 rounded-xl border border-slate-800/80 hover:border-slate-700/80 transition-all duration-300 relative overflow-hidden group shadow-lg"
      >
        <div class="absolute -right-4 -bottom-4 opacity-5 group-hover:scale-110 transition-transform duration-300">
          <component :is="stat.icon" class="w-24 h-24 text-slate-100" />
        </div>
        
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">{{ stat.name }}</span>
          <component :is="stat.icon" :class="['w-5 h-5', stat.color]" />
        </div>
        
        <div class="mt-4 flex items-baseline space-x-2">
          <span class="text-2xl font-black text-slate-100">{{ stat.value }}</span>
        </div>
        <p class="text-[10px] text-slate-400 mt-2 font-mono flex items-center">
          <TrendingUp class="w-3 h-3 text-emerald-400 mr-1 shrink-0" />
          {{ stat.change }}
        </p>
      </div>
    </div>

    <!-- Main content split -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      
      <!-- Left 2 Cols: Triage queue / priority -->
      <div class="lg:col-span-2 space-y-6">
        <div class="glass-panel rounded-xl border border-slate-800/80 overflow-hidden shadow-lg">
          <div class="px-6 py-4 border-b border-slate-800/80 bg-slate-900/40 flex items-center justify-between">
            <h3 class="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center">
              <AlertTriangle class="w-4 h-4 mr-2 text-amber-500" />
              Auto-Priority Clinical Triage Queue
            </h3>
            <span class="text-[10px] font-mono bg-rose-500/10 text-rose-400 px-2 py-0.5 rounded border border-rose-500/20">AI Scored</span>
          </div>

          <div class="divide-y divide-slate-800/80">
            <div 
              v-for="patient in highPriorityPatients" 
              :key="patient.id"
              class="p-5 flex flex-col sm:flex-row sm:items-center justify-between hover:bg-slate-900/20 transition-all duration-150 group"
            >
              <div class="flex items-center space-x-4">
                <!-- Status score indicator -->
                <div 
                  :class="[
                    (patient.metadata.aiPriorityScore || 0) >= 90 ? 'border-rose-500 text-rose-400 bg-rose-500/5' :
                    (patient.metadata.aiPriorityScore || 0) >= 60 ? 'border-amber-500 text-amber-400 bg-amber-500/5' :
                    'border-teal-500 text-teal-400 bg-teal-500/5',
                    'w-12 h-12 rounded-lg border-2 flex flex-col items-center justify-center font-black tracking-tight shrink-0'
                  ]"
                  title="Priority Score"
                >
                  <span class="text-xs uppercase leading-none font-bold text-slate-500">Prio</span>
                  <span class="text-base font-black">{{ patient.metadata.aiPriorityScore || 'N/A' }}</span>
                </div>

                <div>
                  <h4 class="text-sm font-bold text-slate-200 group-hover:text-teal-400 transition-colors">{{ patient.name }}</h4>
                  <p class="text-xs text-slate-400 mt-0.5">{{ patient.email }} | {{ patient.phone }}</p>
                  <!-- Quick tags -->
                  <div class="flex flex-wrap gap-1.5 mt-2">
                    <span 
                      v-for="allergy in patient.metadata.allergies || []" 
                      :key="allergy"
                      class="px-2 py-0.5 bg-rose-500/10 text-rose-400 text-[10px] rounded font-medium border border-rose-500/10"
                    >
                      Allergy: {{ allergy }}
                    </span>
                    <span class="px-2 py-0.5 bg-slate-800 text-slate-400 text-[10px] rounded font-medium border border-slate-700/50">
                      Risk: {{ patient.metadata.riskFactor || 'Low' }}
                    </span>
                  </div>
                </div>
              </div>

              <div class="mt-4 sm:mt-0 flex items-center space-x-3 self-end sm:self-auto">
                <button 
                  @click="selectedPatientId = patient.id; handleRunSummaryAgent();"
                  class="px-4 py-2 text-xs font-bold bg-slate-900 border border-slate-700 text-slate-300 rounded-lg hover:border-teal-500 hover:text-teal-400 transition-all flex items-center space-x-1.5 cursor-pointer"
                >
                  <Play class="w-3 h-3" />
                  <span>Run Diagnostics</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Right 1 Col: AI Neural Copilot Console -->
      <div class="space-y-6">
        <div class="glass-panel rounded-xl border border-slate-800/80 p-6 flex flex-col shadow-lg h-[500px]">
          <h3 class="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center border-b border-slate-800/80 pb-3">
            <BrainCircuit class="w-4 h-4 mr-2 text-teal-400 animate-pulse" />
            AI Neural Triage Terminal
          </h3>

          <div class="flex-1 overflow-y-auto py-4 font-mono text-xs text-slate-400 space-y-3">
            <div v-if="!showAgentPanel" class="h-full flex flex-col items-center justify-center text-center px-4 space-y-3">
              <BrainCircuit class="w-12 h-12 text-slate-700 animate-bounce" />
              <p class="text-slate-500 max-w-[200px]">Select a patient or click "Run Diagnostics" to launch EMR ingestion summaries.</p>
            </div>

            <!-- Terminal output -->
            <div v-else class="space-y-4">
              <div v-if="isProcessing" class="flex flex-col items-center justify-center py-12 space-y-3">
                <div class="w-8 h-8 rounded-full border-2 border-teal-500/20 border-t-teal-400 animate-spin"></div>
                <span class="text-slate-400 text-xs tracking-wider animate-pulse">{{ agentOutput }}</span>
              </div>
              
              <div v-else class="text-slate-300 animate-fade-in whitespace-pre-wrap leading-relaxed">
                <!-- HTML rendered output of mock agent markdown summary -->
                <div v-html="renderMarkdown(agentOutput)" class="space-y-2"></div>
              </div>
            </div>
          </div>

          <div class="pt-4 border-t border-slate-800/80">
            <div class="flex space-x-2">
              <input 
                type="text" 
                placeholder="Query AI on clinical records..." 
                disabled
                class="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-500 font-mono"
              />
              <button disabled class="px-3 bg-teal-500/10 text-teal-500 border border-teal-500/20 rounded-lg font-bold text-xs">Send</button>
            </div>
            <span class="text-[9px] text-slate-600 block mt-2 text-center uppercase tracking-widest font-bold">Neural Engine Core v1.42</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
