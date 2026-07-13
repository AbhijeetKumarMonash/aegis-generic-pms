<script setup lang="ts" generic="T extends Record<string, any>">
defineProps<{
  headers: { key: string; label: string; class?: string }[];
  items: T[];
  emptyMessage?: string;
}>();
</script>

<template>
  <div class="w-full glass-card rounded-xl border border-slate-800/80 overflow-hidden shadow-xl">
    <div class="overflow-x-auto">
      <table class="w-full text-left border-collapse">
        <thead>
          <tr class="bg-slate-900/60 border-b border-slate-800 text-xs font-bold text-slate-400 uppercase tracking-wider">
            <th 
              v-for="header in headers" 
              :key="header.key" 
              :class="['px-6 py-4 font-semibold', header.class || '']"
            >
              {{ header.label }}
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-800/50 text-sm text-slate-300">
          <tr 
            v-for="(item, idx) in items" 
            :key="item.id || idx"
            class="hover:bg-slate-900/20 transition-colors group"
          >
            <td 
              v-for="header in headers" 
              :key="header.key" 
              :class="['px-6 py-3.5', header.class || '']"
            >
              <!-- Slot for custom cell rendering, dynamic naming -->
              <slot :name="`cell(${header.key})`" :item="item" :value="item[header.key]">
                {{ item[header.key] !== undefined && item[header.key] !== null ? item[header.key] : '—' }}
              </slot>
            </td>
          </tr>
          
          <!-- Empty State -->
          <tr v-if="items.length === 0">
            <td :colspan="headers.length" class="px-6 py-12 text-center text-slate-500 text-sm">
              <div class="flex flex-col items-center justify-center space-y-2">
                <svg class="w-8 h-8 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0a2 2 0 01-2 2H6a2 2 0 01-2-2m16 0V9a2 2 0 00-2-2H6a2 2 0 00-2 2v4.5m12+3.5h.01M5.071 19.293a10 10 0 0113.858 0" />
                </svg>
                <span>{{ emptyMessage || 'No matching records found' }}</span>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
