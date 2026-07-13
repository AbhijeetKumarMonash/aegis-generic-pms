import { createRouter, createWebHistory } from 'vue-router';
import Dashboard from '../views/Dashboard.vue';

const routes = [
  {
    path: '/',
    name: 'Dashboard',
    component: Dashboard
  },
  {
    path: '/patients',
    name: 'Patients',
    component: () => import('../views/Patients.vue')
  },
  {
    path: '/clinical',
    name: 'Clinical',
    component: () => import('../views/Clinical.vue')
  },
  {
    path: '/appointments',
    name: 'Appointments',
    component: () => import('../views/Appointments.vue')
  },
  {
    path: '/billing',
    name: 'Billing',
    component: () => import('../views/Billing.vue')
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

export default router;
