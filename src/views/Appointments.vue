<script setup lang="ts">
import { ref } from 'vue';
import { useAppointmentsStore } from '../domains/appointments/store/appointmentsStore';
import { usePatientsStore } from '../domains/patients/store/patientsStore';
import Table from '../components/Table.vue';
import Modal from '../components/Modal.vue';
import { Calendar, Plus } from 'lucide-vue-next';

const appointmentsStore = useAppointmentsStore();
const patientsStore = usePatientsStore();

const showAddModal = ref(false);
const formPatientId = ref('');
const formDateTime = ref('');
const formDuration = ref(30);
const formType = ref<'consultation' | 'follow-up' | 'lab' | 'emergency'>('consultation');
const formNotes = ref('');

const headers = [
  { key: 'id', label: 'Appointment ID', class: 'font-mono' },
  { key: 'patientName', label: 'Patient Name' },
  { key: 'dateTime', label: 'Scheduled Time' },
  { key: 'duration', label: 'Duration', class: 'text-center' },
  { key: 'type', label: 'Intake Class' },
  { key: 'status', label: 'Status' }
];

const handleSchedule = () => {
  const patient = patientsStore.getPatientById(formPatientId.value);
  if (!patient) return;

  appointmentsStore.addAppointment({
    patientId: formPatientId.value,
    patientName: patient.name,
    dateTime: formDateTime.value,
    duration: Number(formDuration.value),
    type: formType.value,
    status: 'scheduled',
    notes: formNotes.value
  });

  // Reset
  formPatientId.value = '';
  formDateTime.value = '';
  formDuration.value = 30;
  formType.value = 'consultation';
  formNotes.value = '';
  showAddModal.value = false;
};

const formatTime = (timeStr: string) => {
  return new Date(timeStr).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' });
};
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h2 class="text-xl font-bold uppercase tracking-wider text-slate-100 flex items-center">
          <Calendar class="w-5 h-5 mr-2 text-teal-400" />
          Consultation Calendar
        </h2>
        <p class="text-xs text-slate-500 mt-1 uppercase tracking-wider">Plan patient observations and diagnostic intake sessions</p>
      </div>

      <button 
        @click="showAddModal = true"
        class="self-start sm:self-auto px-4 py-2.5 rounded-lg bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold tracking-wide transition-all duration-150 flex items-center space-x-2 shadow-lg shadow-teal-500/10 cursor-pointer text-xs"
      >
        <Plus class="w-4 h-4" />
        <span>Schedule intake</span>
      </button>
    </div>

    <!-- Calendar Table list -->
    <Table 
      :headers="headers" 
      :items="appointmentsStore.appointments" 
      empty-message="No appointments booked in database."
    >
      <template #cell(dateTime)="{ value }">
        {{ formatTime(value) }}
      </template>

      <template #cell(duration)="{ value }">
        <span class="text-xs font-mono text-slate-400">{{ value }} min</span>
      </template>

      <template #cell(type)="{ value }">
        <span 
          :class="[
            value === 'emergency' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
            value === 'consultation' ? 'bg-teal-500/10 text-teal-400 border-teal-500/20' :
            value === 'lab' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
            'bg-slate-800 text-slate-400 border-slate-700',
            'px-2 py-0.5 rounded border text-[10px] font-bold uppercase tracking-wider'
          ]"
        >
          {{ value }}
        </span>
      </template>

      <template #cell(status)="{ value, item }">
        <div class="flex items-center space-x-2">
          <span 
            :class="[
              value === 'scheduled' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
              value === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
              'bg-slate-800 text-slate-500 border-slate-700',
              'px-2 py-0.5 rounded border text-[10px] font-bold uppercase'
            ]"
          >
            {{ value }}
          </span>

          <!-- Quick status update actions -->
          <button 
            v-if="value === 'scheduled'"
            @click="appointmentsStore.completeAppointment(item.id)"
            class="text-[10px] text-teal-400 hover:text-teal-300 font-bold underline cursor-pointer"
          >
            Complete
          </button>
        </div>
      </template>
    </Table>

    <!-- Modal: Schedule intake -->
    <Modal :show="showAddModal" title="Book Clinical Intake Appointment" @close="showAddModal = false">
      <form @submit.prevent="handleSchedule" class="space-y-6">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="flex flex-col space-y-1.5 md:col-span-2">
            <label class="text-xs font-semibold text-slate-400">Target Patient *</label>
            <select required v-model="formPatientId" class="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-teal-500 cursor-pointer">
              <option value="" disabled>Select patient...</option>
              <option v-for="p in patientsStore.patients" :key="p.id" :value="p.id">
                {{ p.name }} (ID: {{ p.id }})
              </option>
            </select>
          </div>

          <div class="flex flex-col space-y-1.5">
            <label class="text-xs font-semibold text-slate-400">Scheduled Date & Time *</label>
            <input type="datetime-local" required v-model="formDateTime" class="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-teal-500" />
          </div>

          <div class="flex flex-col space-y-1.5">
            <label class="text-xs font-semibold text-slate-400">Duration (Minutes)</label>
            <input type="number" required min="10" max="180" v-model="formDuration" class="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-teal-500" />
          </div>

          <div class="flex flex-col space-y-1.5">
            <label class="text-xs font-semibold text-slate-400">Intake Classification</label>
            <select v-model="formType" class="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-teal-500 cursor-pointer">
              <option value="consultation">Routine Consultation</option>
              <option value="follow-up">Follow-up Check</option>
              <option value="lab">Lab Specimen Gathering</option>
              <option value="emergency">Emergency / containment</option>
            </select>
          </div>

          <div class="flex flex-col space-y-1.5 md:col-span-2">
            <label class="text-xs font-semibold text-slate-400">Session Intake Notes</label>
            <textarea placeholder="Specific directions or AI recommendations..." v-model="formNotes" rows="3" class="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-teal-500 resize-none" />
          </div>
        </div>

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
            class="px-5 py-2 bg-teal-500 text-slate-950 font-bold rounded-lg text-xs hover:bg-teal-600 shadow-md shadow-teal-500/10 cursor-pointer"
          >
            Book Session
          </button>
        </div>
      </form>
    </Modal>
  </div>
</template>
