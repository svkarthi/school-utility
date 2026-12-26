import type { LetterType } from '@core/navigation/types';

export type { LetterType };

export type LetterRecord = {
  id: string;
  type: LetterType;
  title: string;
  letterDate: string; // YYYY-MM-DD
  recipientName: string;
  schoolName: string;
  studentName: string;
  gradeSection: string;
  parentName: string;
  parentPhone: string;
  // Leave letter fields
  leaveStartDate: string; // YYYY-MM-DD
  leaveEndDate: string; // YYYY-MM-DD
  leaveReason: string;
  // Alternate snack fields
  snackDate: string; // YYYY-MM-DD
  regularSnack: string;
  alternateSnack: string;
  snackReason: string;
  // Optional extra note
  additionalNote: string;
  createdAt: string;
  updatedAt: string;
};

export type LetterDraft = Omit<LetterRecord, 'id' | 'createdAt' | 'updatedAt'>;
