import { defineStore } from 'pinia';
import { ref } from 'vue';

export interface Invoice {
  id: string;
  patientId: string;
  patientName: string;
  amount: number;
  dueDate: string;
  status: 'paid' | 'unpaid' | 'overdue';
  items: { description: string; cost: number }[];
}

export const useBillingStore = defineStore('billing', () => {
  const invoices = ref<Invoice[]>([
    {
      id: 'INV-2001',
      patientId: 'PT-9042',
      patientName: 'Aarav Sharma',
      amount: 1500.00,
      dueDate: '2026-07-20',
      status: 'unpaid',
      items: [
        { description: 'OPD Cardiology Consultation', cost: 800.00 },
        { description: 'Electrocardiogram (ECG) Diagnostic', cost: 700.00 }
      ]
    },
    {
      id: 'INV-2002',
      patientId: 'PT-1039',
      patientName: 'Sunita Devi',
      amount: 1200.00,
      dueDate: '2026-07-10',
      status: 'paid',
      items: [
        { description: 'General Physician Consultation', cost: 600.00 },
        { description: 'HbA1c Blood Glucose Panel', cost: 600.00 }
      ]
    },
    {
      id: 'INV-2003',
      patientId: 'PT-5521',
      patientName: 'Rajesh Rao',
      amount: 3500.00,
      dueDate: '2026-07-25',
      status: 'unpaid',
      items: [
        { description: 'Advanced Cardiac Stress Panel', cost: 2000.00 },
        { description: 'Continuous Telemetry Monitor Rental', cost: 1500.00 }
      ]
    }
  ]);

  const addInvoice = (invoice: Omit<Invoice, 'id'>) => {
    const id = `INV-${Math.floor(2000 + Math.random() * 8000)}`;
    const newInvoice: Invoice = {
      ...invoice,
      id
    };
    invoices.value.unshift(newInvoice);
    return newInvoice;
  };

  const markAsPaid = (id: string) => {
    const inv = invoices.value.find(i => i.id === id);
    if (inv) {
      inv.status = 'paid';
    }
  };

  return {
    invoices,
    addInvoice,
    markAsPaid
  };
});
