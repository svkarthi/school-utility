import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { LetterDraft, LetterRecord } from '../types';

export type LettersState = {
  items: LetterRecord[];
};

const initialState: LettersState = {
  items: [],
};

function makeId() {
  return `ltr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

const lettersSlice = createSlice({
  name: 'letters',
  initialState,
  reducers: {
    addLetter(state, action: PayloadAction<{ draft: LetterDraft; id?: string }>) {
      const now = new Date().toISOString();
      const record: LetterRecord = {
        ...action.payload.draft,
        id: action.payload.id ?? makeId(),
        createdAt: now,
        updatedAt: now,
      };
      state.items.unshift(record);
    },
    updateLetter(
      state,
      action: PayloadAction<{ id: string; draft: LetterDraft }>,
    ) {
      const index = state.items.findIndex((item) => item.id === action.payload.id);
      if (index === -1) return;
      const existing = state.items[index];
      state.items[index] = {
        ...existing,
        ...action.payload.draft,
        updatedAt: new Date().toISOString(),
      };
    },
    deleteLetter(state, action: PayloadAction<string>) {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    duplicateLetter(state, action: PayloadAction<string>) {
      const existing = state.items.find((item) => item.id === action.payload);
      if (!existing) return;
      const now = new Date().toISOString();
      state.items.unshift({
        ...existing,
        id: makeId(),
        title: `${existing.title} (Copy)`,
        createdAt: now,
        updatedAt: now,
      });
    },
  },
});

export const { addLetter, updateLetter, deleteLetter, duplicateLetter } =
  lettersSlice.actions;
export default lettersSlice.reducer;
