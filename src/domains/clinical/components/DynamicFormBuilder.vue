<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import type { FormFieldSchema } from '../types';

const props = defineProps<{
  schema: FormFieldSchema[];
  modelValue: Record<string, any>;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: Record<string, any>): void;
  (e: 'submit', data: Record<string, any>): void;
  (e: 'validation-change', isValid: boolean): void;
}>();

const formData = ref<Record<string, any>>({});
const errors = ref<Record<string, string>>({});

// Initialize form data with default values or existing values
const initForm = () => {
  const data: Record<string, any> = {};
  props.schema.forEach((field) => {
    if (props.modelValue && props.modelValue[field.id] !== undefined) {
      data[field.id] = props.modelValue[field.id];
    } else {
      data[field.id] = field.defaultValue !== undefined ? field.defaultValue : (field.type === 'checkbox' ? false : field.type === 'multi-select' ? [] : '');
    }
  });
  formData.value = data;
};

// Validate individual field
const validateField = (field: FormFieldSchema): boolean => {
  const value = formData.value[field.id];
  const validation = field.validation;
  if (!validation) return true;

  if (validation.required) {
    if (value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0)) {
      errors.value[field.id] = validation.errorMessage || `${field.label} is required`;
      return false;
    }
  }

  if (field.type === 'number' && value !== '') {
    const num = Number(value);
    if (validation.min !== undefined && num < validation.min) {
      errors.value[field.id] = validation.errorMessage || `Minimum value is ${validation.min}`;
      return false;
    }
    if (validation.max !== undefined && num > validation.max) {
      errors.value[field.id] = validation.errorMessage || `Maximum value is ${validation.max}`;
      return false;
    }
  }

  if (validation.pattern && typeof value === 'string' && value !== '') {
    const regex = new RegExp(validation.pattern);
    if (!regex.test(value)) {
      errors.value[field.id] = validation.errorMessage || `Invalid format`;
      return false;
    }
  }

  delete errors.value[field.id];
  return true;
};

// Validate entire form
const validateForm = (): boolean => {
  let isValid = true;
  props.schema.forEach((field) => {
    const isFieldValid = validateField(field);
    if (!isFieldValid) isValid = false;
  });
  emit('validation-change', isValid);
  return isValid;
};

// Watch schema or modelValue updates
watch(() => props.schema, () => {
  initForm();
}, { deep: true });

watch(() => props.modelValue, (newVal) => {
  // Sync changes from parent if any
  props.schema.forEach((field) => {
    if (newVal[field.id] !== formData.value[field.id]) {
      formData.value[field.id] = newVal[field.id];
    }
  });
}, { deep: true });

// Emit form updates to parent
watch(formData, (newVal) => {
  emit('update:modelValue', { ...newVal });
  // Dynamic validation check
  let isValid = true;
  props.schema.forEach((field) => {
    if (errors.value[field.id]) {
      // Re-validate field if it already had an error
      validateField(field);
    }
    if (errors.value[field.id]) isValid = false;
  });
  emit('validation-change', isValid);
}, { deep: true });

onMounted(() => {
  initForm();
});

const handleFieldBlur = (field: FormFieldSchema) => {
  validateField(field);
};

const handleCheckboxToggle = (fieldId: string) => {
  formData.value[fieldId] = !formData.value[fieldId];
};

const handleMultiSelectToggle = (fieldId: string, optionValue: any) => {
  const currentVal = Array.isArray(formData.value[fieldId]) ? [...formData.value[fieldId]] : [];
  const idx = currentVal.indexOf(optionValue);
  if (idx > -1) {
    currentVal.splice(idx, 1);
  } else {
    currentVal.push(optionValue);
  }
  formData.value[fieldId] = currentVal;
};

const handleSubmit = () => {
  if (validateForm()) {
    emit('submit', { ...formData.value });
  }
};
</script>

<template>
  <form @submit.prevent="handleSubmit" class="space-y-6">
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div 
        v-for="field in schema" 
        :key="field.id"
        :class="[
          field.type === 'textarea' ? 'md:col-span-2' : 'col-span-1',
          'flex flex-col space-y-2 animate-fade-in'
        ]"
      >
        <label :for="field.id" class="text-sm font-medium text-slate-300 flex items-center">
          {{ field.label }}
          <span v-if="field.validation?.required" class="text-rose-500 ml-1 font-bold">*</span>
        </label>

        <!-- TEXT / NUMBER INPUTS -->
        <input
          v-if="field.type === 'text' || field.type === 'number'"
          :id="field.id"
          :type="field.type"
          v-model="formData[field.id]"
          @blur="handleFieldBlur(field)"
          :placeholder="field.placeholder || ''"
          class="w-full px-4 py-2.5 rounded-lg border border-slate-700 bg-slate-900/60 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all duration-200 glass-input"
        />

        <!-- DATE INPUT -->
        <input
          v-else-if="field.type === 'date'"
          :id="field.id"
          type="date"
          v-model="formData[field.id]"
          @blur="handleFieldBlur(field)"
          class="w-full px-4 py-2.5 rounded-lg border border-slate-700 bg-slate-900/60 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all duration-200 glass-input"
        />

        <!-- TEXTAREA -->
        <textarea
          v-else-if="field.type === 'textarea'"
          :id="field.id"
          v-model="formData[field.id]"
          @blur="handleFieldBlur(field)"
          :placeholder="field.placeholder || ''"
          rows="4"
          class="w-full px-4 py-2.5 rounded-lg border border-slate-700 bg-slate-900/60 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all duration-200 glass-input resize-none"
        />

        <!-- SELECT -->
        <select
          v-else-if="field.type === 'select'"
          :id="field.id"
          v-model="formData[field.id]"
          @blur="handleFieldBlur(field)"
          class="w-full px-4 py-2.5 rounded-lg border border-slate-700 bg-slate-900/60 text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 transition-all duration-200 glass-input appearance-none cursor-pointer"
        >
          <option value="" disabled class="bg-slate-950">{{ field.placeholder || 'Select option' }}</option>
          <option 
            v-for="opt in field.options" 
            :key="opt.value" 
            :value="opt.value"
            class="bg-slate-950 text-slate-100"
          >
            {{ opt.label }}
          </option>
        </select>

        <!-- CHECKBOX -->
        <div 
          v-else-if="field.type === 'checkbox'" 
          class="flex items-center space-x-3 py-2 cursor-pointer select-none"
          @click="handleCheckboxToggle(field.id)"
        >
          <div 
            :class="[
              formData[field.id] ? 'bg-teal-500 border-teal-500' : 'bg-slate-900/60 border-slate-700',
              'w-5 h-5 rounded border flex items-center justify-center transition-all duration-200'
            ]"
          >
            <svg 
              v-if="formData[field.id]"
              class="w-3.5 h-3.5 text-slate-950 stroke-[3px]" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <span class="text-sm font-medium text-slate-300">{{ field.placeholder || 'Enable Option' }}</span>
        </div>

        <!-- MULTI SELECT CHIPS -->
        <div v-else-if="field.type === 'multi-select'" class="space-y-2">
          <div class="flex flex-wrap gap-2 py-1">
            <button
              v-for="opt in field.options"
              :key="opt.value"
              type="button"
              @click="handleMultiSelectToggle(field.id, opt.value)"
              :class="[
                Array.isArray(formData[field.id]) && formData[field.id].includes(opt.value)
                  ? 'bg-teal-500/20 border-teal-500 text-teal-400 font-semibold shadow-lg shadow-teal-500/5'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-600',
                'px-3 py-1.5 rounded-full border text-xs transition-all duration-200 cursor-pointer select-none'
              ]"
            >
              {{ opt.label }}
            </button>
          </div>
        </div>

        <!-- ERROR MESSAGE -->
        <span v-if="errors[field.id]" class="text-xs text-rose-500 mt-1 flex items-center space-x-1">
          <svg class="w-3.5 h-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>{{ errors[field.id] }}</span>
        </span>
      </div>
    </div>

    <!-- BUTTONS -->
    <div class="flex justify-end pt-4 space-x-3">
      <slot name="actions" :submit="handleSubmit" :formData="formData" :isValid="!Object.keys(errors).length">
        <button
          type="submit"
          class="px-6 py-2.5 rounded-lg bg-teal-500 hover:bg-teal-600 active:bg-teal-700 text-slate-950 font-bold tracking-wide transition-all duration-150 cursor-pointer shadow-lg shadow-teal-500/10 flex items-center space-x-2"
        >
          <span>Save Record</span>
        </button>
      </slot>
    </div>
  </form>
</template>
