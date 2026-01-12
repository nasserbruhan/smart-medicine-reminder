
export interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  instructions: string;
  timesPerDay: number;
  reminderTimes: string[]; // e.g., ["08:00", "20:00"]
  addedDate: string;
  imageUrl?: string;
}

export interface MedicationLog {
  id: string;
  medicationId: string;
  medicationName: string;
  timestamp: string;
  status: 'taken' | 'skipped';
  dosage: string;
}

export type AppView = 'dashboard' | 'history' | 'add' | 'settings';

export interface AIIdentificationResult {
  name: string;
  dosage: string;
  frequency: string;
  instructions: string;
  estimatedTimesPerDay: number;
}
