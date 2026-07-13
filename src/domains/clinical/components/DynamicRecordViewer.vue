<script setup lang="ts">
import { computed } from 'vue';
import type { FormFieldSchema } from '../types';

const props = defineProps<{
  schema: FormFieldSchema[];
  recordData: Record<string, any>;
  metadata?: Record<string, any>;
}>();

// Map values to labels for display
const formattedData = computed(() => {
  return props.schema.map((field) => {
    const rawVal = props.recordData[field.id];
    let displayVal = rawVal;

    if (rawVal === undefined || rawVal === null || rawVal === '') {
      displayVal = '—';
    } else if (field.type === 'checkbox') {
      displayVal = rawVal ? 'Yes' : 'No';
    } else if (field.type === 'select') {
      const option = field.options?.find(o => o.value === rawVal);
      displayVal = option ? option.label : rawVal;
    } else if (field.type === 'multi-select' && Array.isArray(rawVal)) {
      displayVal = rawVal.map(val => {
        const option = field.options?.find(o => o.value === val);
        return option ? option.label : val;
      });
    }

    return {
      ...field,
      value: rawVal,
      display: displayVal
    };
  });
});

// Identify any metadata or additional properties not defined in the schema to show extensions
const extraMetadata = computed(() => {
  const schemaKeys = new Set(props.schema.map(f => f.id));
  const extras: { key: string; value: any }[] = [];

  // Check props.recordData for extra items
  Object.keys(props.recordData).forEach(key => {
    if (!schemaKeys.has(key)) {
      extras.push({ key, value: props.recordData[key] });
    }
  });

  // Check separate metadata object
  if (props.metadata) {
    Object.keys(props.metadata).forEach(key => {
      extras.push({ key: `metadata.${key}`, value: props.metadata?.[key] });
    });
  }

  return extras;
});

const isArray = (val: any): val is any[] => Array.isArray(val);
</script>

<template>
  <div class="space-y-6">
    <!-- Structured Dynamic Fields -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
      <div 
        v-for="item in formattedData" 
        :key="item.id"
        :class="[
          item.type === 'textarea' ? 'md:col-span-2' : 'col-span-1',
          'py-3 border-b border-slate-800 flex flex-col space-y-1 animate-fade-in'
        ]"
      >
        <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">{{ item.label }}</span>
        
        <!-- Multi-select badges -->
        <div v-if="item.type === 'multi-select' && isArray(item.display)" class="flex flex-wrap gap-1.5 pt-1.5">
          <span 
            v-for="badge in item.display" 
            :key="badge"
            class="px-2.5 py-0.5 rounded-full text-xs font-medium bg-teal-500/10 text-teal-400 border border-teal-500/20"
          >
            {{ badge }}
          </span>
          <span v-if="!item.display.length" class="text-slate-400 text-sm">—</span>
        </div>

        <!-- Checkbox badge -->
        <div v-else-if="item.type === 'checkbox'" class="pt-1">
          <span 
            :class="[
              item.value 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                : 'bg-slate-800 text-slate-400 border-slate-700',
              'px-2.5 py-0.5 rounded border text-xs font-medium'
            ]"
          >
            {{ item.display }}
          </span>
        </div>

        <!-- Normal Text/Value -->
        <p v-else class="text-slate-200 text-sm whitespace-pre-line leading-relaxed pt-1">
          {{ item.display }}
        </p>
      </div>
    </div>

    <!-- Extra metadata & schemas (The fallbacks) -->
    <div v-if="extraMetadata.length" class="mt-8 pt-6 border-t border-slate-800 animate-fade-in">
      <h4 class="text-sm font-bold text-teal-400 flex items-center mb-4">
        <svg class="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
        </svg>
        Extended Parameters & Schema Metadata
      </h4>
      <div class="glass-card rounded-lg overflow-hidden border border-slate-800">
        <table class="w-full text-left text-xs border-collapse">
          <thead>
            <tr class="bg-slate-900/80 border-b border-slate-800 text-slate-400 uppercase font-semibold">
              <th class="px-4 py-3">Parameter Key</th>
              <th class="px-4 py-3">Value</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-800/50 text-slate-300">
            <tr v-for="extra in extraMetadata" :key="extra.key" class="hover:bg-slate-900/30 transition-colors">
              <td class="px-4 py-2.5 font-mono text-slate-400">{{ extra.key }}</td>
              <td class="px-4 py-2.5">
                <span v-if="typeof extra.value === 'object'" class="font-mono text-[11px] text-teal-400 block whitespace-pre-wrap max-w-md">
                  {{ JSON.stringify(extra.value, null, 2) }}
                </span>
                <span v-else>{{ extra.value }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
