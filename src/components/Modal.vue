<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import { X } from 'lucide-vue-next';

const props = defineProps<{
  show: boolean;
  title: string;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
}>();

const closeOnEscape = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && props.show) {
    emit('close');
  }
};

onMounted(() => {
  document.addEventListener('keydown', closeOnEscape);
});

onUnmounted(() => {
  document.removeEventListener('keydown', closeOnEscape);
});
</script>

<template>
  <Teleport to="body">
    <div 
      v-if="show"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
    >
      <!-- Backdrop with blur -->
      <div 
        class="fixed inset-0 bg-slate-950/70 backdrop-blur-sm transition-opacity duration-300 animate-fade-in"
        @click="emit('close')"
      ></div>

      <!-- Modal Card -->
      <div 
        class="relative w-full max-w-2xl glass-panel rounded-xl shadow-2xl overflow-hidden border border-slate-800 transform transition-all duration-300 scale-95 md:scale-100 flex flex-col max-h-[85vh]"
        role="dialog"
        aria-modal="true"
      >
        <!-- Header -->
        <div class="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between bg-slate-900/40">
          <h3 class="text-base font-bold text-slate-100 uppercase tracking-wider">{{ title }}</h3>
          <button 
            @click="emit('close')"
            class="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition-colors duration-150 cursor-pointer"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <!-- Content Body -->
        <div class="p-6 overflow-y-auto flex-1 text-slate-300 text-sm">
          <slot />
        </div>

        <!-- Footer -->
        <div 
          v-if="$slots.footer"
          class="px-6 py-4 border-t border-slate-800/80 bg-slate-900/20 flex justify-end items-center space-x-3"
        >
          <slot name="footer" />
        </div>
      </div>
    </div>
  </Teleport>
</template>
