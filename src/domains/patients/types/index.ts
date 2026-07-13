export interface BasePatient {
  id: string;
  name: string;
  email: string;
  phone: string;
  dob: string;
  gender: 'male' | 'female' | 'other';
  metadata: Record<string, any>;
}

export interface Patient extends BasePatient {
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}
