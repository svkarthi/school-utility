import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';

import { ImageLightboxModal } from '@core/components/ImageLightboxModal';
import { useToast } from '@core/components/ToastProvider';
import { ZoomablePreview, type PreviewZoom } from '@core/components/ZoomablePreview';
import { AppButton, AppText, Card, Chip, useBottomInset } from '@core/components/ui';
import type { LettersStackParamList } from '@core/navigation/types';
import { useAppDispatch, useAppSelector } from '@core/store/hooks';
import { updateSchoolProfile } from '@core/store/settingsSlice';
import { radius, spacing, useTheme } from '@core/theme';
import { LetterSheet } from '../components/LetterSheet';
import { printLetter } from '../services/printService';
import { addLetter, updateLetter } from '../store/lettersSlice';
import type { LetterDraft, LetterType } from '../types';
import {
  A4_ASPECT_RATIO,
  addDaysIso,
  ALTERNATE_SNACK_SUGGESTIONS,
  buildDefaultDraft,
  countInclusiveDays,
  formatLongDate,
  formatWeekday,
  LEAVE_REASON_PRESETS,
  SNACK_REASON_PRESETS,
  toIsoDate,
} from '../utils/letterTemplates';

type FieldProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: 'default' | 'phone-pad';
};

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  multiline,
  keyboardType = 'default',
}: FieldProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.field}>
      <AppText size={12} semibold color={colors.muted}>
        {label}
      </AppText>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        multiline={multiline}
        keyboardType={keyboardType}
        style={[
          styles.input,
          multiline && styles.inputMultiline,
          {
            backgroundColor: colors.inputBg,
            borderColor: colors.border,
            color: colors.text,
          },
        ]}
      />
    </View>
  );
}

export default function LetterEditorScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<LettersStackParamList>>();
  const route = useRoute<RouteProp<LettersStackParamList, 'LetterEditor'>>();
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const { showToast } = useToast();
  const bottomInset = useBottomInset(spacing.xl);
  const { width } = useWindowDimensions();

  const letterId = route.params?.letterId;
  const initialType: LetterType = route.params?.initialType ?? 'leave';
  const existing = useAppSelector((s) =>
    letterId ? s.letters.items.find((item) => item.id === letterId) : undefined,
  );
  const profile = useAppSelector((s) => s.settings.schoolProfile);

  const [draft, setDraft] = useState<LetterDraft>(() =>
    existing
      ? {
          type: existing.type,
          title: existing.title,
          letterDate: existing.letterDate,
          recipientName: existing.recipientName,
          schoolName: existing.schoolName,
          studentName: existing.studentName,
          gradeSection: existing.gradeSection,
          parentName: existing.parentName,
          parentPhone: existing.parentPhone,
          leaveStartDate: existing.leaveStartDate,
          leaveEndDate: existing.leaveEndDate,
          leaveReason: existing.leaveReason,
          snackDate: existing.snackDate,
          regularSnack: existing.regularSnack,
          alternateSnack: existing.alternateSnack,
          snackReason: existing.snackReason,
          additionalNote: existing.additionalNote,
        }
      : buildDefaultDraft(initialType, profile),
  );
  const [titleEdited, setTitleEdited] = useState(Boolean(existing));
  const [zoomOpen, setZoomOpen] = useState(false);
  const [initialZoom, setInitialZoom] = useState<PreviewZoom | undefined>(undefined);
  const [saving, setSaving] = useState(false);

  const today = toIsoDate();
  const tomorrow = addDaysIso(today, 1);
  const dayAfter = addDaysIso(today, 2);

  useEffect(() => {
    navigation.setOptions({
      title: existing ? 'Edit Letter' : draft.type === 'leave' ? 'Leave Letter' : 'Alternate Snack',
    });
  }, [navigation, existing, draft.type]);

  const setField = <K extends keyof LetterDraft>(key: K, value: LetterDraft[K]) => {
    setDraft((prev) => {
      const next = { ...prev, [key]: value };
      if (!titleEdited) {
        if (next.type === 'leave') {
          next.title = `Leave Letter — ${formatLongDate(next.leaveStartDate)}`;
        } else {
          next.title = `Alternate Snack — ${formatLongDate(next.snackDate)}`;
        }
      }
      return next;
    });
  };

  const handleTypeChange = (nextType: LetterType) => {
    setDraft((prev) => ({
      ...prev,
      type: nextType,
      title: titleEdited
        ? prev.title
        : nextType === 'leave'
          ? `Leave Letter — ${formatLongDate(prev.leaveStartDate)}`
          : `Alternate Snack — ${formatLongDate(prev.snackDate)}`,
    }));
  };

  const validate = (): string | null => {
    if (!draft.studentName.trim()) return 'Please enter the student name.';
    if (!draft.schoolName.trim()) return 'Please enter the school name.';
    if (!draft.parentName.trim()) return 'Please enter the parent / guardian name.';
    if (draft.type === 'alternate_snack' && !draft.alternateSnack.trim()) {
      return 'Please enter the alternate snack you would like to send.';
    }
    return null;
  };

  const persistDraft = (): string | null => {
    const error = validate();
    if (error) {
      showToast(error, 'error');
      return null;
    }

    // Remember student & school details for next time
    dispatch(
      updateSchoolProfile({
        studentName: draft.studentName.trim(),
        gradeSection: draft.gradeSection.trim(),
        schoolName: draft.schoolName.trim(),
        recipientName: draft.recipientName.trim() || 'The Class Teacher',
        parentName: draft.parentName.trim(),
        parentPhone: draft.parentPhone.trim(),
      }),
    );

    const normalized: LetterDraft = {
      ...draft,
      title:
        draft.title.trim() ||
        (draft.type === 'leave'
          ? `Leave Letter — ${formatLongDate(draft.leaveStartDate)}`
          : `Alternate Snack — ${formatLongDate(draft.snackDate)}`),
    };

    if (existing) {
      dispatch(updateLetter({ id: existing.id, draft: normalized }));
      return existing.id;
    }

    const newId = `ltr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    dispatch(addLetter({ id: newId, draft: normalized }));
    return newId;
  };

  const handleSave = () => {
    const id = persistDraft();
    if (!id) return;
    showToast(existing ? 'Letter updated' : 'Letter saved', 'success');
    navigation.replace('LetterDetail', { letterId: id });
  };

  const handleSaveAndPrint = async () => {
    const id = persistDraft();
    if (!id) return;
    try {
      setSaving(true);
      await printLetter(draft);
      navigation.replace('LetterDetail', { letterId: id });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to print right now.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const previewWidth = Math.min(width - spacing.md * 2, 420);
  const leaveDays = countInclusiveDays(draft.leaveStartDate, draft.leaveEndDate);
  const snackDay = formatWeekday(draft.snackDate);

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomInset }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* Type Switcher */}
          <View style={[styles.segmented, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {(
              [
                { id: 'leave', label: '1. Leave Letter' },
                { id: 'alternate_snack', label: '2. Alternate Snack' },
              ] as const
            ).map((opt) => {
              const active = draft.type === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => handleTypeChange(opt.id)}
                  style={[
                    styles.segItem,
                    active && { backgroundColor: colors.primary },
                  ]}
                >
                  <AppText size={13} bold color={active ? '#FFFFFF' : colors.text}>
                    {opt.label}
                  </AppText>
                </Pressable>
              );
            })}
          </View>

          {/* Student & School details */}
          <Card style={styles.sectionCard}>
            <AppText bold size={14} color={colors.text}>
              Student & School Details
            </AppText>
            <Field
              label="Student Name *"
              value={draft.studentName}
              onChangeText={(v) => setField('studentName', v)}
              placeholder="e.g. Aarav Kumar"
            />
            <View style={styles.row2}>
              <View style={styles.flex}>
                <Field
                  label="Class / Section"
                  value={draft.gradeSection}
                  onChangeText={(v) => setField('gradeSection', v)}
                  placeholder="e.g. Grade 2 - B"
                />
              </View>
              <View style={styles.flex}>
                <Field
                  label="Letter Date (YYYY-MM-DD)"
                  value={draft.letterDate}
                  onChangeText={(v) => setField('letterDate', v)}
                  placeholder="YYYY-MM-DD"
                />
              </View>
            </View>
            <Field
              label="School Name *"
              value={draft.schoolName}
              onChangeText={(v) => setField('schoolName', v)}
              placeholder="e.g. Greenfield Public School"
            />
            <Field
              label="Recipient (To)"
              value={draft.recipientName}
              onChangeText={(v) => setField('recipientName', v)}
              placeholder="The Class Teacher"
            />
          </Card>

          {/* Conditional Letter Details */}
          {draft.type === 'leave' ? (
            <Card style={styles.sectionCard}>
              <AppText bold size={14} color={colors.text}>
                Leave Details ({leaveDays} {leaveDays === 1 ? 'day' : 'days'})
              </AppText>
              <View style={styles.chipsWrap}>
                <Chip
                  label="Today"
                  active={draft.leaveStartDate === today && draft.leaveEndDate === today}
                  onPress={() => {
                    setField('leaveStartDate', today);
                    setField('leaveEndDate', today);
                  }}
                />
                <Chip
                  label="Tomorrow"
                  active={draft.leaveStartDate === tomorrow && draft.leaveEndDate === tomorrow}
                  onPress={() => {
                    setField('leaveStartDate', tomorrow);
                    setField('leaveEndDate', tomorrow);
                  }}
                />
                <Chip
                  label="2 Days (from tomorrow)"
                  active={draft.leaveStartDate === tomorrow && draft.leaveEndDate === dayAfter}
                  onPress={() => {
                    setField('leaveStartDate', tomorrow);
                    setField('leaveEndDate', dayAfter);
                  }}
                />
              </View>
              <View style={styles.row2}>
                <View style={styles.flex}>
                  <Field
                    label="From Date (YYYY-MM-DD)"
                    value={draft.leaveStartDate}
                    onChangeText={(v) => setField('leaveStartDate', v)}
                    placeholder="YYYY-MM-DD"
                  />
                </View>
                <View style={styles.flex}>
                  <Field
                    label="To Date (YYYY-MM-DD)"
                    value={draft.leaveEndDate}
                    onChangeText={(v) => setField('leaveEndDate', v)}
                    placeholder="YYYY-MM-DD"
                  />
                </View>
              </View>
              <Field
                label="Reason for Leave"
                value={draft.leaveReason}
                onChangeText={(v) => setField('leaveReason', v)}
                placeholder="e.g. fever and cold"
              />
              <View style={styles.chipsWrap}>
                {LEAVE_REASON_PRESETS.map((preset) => (
                  <Chip
                    key={preset}
                    label={preset}
                    active={draft.leaveReason === preset}
                    onPress={() => setField('leaveReason', preset)}
                  />
                ))}
              </View>
            </Card>
          ) : (
            <Card style={styles.sectionCard}>
              <AppText bold size={14} color={colors.text}>
                Alternate Snack Details{snackDay ? ` (${snackDay})` : ''}
              </AppText>
              <View style={styles.chipsWrap}>
                <Chip
                  label="Today"
                  active={draft.snackDate === today}
                  onPress={() => setField('snackDate', today)}
                />
                <Chip
                  label="Tomorrow"
                  active={draft.snackDate === tomorrow}
                  onPress={() => setField('snackDate', tomorrow)}
                />
                <Chip
                  label="Day after tomorrow"
                  active={draft.snackDate === dayAfter}
                  onPress={() => setField('snackDate', dayAfter)}
                />
              </View>
              <Field
                label="Snack Date (YYYY-MM-DD)"
                value={draft.snackDate}
                onChangeText={(v) => setField('snackDate', v)}
                placeholder="YYYY-MM-DD"
              />
              <Field
                label="Regular Scheduled Snack (optional)"
                value={draft.regularSnack}
                onChangeText={(v) => setField('regularSnack', v)}
                placeholder="e.g. Chana / Sprouts"
              />
              <Field
                label="Alternate Snack to Send *"
                value={draft.alternateSnack}
                onChangeText={(v) => setField('alternateSnack', v)}
                placeholder="e.g. Idli / Fresh Fruits"
              />
              <View style={styles.chipsWrap}>
                {ALTERNATE_SNACK_SUGGESTIONS.map((item) => (
                  <Chip
                    key={item}
                    label={item}
                    active={draft.alternateSnack === item}
                    onPress={() => setField('alternateSnack', item)}
                  />
                ))}
              </View>
              <Field
                label="Reason"
                value={draft.snackReason}
                onChangeText={(v) => setField('snackReason', v)}
                placeholder="e.g. a mild cold and cough"
              />
              <View style={styles.chipsWrap}>
                {SNACK_REASON_PRESETS.map((preset) => (
                  <Chip
                    key={preset}
                    label={preset}
                    active={draft.snackReason === preset}
                    onPress={() => setField('snackReason', preset)}
                  />
                ))}
              </View>
            </Card>
          )}

          {/* Parent & Extra */}
          <Card style={styles.sectionCard}>
            <AppText bold size={14} color={colors.text}>
              Parent / Guardian & Title
            </AppText>
            <View style={styles.row2}>
              <View style={styles.flex}>
                <Field
                  label="Parent / Guardian Name *"
                  value={draft.parentName}
                  onChangeText={(v) => setField('parentName', v)}
                  placeholder="e.g. Karthik V"
                />
              </View>
              <View style={styles.flex}>
                <Field
                  label="Phone (optional)"
                  value={draft.parentPhone}
                  onChangeText={(v) => setField('parentPhone', v)}
                  placeholder="+91 ..."
                  keyboardType="phone-pad"
                />
              </View>
            </View>
            <Field
              label="Additional Note (optional)"
              value={draft.additionalNote}
              onChangeText={(v) => setField('additionalNote', v)}
              placeholder="Any extra line to include in the letter..."
              multiline
            />
            <Field
              label="Saved Letter Title"
              value={draft.title}
              onChangeText={(v) => {
                setTitleEdited(true);
                setDraft((prev) => ({ ...prev, title: v }));
              }}
              placeholder="Letter title"
            />
          </Card>

          {/* Live Zoomable Preview */}
          <View style={styles.sectionBlock}>
            <AppText size={10.5} semibold color={colors.muted} style={styles.sectionLabel}>
              LIVE PREVIEW (TAP OR PINCH TO ZOOM)
            </AppText>
            <View style={styles.previewWrap}>
              <ZoomablePreview
                label="Open full-screen zoomable letter preview"
                onOpen={(zoom) => {
                  setInitialZoom(zoom);
                  setZoomOpen(true);
                }}
                style={[styles.zoomPreview, { width: previewWidth }]}
              >
                <LetterSheet draft={draft} width={previewWidth} />
              </ZoomablePreview>
            </View>
          </View>

          {/* Actions */}
          <View style={styles.actionRow}>
            <AppButton
              label={existing ? 'Save Changes' : 'Save Letter'}
              icon="content-save-outline"
              variant="secondary"
              disabled={saving}
              onPress={handleSave}
              style={styles.flex}
            />
            <AppButton
              label={saving ? 'Opening...' : 'Save & Print'}
              icon="printer-outline"
              disabled={saving}
              onPress={() => void handleSaveAndPrint()}
              style={styles.flex}
            />
          </View>
        </View>
      </ScrollView>

      <ImageLightboxModal
        visible={zoomOpen}
        title={draft.title || 'Letter Preview'}
        images={[
          {
            label:
              Platform.OS === 'web'
                ? 'Double-tap, pinch or use zoom controls'
                : 'Pinch or double-tap to zoom',
            contentAspect: A4_ASPECT_RATIO,
          },
        ]}
        initialZoom={initialZoom}
        onClose={() => setZoomOpen(false)}
        renderImage={(_idx, size) => {
          const fittedWidth = Math.min(size.width - 16, (size.height - 16) * A4_ASPECT_RATIO);
          return <LetterSheet draft={draft} width={Math.max(200, fittedWidth)} />;
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  container: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    paddingHorizontal: spacing.md,
    paddingTop: 14,
    gap: spacing.md,
  },
  flex: { flex: 1 },
  segmented: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: radius.pill,
    padding: 4,
    gap: 4,
  },
  segItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: radius.pill,
  },
  sectionCard: { gap: 12, borderRadius: radius.lg },
  sectionBlock: { gap: spacing.sm },
  sectionLabel: { letterSpacing: 0.8, paddingHorizontal: 2 },
  field: { gap: 5 },
  input: {
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 11 : 8,
    fontSize: 14,
  },
  inputMultiline: {
    minHeight: 72,
    textAlignVertical: 'top',
  },
  row2: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  previewWrap: { alignItems: 'center' },
  zoomPreview: { borderRadius: radius.md, overflow: 'hidden' },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
});
