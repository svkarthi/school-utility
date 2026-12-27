import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Haptics from 'expo-haptics';
import { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import {
  AppText,
  Card,
  Chip,
  IconBadge,
  useBottomInset,
} from '../components/ui';
import { useHideOnScroll } from '../navigation/ChromeVisibilityContext';
import type { RootStackParamList } from '../navigation/types';
import type { PluginRouteTarget, SubAppPlugin } from '../plugins/types';
import { useAppSelector } from '../store/hooks';
import { radius, spacing, useTheme } from '../theme';
import {
  collectQuickActions,
  collectRecentActivity,
  runUniversalSearch,
  SUB_APPS,
} from '../../features/registry';

function formatToolStatus(unit: SubAppPlugin['itemUnit'], count: number) {
  if (!unit) return count === 0 ? 'Ready to start!' : `${count}`;
  if (count === 0) return `No ${unit.many} yet`;
  return `${count} ${count === 1 ? unit.one : unit.many}`;
}

export default function HomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { colors, isDark } = useTheme();
  const bottomInset = useBottomInset(88);
  const hideOnScroll = useHideOnScroll();

  const settings = useAppSelector((s) => s.settings);
  const letters = useAppSelector((s) => s.letters);
  const rootState = useMemo(() => ({ settings, letters }), [settings, letters]);

  const [query, setQuery] = useState('');

  const quickActions = useMemo(() => collectQuickActions(), []);
  const recentActivity = useMemo(() => collectRecentActivity(rootState, 6), [rootState]);
  const searchHits = useMemo(() => runUniversalSearch(rootState, query), [rootState, query]);
  const isSearching = query.trim().length > 0;

  const studentName = settings.schoolProfile.studentName.trim();

  const navigateTarget = (target: PluginRouteTarget) => {
    if (target.params !== undefined) {
      (navigation.navigate as (route: string, params?: unknown) => void)(
        target.route,
        target.params,
      );
    } else {
      (navigation.navigate as (route: string) => void)(target.route);
    }
  };

  return (
    <ScrollView
      {...hideOnScroll}
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={[
        styles.scrollContent,
        { backgroundColor: colors.bg, paddingBottom: bottomInset },
      ]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.container}>
        {/* Cheerful Hero Banner */}
        {!isSearching ? (
          <View
            style={[
              styles.heroBanner,
              {
                backgroundColor: colors.heroBg,
                borderColor: colors.heroSurface,
              },
            ]}
          >
            <View style={styles.heroBubbleLg} pointerEvents="none" />
            <View style={styles.heroBubbleSm} pointerEvents="none" />
            <View style={styles.heroRow}>
              <View style={styles.flex}>
                <View style={styles.heroPill}>
                  <MaterialCommunityIcons name="star-four-points" size={13} color={colors.heroAccent} />
                  <AppText size={11} bold color={colors.heroAccent}>
                    SCHOOL HELPER
                  </AppText>
                </View>
                <AppText bold size={21} color={colors.heroText} style={styles.heroTitle}>
                  {studentName ? `Hi, ${studentName}!` : 'Ready for school!'}
                </AppText>
                <AppText size={13} color={colors.heroMuted} style={styles.heroSubtitle}>
                  Make neat leave notes & snack requests, zoom in, and print in a tap.
                </AppText>
              </View>
              <View style={[styles.heroIconWrap, { backgroundColor: colors.heroSurface }]}>
                <MaterialCommunityIcons name="school-outline" size={34} color={colors.heroAccent} />
              </View>
            </View>
          </View>
        ) : null}

        {/* Universal Search */}
        <View
          style={[
            styles.searchBar,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <MaterialCommunityIcons name="magnify" size={20} color={colors.primary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search letters, student, snack..."
            placeholderTextColor={colors.muted}
            style={[styles.searchInput, { color: colors.text }]}
            returnKeyType="search"
          />
          {isSearching ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => setQuery('')}
              hitSlop={8}
            >
              <MaterialCommunityIcons name="close-circle" size={18} color={colors.muted} />
            </Pressable>
          ) : null}
        </View>

        {isSearching ? (
          <View style={styles.sectionBlock}>
            <AppText size={11} bold color={colors.primary} style={styles.sectionLabel}>
              RESULTS ({searchHits.length})
            </AppText>
            {searchHits.length === 0 ? (
              <Card style={styles.emptyCard}>
                <MaterialCommunityIcons name="magnify-close" size={28} color={colors.muted} />
                <AppText semibold size={14} color={colors.text}>
                  No matches for “{query.trim()}”
                </AppText>
              </Card>
            ) : (
              <Card style={styles.listCard}>
                {searchHits.map((hit, idx) => (
                  <View key={hit.id}>
                    {idx > 0 ? (
                      <View style={[styles.divider, { backgroundColor: colors.border }]} />
                    ) : null}
                    <Pressable
                      onPress={() => navigateTarget(hit.target)}
                      style={({ pressed }) => [styles.activityRow, pressed && styles.pressed]}
                    >
                      <IconBadge
                        icon={hit.icon}
                        color={hit.tint}
                        bg={isDark ? hit.darkTintBg : hit.tintBg}
                        size={42}
                      />
                      <View style={styles.flex}>
                        <AppText bold size={14.5} color={colors.text} numberOfLines={1}>
                          {hit.title}
                        </AppText>
                        <AppText size={11.5} color={colors.muted} numberOfLines={1}>
                          {hit.subtitle}
                        </AppText>
                      </View>
                      <Chip
                        label={hit.pluginTitle}
                        color={hit.tint}
                        bg={isDark ? hit.darkTintBg : hit.tintBg}
                      />
                    </Pressable>
                  </View>
                ))}
              </Card>
            )}
          </View>
        ) : (
          <>
            {/* Quick Create — bright, playful tiles */}
            {quickActions.length > 0 ? (
              <View style={styles.sectionBlock}>
                <AppText size={11} bold color={colors.primary} style={styles.sectionLabel}>
                  QUICK CREATE
                </AppText>
                <View style={styles.quickRow}>
                  {quickActions.map((action, idx) => {
                    const isSnack = action.id.includes('snack') || idx % 2 === 1;
                    const bg = isSnack ? colors.accentOrangeBg : colors.accentVioletBg;
                    const border = isSnack ? colors.accentOrangeBorder : colors.accentVioletBorder;
                    const fg = isSnack ? colors.accentOrange : colors.accentViolet;
                    return (
                      <Pressable
                        key={action.id}
                        accessibilityRole="button"
                        onPress={() => {
                          if (Platform.OS !== 'web') {
                            void Haptics.selectionAsync();
                          }
                          navigateTarget(action.target);
                        }}
                        style={({ pressed }) => [styles.quickWrap, pressed && styles.pressed]}
                      >
                        <View
                          style={[
                            styles.quickCard,
                            { backgroundColor: bg, borderColor: border },
                          ]}
                        >
                          <View style={[styles.quickIconCircle, { backgroundColor: colors.card }]}>
                            <MaterialCommunityIcons name={action.icon} size={24} color={fg} />
                          </View>
                          <AppText bold size={14.5} color={fg} numberOfLines={1}>
                            {action.label}
                          </AppText>
                          <AppText size={11.5} medium color={colors.muted} numberOfLines={1}>
                            {isSnack ? 'Snack change note' : 'Absent day note'}
                          </AppText>
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ) : null}

            {/* Sub-App Launcher */}
            <View style={styles.sectionBlock}>
              <AppText size={11} bold color={colors.primary} style={styles.sectionLabel}>
                SUB-APPS
              </AppText>
              <View style={styles.subAppGrid}>
                {SUB_APPS.map((app) => {
                  const tileBg = isDark ? app.darkTintBg : app.tintBg;
                  const count = app.getCount?.(rootState) ?? 0;

                  return (
                    <Pressable
                      key={app.id}
                      accessibilityRole="button"
                      onPress={() => {
                        if (Platform.OS !== 'web') {
                          void Haptics.selectionAsync();
                        }
                        if (app.route) navigation.navigate(app.route);
                      }}
                      style={({ pressed }) => [styles.subAppCardWrap, pressed && styles.pressed]}
                    >
                      <Card style={[styles.subAppCard, { borderColor: colors.accentVioletBorder }]}>
                        <IconBadge icon={app.icon} color={app.tint} bg={tileBg} size={52} />
                        <View style={styles.flex}>
                          <AppText bold size={16} color={colors.text}>
                            {app.title}
                          </AppText>
                          <AppText size={12.5} color={colors.muted} numberOfLines={2}>
                            {app.description}
                          </AppText>
                          <View style={[styles.countPill, { backgroundColor: colors.accentSkyBg }]}>
                            <AppText size={11} bold color={colors.accentSky}>
                              {formatToolStatus(app.itemUnit, count)}
                            </AppText>
                          </View>
                        </View>
                        <View style={[styles.arrowCircle, { backgroundColor: colors.primaryBg }]}>
                          <MaterialCommunityIcons name="chevron-right" size={20} color={colors.primary} />
                        </View>
                      </Card>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Recent Activity */}
            <View style={styles.sectionBlock}>
              <AppText size={11} bold color={colors.primary} style={styles.sectionLabel}>
                RECENT
              </AppText>
              {recentActivity.length > 0 ? (
                <Card style={styles.listCard}>
                  {recentActivity.map((item, idx) => (
                    <View key={item.id}>
                      {idx > 0 ? (
                        <View style={[styles.divider, { backgroundColor: colors.border }]} />
                      ) : null}
                      <Pressable
                        onPress={() => navigateTarget(item.target)}
                        style={({ pressed }) => [styles.activityRow, pressed && styles.pressed]}
                      >
                        <IconBadge
                          icon={item.icon}
                          color={item.tint}
                          bg={isDark ? item.darkTintBg : item.tintBg}
                          size={44}
                        />
                        <View style={styles.flex}>
                          <AppText bold size={14} color={colors.text} numberOfLines={1}>
                            {item.title}
                          </AppText>
                          <AppText size={11.5} color={colors.muted} numberOfLines={1}>
                            {item.subtitle}
                          </AppText>
                        </View>
                        <MaterialCommunityIcons name="chevron-right" size={18} color={colors.muted} />
                      </Pressable>
                    </View>
                  ))}
                </Card>
              ) : (
                <Card style={[styles.emptyRecent, { backgroundColor: colors.accentYellowBg, borderColor: 'transparent' }]}>
                  <IconBadge
                    icon="star-four-points-outline"
                    color={colors.accentYellow}
                    bg={colors.card}
                    size={42}
                  />
                  <View style={styles.flex}>
                    <AppText bold size={14} color={colors.text}>
                      No letters yet!
                    </AppText>
                    <AppText size={12.5} color={colors.muted}>
                      Tap Leave Letter or Alternate Snack above to make your first one.
                    </AppText>
                  </View>
                </Card>
              )}
            </View>
          </>
        )}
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
  flex: { flex: 1 },
  heroBanner: {
    borderRadius: radius.xl,
    padding: 18,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  heroBubbleLg: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    right: -28,
    top: -32,
  },
  heroBubbleSm: {
    position: 'absolute',
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(253, 224, 71, 0.14)',
    left: -18,
    bottom: -24,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  heroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  heroTitle: { marginTop: 8 },
  heroSubtitle: { marginTop: 4, lineHeight: 18 },
  heroIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    minHeight: 48,
    borderWidth: 1.5,
    borderRadius: radius.lg,
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: Platform.OS === 'ios' ? 10 : 6,
  },
  sectionBlock: { gap: spacing.sm },
  sectionLabel: { letterSpacing: 0.9, paddingHorizontal: 2 },
  quickRow: {
    flexDirection: 'row',
    gap: 12,
  },
  quickWrap: {
    flex: 1,
  },
  quickCard: {
    borderWidth: 1.5,
    borderRadius: radius.xl,
    padding: 16,
    gap: 6,
    alignItems: 'flex-start',
  },
  quickIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  subAppGrid: { gap: spacing.sm },
  subAppCardWrap: { width: '100%' },
  subAppCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: radius.xl,
    borderWidth: 1.5,
  },
  countPill: {
    alignSelf: 'flex-start',
    marginTop: 6,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  arrowCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listCard: {
    paddingVertical: 2,
    paddingHorizontal: 14,
    borderRadius: radius.xl,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 56,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  emptyCard: {
    alignItems: 'center',
    gap: 6,
    paddingVertical: spacing.lg,
    borderRadius: radius.xl,
  },
  emptyRecent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 15,
    paddingHorizontal: 15,
    borderRadius: radius.xl,
  },
  pressed: { opacity: 0.82, transform: [{ scale: 0.98 }] },
});
