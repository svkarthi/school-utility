import { useState } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { useToast } from '../components/ToastProvider';
import { AppButton, AppText, Card, Chip, useBottomInset } from '../components/ui';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setThemeMode, updateSchoolProfile } from '../store/settingsSlice';
import { radius, spacing, useTheme, type ThemeMode } from '../theme';

const THEME_OPTIONS: { id: ThemeMode; label: string }[] = [
  { id: 'system', label: 'System' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
];

export default function SettingsScreen() {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const { showToast } = useToast();
  const bottomInset = useBottomInset(88);

  const themeMode = useAppSelector((s) => s.settings.themeMode);
  const profile = useAppSelector((s) => s.settings.schoolProfile);

  const [studentName, setStudentName] = useState(profile.studentName);
  const [gradeSection, setGradeSection] = useState(profile.gradeSection);
  const [schoolName, setSchoolName] = useState(profile.schoolName);
  const [recipientName, setRecipientName] = useState(profile.recipientName);
  const [parentName, setParentName] = useState(profile.parentName);
  const [parentPhone, setParentPhone] = useState(profile.parentPhone);

  const saveProfile = () => {
    dispatch(
      updateSchoolProfile({
        studentName: studentName.trim(),
        gradeSection: gradeSection.trim(),
        schoolName: schoolName.trim(),
        recipientName: recipientName.trim() || 'The Class Teacher',
        parentName: parentName.trim(),
        parentPhone: parentPhone.trim(),
      }),
    );
    showToast('Default school profile saved', 'success');
  };

  return (
    <ScrollView
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomInset }]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.container}>
        {/* Appearance */}
        <Card style={styles.card}>
          <AppText bold size={15} color={colors.text}>
            Appearance
          </AppText>
          <View style={styles.chipsRow}>
            {THEME_OPTIONS.map((opt) => (
              <Chip
                key={opt.id}
                label={opt.label}
                active={themeMode === opt.id}
                onPress={() => dispatch(setThemeMode(opt.id))}
              />
            ))}
          </View>
        </Card>

        {/* Default School Profile */}
        <Card style={styles.card}>
          <AppText bold size={15} color={colors.text}>
            Default Student & School Profile
          </AppText>
          <AppText size={12.5} color={colors.muted}>
            Saved locally and auto-filled whenever you generate a new letter.
          </AppText>

          {[
            { label: 'Student Name', value: studentName, set: setStudentName, placeholder: 'Enter student name' },
            { label: 'Class / Section', value: gradeSection, set: setGradeSection, placeholder: 'Enter class / section' },
            { label: 'School Name', value: schoolName, set: setSchoolName, placeholder: 'Enter school name' },
            { label: 'Recipient (To)', value: recipientName, set: setRecipientName, placeholder: 'The Class Teacher' },
            { label: 'Parent / Guardian Name', value: parentName, set: setParentName, placeholder: 'Enter parent / guardian name' },
            { label: 'Parent Phone (optional)', value: parentPhone, set: setParentPhone, placeholder: 'Enter phone number' },
          ].map((field) => (
            <View key={field.label} style={styles.field}>
              <AppText size={12} semibold color={colors.muted}>
                {field.label}
              </AppText>
              <TextInput
                value={field.value}
                onChangeText={field.set}
                placeholder={field.placeholder}
                placeholderTextColor={colors.muted}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.inputBg,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
              />
            </View>
          ))}

          <AppButton label="Save Profile" icon="content-save-outline" onPress={saveProfile} />
        </Card>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: { flexGrow: 1 },
  container: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: 14,
    gap: spacing.md,
  },
  card: { gap: 12, borderRadius: radius.lg },
  chipsRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  field: { gap: 5 },
  input: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 11 : 8,
    fontSize: 14,
  },
});
