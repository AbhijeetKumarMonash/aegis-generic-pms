<script setup lang="ts">
import { ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  Calendar, 
  CreditCard,
  Menu,
  X,
  Activity,
  Github
} from 'lucide-vue-next';

const router = useRouter();
const route = useRoute();

const isSidebarOpen = ref(false);

const navigation = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Patients', path: '/patients', icon: Users },
  { name: 'Clinical EMR', path: '/clinical', icon: FileText },
  { name: 'Appointments', path: '/appointments', icon: Calendar },
  { name: 'Billing', path: '/billing', icon: CreditCard },
];

const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value;
};

const navigateTo = (path: string) => {
  router.push(path);
  isSidebarOpen.value = false;
};
</script>

<template>
  <div class="min-h-screen flex bg-[#080c14] text-slate-100 font-sans">
    <!-- Sidebar for Desktop -->
    <aside class="hidden lg:flex lg:flex-col lg:w-64 glass-panel border-r border-slate-800/80 shrink-0">
      <!-- Logo -->
      <div class="h-16 flex items-center px-6 border-b border-slate-800/80">
        <div class="flex items-center space-x-3">
          <div class="bg-teal-500/10 p-2 rounded-lg border border-teal-500/20">
            <Activity class="w-6 h-6 text-teal-400" />
          </div>
          <div>
            <h1 class="text-sm font-bold tracking-wider uppercase text-slate-100">Aegis PMS</h1>
            <span class="text-[10px] text-teal-400 font-semibold uppercase tracking-widest">Enterprise</span>
          </div>
        </div>
      </div>

      <!-- Navigation links -->
      <nav class="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        <button
          v-for="item in navigation"
          :key="item.name"
          @click="navigateTo(item.path)"
          :class="[
            route.path === item.path
              ? 'bg-teal-500/10 border-l-2 border-teal-500 text-teal-400 font-semibold'
              : 'text-slate-400 hover:bg-slate-900/40 hover:text-slate-200 border-l-2 border-transparent',
            'w-full flex items-center space-x-3 px-4 py-3 rounded-r-lg text-sm transition-all duration-200 cursor-pointer text-left'
          ]"
        >
          <component :is="item.icon" class="w-4 h-4 shrink-0" />
          <span>{{ item.name }}</span>
        </button>
      </nav>

      <!-- Sidebar footer / user info -->
      <div class="p-4 border-t border-slate-800/80 bg-slate-950/20">
        <div class="flex items-center space-x-3">
          <div class="w-9 h-9 rounded-full bg-gradient-to-tr from-teal-500 to-blue-500 flex items-center justify-center text-slate-950 font-bold text-sm shadow-md">
            AA
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-xs font-semibold text-slate-200 truncate">Dr. Abhijeet Al</p>
            <p class="text-[10px] text-slate-500 truncate">Chief Architect</p>
          </div>
        </div>
      </div>
    </aside>

    <!-- Mobile Navigation Menu -->
    <div 
      v-if="isSidebarOpen" 
      class="lg:hidden fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm"
      @click="toggleSidebar"
    ></div>

    <aside 
      :class="[
        isSidebarOpen ? 'translate-x-0' : '-translate-x-full',
        'fixed inset-y-0 left-0 z-50 w-64 glass-panel border-r border-slate-800 flex flex-col transition-transform duration-300 ease-in-out lg:hidden'
      ]"
    >
      <div class="h-16 flex items-center justify-between px-6 border-b border-slate-800">
        <div class="flex items-center space-x-3">
          <Activity class="w-5 h-5 text-teal-400" />
          <span class="text-sm font-bold uppercase tracking-wider text-slate-100">Aegis PMS</span>
        </div>
        <button @click="toggleSidebar" class="p-1 text-slate-400 hover:text-slate-200">
          <X class="w-5 h-5" />
        </button>
      </div>

      <nav class="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        <button
          v-for="item in navigation"
          :key="item.name"
          @click="navigateTo(item.path)"
          :class="[
            route.path === item.path
              ? 'bg-teal-500/10 border-l-2 border-teal-500 text-teal-400 font-semibold'
              : 'text-slate-400 hover:bg-slate-900/40 hover:text-slate-200 border-l-2 border-transparent',
            'w-full flex items-center space-x-3 px-4 py-3 rounded-r-lg text-sm transition-all duration-200 cursor-pointer text-left'
          ]"
        >
          <component :is="item.icon" class="w-4 h-4 shrink-0" />
          <span>{{ item.name }}</span>
        </button>
      </nav>

      <div class="p-4 border-t border-slate-800">
        <div class="flex items-center space-x-3">
          <div class="w-9 h-9 rounded-full bg-gradient-to-tr from-teal-500 to-blue-500 flex items-center justify-center text-slate-950 font-bold text-sm">
            AA
          </div>
          <div>
            <p class="text-xs font-semibold text-slate-200">Dr. Abhijeet Al</p>
            <p class="text-[10px] text-slate-500">Chief Architect</p>
          </div>
        </div>
      </div>
    </aside>

    <!-- Main Content Area -->
    <div class="flex-1 flex flex-col min-w-0 overflow-y-auto">
      <!-- Navbar -->
      <header class="h-16 flex items-center justify-between px-6 border-b border-slate-800/60 glass-panel sticky top-0 z-30">
        <div class="flex items-center space-x-4">
          <button 
            @click="toggleSidebar" 
            class="p-2 -ml-2 rounded-lg text-slate-400 hover:bg-slate-900/60 hover:text-slate-200 lg:hidden cursor-pointer"
          >
            <Menu class="w-5 h-5" />
          </button>
          <div class="hidden sm:block">
            <p class="text-xs font-medium text-slate-500">Welcome back,</p>
            <p class="text-xs font-bold text-slate-300">Aegis Dashboard Engine</p>
          </div>
        </div>

        <div class="flex items-center space-x-4">
          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5 animate-pulse"></span>
            System Live
          </span>

          <a 
            href="https://github.com" 
            target="_blank"
            class="p-2 rounded-lg text-slate-400 hover:bg-slate-900/60 hover:text-teal-400 transition-colors duration-200"
            title="GitHub Hosting Guide"
          >
            <Github class="w-5 h-5" />
          </a>
        </div>
      </header>

      <!-- Main Slot View -->
      <main class="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto animate-fade-in">
        <slot />
      </main>
    </div>
  </div>
</template>
