import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { FloatingActionButton } from '@core/components/FloatingActionButton';
import { useToast } from '@core/components/ToastProvider';
import { AppText, Card, Chip, IconBadge, useBottomInset } from '@core/components/ui';
import { useHideOnScroll } from '@core/navigation/ChromeVisibilityContext';
import type { LettersStackParamList } from '@core/navigation/types';
import { useAppSelector } from '@core/store/hooks';
import { radius, spacing, useTheme } from '@core/theme';
import { printLetter } from '../services/printService';
import type { LetterRecord, LetterType } from '../types';
import { formatLongDate } from '../utils/letterTemplates';

type Filter = 'all' | LetterType;

export default function LettersListScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<LettersStackParamList>>();
  const { colors, isDark } = useTheme();
  const { showToast } = useToast();
  const bottomInset = useBottomInset(120);
  const hideOnScroll = useHideOnScroll();
  const items = useAppSelector((s) => s.letters.items);
  const [filter, setFilter] = useState<Filter>('all');
  const [printingId, setPrintingId] = useState<string | null>(null);

  const filtered = useMemo(
    () => (filter === 'all' ? items : items.filter((item) => item.type === filter)),
    [items, filter],
  );

  const handleQuickPrint = async (item: LetterRecord) => {
    try {
      setPrintingId(item.id);
      await printLetter(item);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to print right now.', 'error');
    } finally {
      setPrintingId(null);
    }
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.bg }]}>
      <ScrollView
        {...hideOnScroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomInset }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* 2 Quick-Create Templates */}
          <View style={styles.section}>
            <AppText size={10.5} semibold color={colors.muted} style={styles.sectionLabel}>
              CREATE A LETTER
            </AppText>
            <View style={styles.templateGrid}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Create leave letter"
                onPress={() => navigation.navigate('LetterEditor', { initialType: 'leave' })}
                style={({ pressed }) => [styles.templateCardWrap, pressed && styles.pressed]}
              >
                <Card style={styles.templateCard}>
                  <IconBadge
                    icon="calendar-remove-outline"
                    color="#7C3AED"
                    bg={isDark ? '#2E1065' : '#F3E8FF'}
                    size={44}
                  />
                  <AppText bold size={14.5} color={colors.text} style={styles.templateTitle}>
                    1. Leave Letter
                  </AppText>
                  <AppText size={12} color={colors.muted} style={styles.templateDesc}>
                    Single or multi-day absence request with reason presets.
                  </AppText>
                </Card>
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Create alternate snack request letter"
                onPress={() =>
                  navigation.navigate('LetterEditor', { initialType: 'alternate_snack' })
                }
                style={({ pressed }) => [styles.templateCardWrap, pressed && styles.pressed]}
              >
                <Card style={styles.templateCard}>
                  <IconBadge
                    icon="food-apple-outline"
                    color="#059669"
                    bg={isDark ? '#064E3B' : '#DCFCE7'}
                    size={44}
                  />
                  <AppText bold size={14.5} color={colors.text} style={styles.templateTitle}>
                    2. Alternate Snack
                  </AppText>
                  <AppText size={12} color={colors.muted} style={styles.templateDesc}>
                    Request permission for a different snack on a specific day.
                  </AppText>
                </Card>
              </Pressable>
            </View>
          </View>

          {/* Saved letters filter */}
          <View style={styles.section}>
            <View style={styles.listHeader}>
              <AppText size={10.5} semibold color={colors.muted} style={styles.sectionLabel}>
                SAVED LETTERS ({filtered.length})
              </AppText>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsRow}
            >
              <Chip label="All" active={filter === 'all'} onPress={() => setFilter('all')} />
              <Chip
                label="Leave Letters"
                icon="calendar-remove-outline"
                active={filter === 'leave'}
                onPress={() => setFilter('leave')}
              />
              <Chip
                label="Alternate Snack"
                icon="food-apple-outline"
                active={filter === 'alternate_snack'}
                onPress={() => setFilter('alternate_snack')}
              />
            </ScrollView>

            {filtered.length === 0 ? (
              <Card style={styles.emptyCard}>
                <IconBadge
                  icon="file-document-outline"
                  color={colors.muted}
                  bg={isDark ? '#262238' : '#F2F0F7'}
                  size={48}
                />
                <AppText semibold size={14.5} color={colors.text}>
                  {items.length === 0 ? 'No letters yet' : 'No matching letters'}
                </AppText>
                <AppText size={12.5} color={colors.muted} style={styles.emptyHint}>
                  Pick a template above to generate, preview with pinch-to-zoom, and print.
                </AppText>
              </Card>
            ) : (
              <View style={styles.listGap}>
                {filtered.map((item) => {
                  const isLeave = item.type === 'leave';
                  const tint = isLeave ? '#7C3AED' : '#059669';
                  const tintBg = isLeave
                    ? isDark
                      ? '#2E1065'
                      : '#F3E8FF'
                    : isDark
                      ? '#064E3B'
                      : '#DCFCE7';
                  const dateMeta = isLeave
                    ? item.leaveStartDate === item.leaveEndDate
                      ? formatLongDate(item.leaveStartDate)
                      : `${formatLongDate(item.leaveStartDate)} – ${formatLongDate(item.leaveEndDate)}`
                    : `${formatLongDate(item.snackDate)}${item.alternateSnack ? ` · ${item.alternateSnack}` : ''}`;

                  return (
                    <Pressable
                      key={item.id}
                      accessibilityRole="button"
                      onPress={() => navigation.navigate('LetterDetail', { letterId: item.id })}
                      style={({ pressed }) => pressed && styles.pressed}
                    >
                      <Card style={styles.letterCard}>
                        <View style={styles.letterRow}>
                          <IconBadge
                            icon={isLeave ? 'calendar-remove-outline' : 'food-apple-outline'}
                            color={tint}
                            bg={tintBg}
                            size={44}
                          />
                          <View style={styles.flex}>
                            <AppText bold size={14.5} color={colors.text} numberOfLines={1}>
                              {item.title}
                            </AppText>
                            <AppText size={12} color={colors.muted} numberOfLines={1}>
                              {item.studentName || 'Student'} · {dateMeta}
                            </AppText>
                          </View>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Print ${item.title}`}
                            disabled={printingId === item.id}
                            onPress={(e) => {
                              e.stopPropagation();
                              void handleQuickPrint(item);
                            }}
                            hitSlop={8}
                            style={({ pressed }) => [
                              styles.iconBtn,
                              { backgroundColor: colors.surface, borderColor: colors.border },
                              pressed && styles.pressed,
                            ]}
                          >
                            <MaterialCommunityIcons
                              name="printer-outline"
                              size={18}
                              color={colors.primary}
                            />
                          </Pressable>
                        </View>
                      </Card>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      <FloatingActionButton
        label="New Letter"
        icon="plus"
        onPress={() => navigation.navigate('LetterEditor', { initialType: 'leave' })}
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
    gap: spacing.lg,
  },
  flex: { flex: 1 },
  section: { gap: spacing.sm },
  sectionLabel: { letterSpacing: 0.8, paddingHorizontal: 2 },
  templateGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  templateCardWrap: {
    flex: 1,
    minWidth: Platform.OS === 'web' ? 220 : 152,
  },
  templateCard: {
    gap: 6,
    borderRadius: radius.lg,
    height: '100%',
  },
  templateTitle: { marginTop: 4 },
  templateDesc: { lineHeight: 17 },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chipsRow: { gap: 8, paddingVertical: 2 },
  listGap: { gap: 10 },
  letterCard: { padding: 12, borderRadius: radius.lg },
  letterRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    gap: 6,
    borderRadius: radius.lg,
  },
  emptyHint: { textAlign: 'center', maxWidth: 280, lineHeight: 18 },
  pressed: { opacity: 0.78 },
});
