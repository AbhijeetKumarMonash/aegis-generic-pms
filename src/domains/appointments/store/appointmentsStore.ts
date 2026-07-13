import { defineStore } from 'pinia';
import { ref } from 'vue';

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  dateTime: string;
  duration: number; // in minutes
  type: 'consultation' | 'follow-up' | 'lab' | 'emergency';
  status: 'scheduled' | 'completed' | 'cancelled';
  notes?: string;
}

export const useAppointmentsStore = defineStore('appointments', () => {
  const appointments = ref<Appointment[]>([
    {
      id: 'APT-1001',
      patientId: 'PT-9042',
      patientName: 'Aarav Sharma',
      dateTime: '2026-07-15T09:00:00',
      duration: 30,
      type: 'consultation',
      status: 'scheduled',
      notes: 'Evaluate hypertensive morning spikes.'
    },
    {
      id: 'APT-1002',
      patientId: 'PT-5521',
      patientName: 'Rajesh Rao',
      dateTime: '2026-07-16T14:00:00',
      duration: 60,
      type: 'emergency',
      status: 'scheduled',
      notes: 'Emergency BP telemetry check & cardiology assessment.'
    },
    {
      id: 'APT-1003',
      patientId: 'PT-1039',
      patientName: 'Sunita Devi',
      dateTime: '2026-07-17T11:30:00',
      duration: 15,
      type: 'follow-up',
      status: 'scheduled',
      notes: 'Type-2 diabetes follow-up & sugar test report check.'
    }
  ]);

  const addAppointment = (appointment: Omit<Appointment, 'id'>) => {
    const id = `APT-${Math.floor(1000 + Math.random() * 9000)}`;
    const newApt: Appointment = {
      ...appointment,
      id
    };
    appointments.value.push(newApt);
    appointments.value.sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());
    return newApt;
  };

  const cancelAppointment = (id: string) => {
    const apt = appointments.value.find(a => a.id === id);
    if (apt) {
      apt.status = 'cancelled';
    }
  };

  const completeAppointment = (id: string) => {
    const apt = appointments.value.find(a => a.id === id);
    if (apt) {
      apt.status = 'completed';
    }
  };

  return {
    appointments,
    addAppointment,
    cancelAppointment,
    completeAppointment
  };
});
