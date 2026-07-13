export interface FormFieldOption {
  label: string;
  value: any;
}

export interface FormFieldValidation {
  required?: boolean;
  min?: number;
  max?: number;
  pattern?: string;
  errorMessage?: string;
}

export type FieldType = 'text' | 'number' | 'select' | 'checkbox' | 'textarea' | 'date' | 'multi-select';

export interface FormFieldSchema {
  id: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  options?: FormFieldOption[];
  validation?: FormFieldValidation;
  defaultValue?: any;
}

export interface RecordSchema {
  id: string;
  name: string;
  description: string;
  fields: FormFieldSchema[];
}

export interface BaseRecord {
  id: string;
  patientId: string;
  type: string; // matches RecordSchema.id
  createdAt: string;
  updatedAt: string;
  metadata: Record<string, any>;
}

export interface MedicalRecord<T = Record<string, any>> extends BaseRecord {
  data: T;
}
