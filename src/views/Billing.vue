<script setup lang="ts">
import { ref } from 'vue';
import { useBillingStore } from '../domains/billing/store/billingStore';
import { usePatientsStore } from '../domains/patients/store/patientsStore';
import Table from '../components/Table.vue';
import Modal from '../components/Modal.vue';
import { CreditCard, Plus, Check } from 'lucide-vue-next';

const billingStore = useBillingStore();
const patientsStore = usePatientsStore();

const showAddModal = ref(false);
const formPatientId = ref('');
const formAmount = ref(0);
const formDueDate = ref('');
const invoiceItems = ref<{ description: string; cost: number }[]>([{ description: '', cost: 0 }]);

const addInvoiceItem = () => {
  invoiceItems.value.push({ description: '', cost: 0 });
};

const removeInvoiceItem = (idx: number) => {
  invoiceItems.value.splice(idx, 1);
};

const headers = [
  { key: 'id', label: 'Invoice ID', class: 'font-mono' },
  { key: 'patientName', label: 'Patient Name' },
  { key: 'amount', label: 'Invoiced Amount', class: 'font-bold' },
  { key: 'dueDate', label: 'Due Date' },
  { key: 'status', label: 'Payment Status' }
];

const handleCreateInvoice = () => {
  const patient = patientsStore.getPatientById(formPatientId.value);
  if (!patient) return;

  const validItems = invoiceItems.value.filter(i => i.description.trim() && i.cost > 0);
  const total = validItems.reduce((sum, i) => sum + i.cost, 0);

  billingStore.addInvoice({
    patientId: formPatientId.value,
    patientName: patient.name,
    amount: total || Number(formAmount.value),
    dueDate: formDueDate.value,
    status: 'unpaid',
    items: validItems.length > 0 ? validItems : [{ description: 'General Consultation Services', cost: Number(formAmount.value) }]
  });

  // Reset
  formPatientId.value = '';
  formAmount.value = 0;
  formDueDate.value = '';
  invoiceItems.value = [{ description: '', cost: 0 }];
  showAddModal.value = false;
};
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h2 class="text-xl font-bold uppercase tracking-wider text-slate-100 flex items-center">
          <CreditCard class="w-5 h-5 mr-2 text-teal-400" />
          Financial Ledger
        </h2>
        <p class="text-xs text-slate-500 mt-1 uppercase tracking-wider">Invoicing telemetry, ledger entries, and core collections</p>
      </div>

      <button 
        @click="showAddModal = true"
        class="self-start sm:self-auto px-4 py-2.5 rounded-lg bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold tracking-wide transition-all duration-150 flex items-center space-x-2 shadow-lg shadow-teal-500/10 cursor-pointer text-xs"
      >
        <Plus class="w-4 h-4" />
        <span>Create Invoice</span>
      </button>
    </div>

    <!-- Ledger table -->
    <Table 
      :headers="headers" 
      :items="billingStore.invoices" 
      empty-message="No billing invoices indexed in database."
    >
      <template #cell(amount)="{ value }">
        <span class="font-mono text-slate-200">₹{{ value.toLocaleString('en-IN') }}</span>
      </template>

      <template #cell(status)="{ value, item }">
        <div class="flex items-center space-x-2">
          <span 
            :class="[
              value === 'paid' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
              value === 'overdue' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
              'bg-amber-500/10 text-amber-400 border-amber-500/20',
              'px-2.5 py-0.5 rounded border text-[10px] font-bold uppercase'
            ]"
          >
            {{ value }}
          </span>

          <button 
            v-if="value === 'unpaid'"
            @click="billingStore.markAsPaid(item.id)"
            class="p-1 rounded bg-teal-500/10 hover:bg-teal-500/20 text-teal-400 border border-teal-500/20 cursor-pointer"
            title="Mark as paid"
          >
            <Check class="w-3 h-3" />
          </button>
        </div>
      </template>
    </Table>

    <!-- Modal: Create Invoice -->
    <Modal :show="showAddModal" title="Generate Patient Billing Invoice" @close="showAddModal = false">
      <form @submit.prevent="handleCreateInvoice" class="space-y-6">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="flex flex-col space-y-1.5 md:col-span-2">
            <label class="text-xs font-semibold text-slate-400">Recipient Patient *</label>
            <select required v-model="formPatientId" class="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-teal-500 cursor-pointer">
              <option value="" disabled>Select patient...</option>
              <option v-for="p in patientsStore.patients" :key="p.id" :value="p.id">
                {{ p.name }} (ID: {{ p.id }})
              </option>
            </select>
          </div>

          <div class="flex flex-col space-y-1.5 md:col-span-2">
            <label class="text-xs font-semibold text-slate-400">Due Date *</label>
            <input type="date" required v-model="formDueDate" class="px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-teal-500" />
          </div>
        </div>

        <!-- Dynamic Invoice Line Items -->
        <div class="flex items-center justify-between border-b border-slate-800/80 pb-2 mt-4">
          <h4 class="text-xs font-bold uppercase tracking-wider text-teal-400">Invoice Items</h4>
          <button 
            type="button" 
            @click="addInvoiceItem"
            class="px-2 py-1 rounded bg-slate-900 border border-slate-800 hover:border-teal-500 text-teal-400 font-bold text-[10px] flex items-center space-x-1 cursor-pointer"
          >
            <Plus class="w-3.5 h-3.5" />
            <span>Add Item</span>
          </button>
        </div>

        <div class="space-y-3">
          <div v-for="(item, idx) in invoiceItems" :key="idx" class="flex items-center space-x-2 animate-fade-in">
            <input type="text" placeholder="Line Item (e.g. Diagnostic EKG)" v-model="item.description" class="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none" />
            <input type="number" placeholder="Cost (₹)" v-model="item.cost" class="w-28 px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none" />
            <button 
              type="button" 
              @click="removeInvoiceItem(idx)"
              class="p-2 text-rose-500 border border-slate-800 rounded-lg hover:border-rose-500 transition-colors"
            >
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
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
            Create Invoice
          </button>
        </div>
      </form>
    </Modal>
  </div>
</template>
