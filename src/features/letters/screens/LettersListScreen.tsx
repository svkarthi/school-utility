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
import { BouncyPressable, StaggerIn } from '@core/components/PlayfulAnimations';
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
  const { colors } = useTheme();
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
          {/* Colorful Feature Strip */}
          <StaggerIn index={0}>
            <View style={styles.funStrip}>
              <Chip
                label="2 templates"
                icon="star-four-points-outline"
                color={colors.accentPink}
                bg={colors.accentPinkBg}
              />
              <Chip
                label="Pinch to zoom"
                icon="magnify-plus-outline"
                color={colors.accentSky}
                bg={colors.accentSkyBg}
              />
              <Chip
                label="Easy print"
                icon="printer-outline"
                color={colors.success}
                bg={colors.successBg}
              />
            </View>
          </StaggerIn>

          {/* 2 Colorful Bouncy Template Cards */}
          <StaggerIn index={1} style={styles.section}>
            <AppText size={11} bold color={colors.accentViolet} style={styles.sectionLabel}>
              PICK A LETTER
            </AppText>
            <View style={styles.templateGrid}>
              <BouncyPressable
                accessibilityRole="button"
                accessibilityLabel="Create leave letter"
                onPress={() => navigation.navigate('LetterEditor', { initialType: 'leave' })}
                style={styles.templateCardWrap}
              >
                <View
                  style={[
                    styles.templateCard,
                    {
                      backgroundColor: colors.accentVioletBg,
                      borderColor: colors.accentVioletBorder,
                    },
                  ]}
                >
                  <View style={[styles.cardBubble, { backgroundColor: colors.accentViolet }]} pointerEvents="none" />
                  <IconBadge
                    icon="calendar-remove-outline"
                    color={colors.accentViolet}
                    bg={colors.card}
                    size={50}
                  />
                  <AppText bold size={15.5} color={colors.accentViolet} style={styles.templateTitle}>
                    1. Leave Letter
                  </AppText>
                  <AppText size={12} color={colors.muted} style={styles.templateDesc}>
                    Single or multi-day absence note with quick reasons.
                  </AppText>
                </View>
              </BouncyPressable>

              <BouncyPressable
                accessibilityRole="button"
                accessibilityLabel="Create alternate snack request letter"
                onPress={() =>
                  navigation.navigate('LetterEditor', { initialType: 'alternate_snack' })
                }
                style={styles.templateCardWrap}
              >
                <View
                  style={[
                    styles.templateCard,
                    {
                      backgroundColor: colors.accentOrangeBg,
                      borderColor: colors.accentOrangeBorder,
                    },
                  ]}
                >
                  <View style={[styles.cardBubble, { backgroundColor: colors.accentOrange }]} pointerEvents="none" />
                  <IconBadge
                    icon="food-apple-outline"
                    color={colors.accentOrange}
                    bg={colors.card}
                    size={50}
                  />
                  <AppText bold size={15.5} color={colors.accentOrange} style={styles.templateTitle}>
                    2. Alternate Snack
                  </AppText>
                  <AppText size={12} color={colors.muted} style={styles.templateDesc}>
                    Ask to pack a different snack for a special day.
                  </AppText>
                </View>
              </BouncyPressable>
            </View>
          </StaggerIn>

          {/* Saved letters filter */}
          <StaggerIn index={2} style={styles.section}>
            <View style={styles.listHeader}>
              <AppText size={11} bold color={colors.primary} style={styles.sectionLabel}>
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
                color={colors.accentViolet}
                bg={colors.accentVioletBg}
                active={filter === 'leave'}
                onPress={() => setFilter('leave')}
              />
              <Chip
                label="Alternate Snack"
                icon="food-apple-outline"
                color={colors.accentOrange}
                bg={colors.accentOrangeBg}
                active={filter === 'alternate_snack'}
                onPress={() => setFilter('alternate_snack')}
              />
            </ScrollView>

            {filtered.length === 0 ? (
              <Card
                style={[
                  styles.emptyCard,
                  { backgroundColor: colors.accentSkyBg, borderColor: 'transparent' },
                ]}
              >
                <IconBadge
                  icon="file-document-outline"
                  color={colors.accentSky}
                  bg={colors.card}
                  size={52}
                />
                <AppText bold size={15} color={colors.text}>
                  {items.length === 0 ? 'No letters yet!' : 'No matching letters'}
                </AppText>
                <AppText size={12.5} color={colors.muted} style={styles.emptyHint}>
                  Pick a colorful card above to create, pinch-to-zoom, and print.
                </AppText>
              </Card>
            ) : (
              <View style={styles.listGap}>
                {filtered.map((item, idx) => {
                  const isLeave = item.type === 'leave';
                  const tint = isLeave ? colors.accentViolet : colors.accentOrange;
                  const tintBg = isLeave ? colors.accentVioletBg : colors.accentOrangeBg;
                  const borderTint = isLeave ? colors.accentVioletBorder : colors.accentOrangeBorder;
                  const dateMeta = isLeave
                    ? item.leaveStartDate === item.leaveEndDate
                      ? formatLongDate(item.leaveStartDate)
                      : `${formatLongDate(item.leaveStartDate)} – ${formatLongDate(item.leaveEndDate)}`
                    : `${formatLongDate(item.snackDate)}${item.alternateSnack ? ` · ${item.alternateSnack}` : ''}`;

                  return (
                    <StaggerIn key={item.id} index={Math.min(idx + 1, 5)}>
                      <BouncyPressable
                        accessibilityRole="button"
                        activeScale={0.97}
                        onPress={() => navigation.navigate('LetterDetail', { letterId: item.id })}
                      >
                        <Card style={[styles.letterCard, { borderColor: borderTint }]}>
                          <View style={styles.letterRow}>
                            <IconBadge
                              icon={isLeave ? 'calendar-remove-outline' : 'food-apple-outline'}
                              color={tint}
                              bg={tintBg}
                              size={46}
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
                                { backgroundColor: colors.successBg, borderColor: colors.success },
                                pressed && { opacity: 0.75 },
                              ]}
                            >
                              <MaterialCommunityIcons
                                name="printer-outline"
                                size={18}
                                color={colors.success}
                              />
                            </Pressable>
                          </View>
                        </Card>
                      </BouncyPressable>
                    </StaggerIn>
                  );
                })}
              </View>
            )}
          </StaggerIn>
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
    gap: spacing.md,
  },
  flex: { flex: 1 },
  funStrip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  section: { gap: spacing.sm },
  sectionLabel: { letterSpacing: 1, paddingHorizontal: 2 },
  templateGrid: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  templateCardWrap: {
    flex: 1,
    minWidth: Platform.OS === 'web' ? 220 : 152,
  },
  templateCard: {
    gap: 6,
    borderRadius: radius.xl,
    borderWidth: 1.5,
    padding: 16,
    height: '100%',
    overflow: 'hidden',
    position: 'relative',
  },
  cardBubble: {
    position: 'absolute',
    width: 78,
    height: 78,
    borderRadius: 39,
    opacity: 0.1,
    right: -20,
    top: -20,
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
  letterCard: { padding: 13, borderRadius: radius.xl, borderWidth: 1.5 },
  letterRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
    gap: 8,
    borderRadius: radius.xl,
  },
  emptyHint: { textAlign: 'center', maxWidth: 280, lineHeight: 18 },
});
