import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

import { ImageLightboxModal } from '@core/components/ImageLightboxModal';
import { StaggerIn } from '@core/components/PlayfulAnimations';
import { useToast } from '@core/components/ToastProvider';
import { ZoomablePreview, type PreviewZoom } from '@core/components/ZoomablePreview';
import { AppButton, AppText, Card, Chip, useBottomInset } from '@core/components/ui';
import type { LettersStackParamList } from '@core/navigation/types';
import { useAppDispatch, useAppSelector } from '@core/store/hooks';
import { radius, spacing, useTheme } from '@core/theme';
import { LetterSheet } from '../components/LetterSheet';
import { printLetter, shareLetterPdf } from '../services/printService';
import { deleteLetter, duplicateLetter } from '../store/lettersSlice';
import {
  A4_ASPECT_RATIO,
  formatLongDate,
  letterToPlainText,
} from '../utils/letterTemplates';

export default function LetterDetailScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<LettersStackParamList>>();
  const route = useRoute<RouteProp<LettersStackParamList, 'LetterDetail'>>();
  const dispatch = useAppDispatch();
  const { colors, isDark } = useTheme();
  const { showToast } = useToast();
  const bottomInset = useBottomInset(spacing.xl);
  const { width } = useWindowDimensions();

  const letter = useAppSelector((s) =>
    s.letters.items.find((item) => item.id === route.params.letterId),
  );

  const [zoomOpen, setZoomOpen] = useState(false);
  const [initialZoom, setInitialZoom] = useState<PreviewZoom | undefined>(undefined);
  const [printing, setPrinting] = useState(false);

  if (!letter) {
    return (
      <View style={[styles.missing, { backgroundColor: colors.bg }]}>
        <AppText bold size={16} color={colors.text}>
          Letter not found
        </AppText>
        <AppButton label="Back to Letters" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  const isLeave = letter.type === 'leave';
  const previewWidth = Math.min(width - spacing.md * 2, 520);

  const handleOpenZoom = (zoom: PreviewZoom) => {
    setInitialZoom(zoom);
    setZoomOpen(true);
  };

  const handlePrint = async () => {
    try {
      setPrinting(true);
      await printLetter(letter);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to print right now.', 'error');
    } finally {
      setPrinting(false);
    }
  };

  const handleSharePdf = async () => {
    try {
      setPrinting(true);
      await shareLetterPdf(letter);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to share PDF.', 'error');
    } finally {
      setPrinting(false);
    }
  };

  const handleCopy = async () => {
    await Clipboard.setStringAsync(letterToPlainText(letter));
    showToast('Letter text copied to clipboard', 'success');
  };

  const handleDuplicate = () => {
    dispatch(duplicateLetter(letter.id));
    showToast('Duplicated letter', 'success');
  };

  const handleDelete = () => {
    const perform = () => {
      dispatch(deleteLetter(letter.id));
      showToast('Letter deleted', 'info');
      navigation.goBack();
    };

    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm('Delete this letter?')) {
        perform();
      }
      return;
    }

    Alert.alert('Delete letter?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: perform },
    ]);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomInset }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* Header summary */}
          <StaggerIn index={0}>
            <Card
              style={[
                styles.metaCard,
                {
                  borderColor: isLeave ? colors.accentVioletBorder : colors.accentOrangeBorder,
                  borderWidth: 1.5,
                },
              ]}
            >
              <View style={styles.metaTop}>
                <Chip
                  label={isLeave ? 'Leave Letter' : 'Alternate Snack'}
                  icon={isLeave ? 'calendar-remove-outline' : 'food-apple-outline'}
                  color={isLeave ? colors.accentViolet : colors.accentOrange}
                  bg={isLeave ? colors.accentVioletBg : colors.accentOrangeBg}
                />
                <AppText size={12} color={colors.muted}>
                  Dated {formatLongDate(letter.letterDate)}
                </AppText>
              </View>
              <AppText bold size={17} color={colors.text}>
                {letter.title}
              </AppText>
              <AppText size={12.5} color={colors.muted}>
                For {letter.studentName || 'Student'}
                {letter.gradeSection ? ` (${letter.gradeSection})` : ''}
                {letter.schoolName ? ` · ${letter.schoolName}` : ''}
              </AppText>
            </Card>
          </StaggerIn>

          {/* Primary Actions */}
          <StaggerIn index={1} style={styles.primaryActions}>
            <AppButton
              label={printing ? 'Opening...' : 'Print Letter'}
              icon="printer-outline"
              disabled={printing}
              onPress={() => void handlePrint()}
              style={styles.actionFlex}
            />
            <AppButton
              label={Platform.OS === 'web' ? 'Zoom Preview' : 'Share PDF'}
              icon={Platform.OS === 'web' ? 'magnify-plus-outline' : 'file-pdf-box'}
              variant="secondary"
              disabled={printing}
              onPress={() =>
                Platform.OS === 'web'
                  ? handleOpenZoom({ scale: 1, x: 0.5, y: 0.5 })
                  : void handleSharePdf()
              }
              style={styles.actionFlex}
            />
          </StaggerIn>

          {/* Pinch / Tap-to-Zoom A4 Preview (same component as daily-utility) */}
          <StaggerIn index={2} style={styles.previewWrap}>
            <ZoomablePreview
              label="Open full-screen zoomable letter preview"
              onOpen={handleOpenZoom}
              style={[styles.zoomPreview, { width: previewWidth }]}
            >
              <LetterSheet draft={letter} width={previewWidth} />
            </ZoomablePreview>
          </StaggerIn>

          {/* Secondary Actions */}
          <Card style={styles.secondaryCard}>
            <View style={styles.secondaryGrid}>
              <AppButton
                label="Edit"
                icon="pencil-outline"
                variant="secondary"
                onPress={() => navigation.navigate('LetterEditor', { letterId: letter.id })}
                style={styles.secondaryBtn}
              />
              <AppButton
                label="Copy Text"
                icon="content-copy"
                variant="secondary"
                onPress={() => void handleCopy()}
                style={styles.secondaryBtn}
              />
              <AppButton
                label="Duplicate"
                icon="content-duplicate"
                variant="secondary"
                onPress={handleDuplicate}
                style={styles.secondaryBtn}
              />
              <AppButton
                label="Delete"
                icon="trash-can-outline"
                variant="danger"
                onPress={handleDelete}
                style={styles.secondaryBtn}
              />
            </View>
          </Card>
        </View>
      </ScrollView>

      {/* Full-screen Zoom Viewer (exact same ZoomSurface & toolbar as daily-utility) */}
      <ImageLightboxModal
        visible={zoomOpen}
        title={letter.title}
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
          return <LetterSheet draft={letter} width={Math.max(200, fittedWidth)} />;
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
  missing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  metaCard: { gap: 6, borderRadius: radius.lg },
  metaTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  primaryActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionFlex: { flex: 1 },
  previewWrap: { alignItems: 'center' },
  zoomPreview: {
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  secondaryCard: { padding: 12, borderRadius: radius.lg },
  secondaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  secondaryBtn: {
    flex: 1,
    minWidth: 130,
  },
});
