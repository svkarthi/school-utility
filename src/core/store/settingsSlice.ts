import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

import type { ThemeMode } from '../theme';

export type SchoolProfile = {
  studentName: string;
  gradeSection: string;
  schoolName: string;
  recipientName: string;
  parentName: string;
  parentPhone: string;
};

export type SettingsState = {
  themeMode: ThemeMode;
  schoolProfile: SchoolProfile;
};

const initialState: SettingsState = {
  themeMode: 'system',
  schoolProfile: {
    studentName: '',
    gradeSection: '',
    schoolName: '',
    recipientName: 'The Class Teacher',
    parentName: '',
    parentPhone: '',
  },
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setThemeMode(state, action: PayloadAction<ThemeMode>) {
      state.themeMode = action.payload;
    },
    updateSchoolProfile(state, action: PayloadAction<Partial<SchoolProfile>>) {
      state.schoolProfile = { ...state.schoolProfile, ...action.payload };
    },
  },
});

export const { setThemeMode, updateSchoolProfile } = settingsSlice.actions;
export default settingsSlice.reducer;
