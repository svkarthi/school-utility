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
  BouncyPressable,
  FloatingIcon,
  SparklePulse,
  StaggerIn,
} from '../components/PlayfulAnimations';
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

const RAINBOW_DOTS = ['#F43F5E', '#FB923C', '#FDE047', '#34D399', '#38BDF8', '#C084FC'];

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
        {/* Cheerful Animated Hero Banner */}
        {!isSearching ? (
          <StaggerIn index={0}>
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
              <View style={styles.heroBubblePink} pointerEvents="none" />
              <View style={styles.heroBubbleYellow} pointerEvents="none" />
              <View style={styles.heroRow}>
                <View style={styles.flex}>
                  <View style={styles.heroPill}>
                    <SparklePulse>
                      <MaterialCommunityIcons
                        name="star-four-points"
                        size={14}
                        color={colors.heroAccent}
                      />
                    </SparklePulse>
                    <AppText size={11} bold color={colors.heroAccent}>
                      SCHOOL HELPER
                    </AppText>
                  </View>
                  <AppText bold size={22} color={colors.heroText} style={styles.heroTitle}>
                    {studentName ? `Hi, ${studentName}!` : 'Ready for school!'}
                  </AppText>
                  <AppText size={13} color={colors.heroMuted} style={styles.heroSubtitle}>
                    Make neat leave notes & snack requests, zoom in, and print in a tap.
                  </AppText>
                </View>
                <FloatingIcon
                  style={[styles.heroIconWrap, { backgroundColor: colors.heroSurface }]}
                >
                  <MaterialCommunityIcons name="school-outline" size={34} color={colors.heroAccent} />
                </FloatingIcon>
              </View>

              {/* Playful Rainbow Strip */}
              <View style={styles.rainbowStrip}>
                {RAINBOW_DOTS.map((color) => (
                  <View key={color} style={[styles.rainbowSeg, { backgroundColor: color }]} />
                ))}
              </View>
            </View>
          </StaggerIn>
        ) : null}

        {/* Universal Search */}
        <StaggerIn index={1}>
          <View
            style={[
              styles.searchBar,
              { backgroundColor: colors.card, borderColor: colors.accentSkyBg },
            ]}
          >
            <MaterialCommunityIcons name="magnify" size={20} color={colors.accentSky} />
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
        </StaggerIn>

        {isSearching ? (
          <View style={styles.sectionBlock}>
            <AppText size={11} bold color={colors.primary} style={styles.sectionLabel}>
              RESULTS ({searchHits.length})
            </AppText>
            {searchHits.length === 0 ? (
              <Card style={[styles.emptyCard, { backgroundColor: colors.accentPinkBg, borderColor: 'transparent' }]}>
                <MaterialCommunityIcons name="magnify-close" size={28} color={colors.accentPink} />
                <AppText bold size={14} color={colors.text}>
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
                    <BouncyPressable
                      activeScale={0.97}
                      onPress={() => navigateTarget(hit.target)}
                      style={styles.activityRow}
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
                    </BouncyPressable>
                  </View>
                ))}
              </Card>
            )}
          </View>
        ) : (
          <>
            {/* Quick Create — vibrant bouncy tiles */}
            {quickActions.length > 0 ? (
              <StaggerIn index={2} style={styles.sectionBlock}>
                <AppText size={11} bold color={colors.accentPink} style={styles.sectionLabel}>
                  QUICK CREATE
                </AppText>
                <View style={styles.quickRow}>
                  {quickActions.map((action, idx) => {
                    const isSnack = action.id.includes('snack') || idx % 2 === 1;
                    const bg = isSnack ? colors.accentOrangeBg : colors.accentVioletBg;
                    const border = isSnack ? colors.accentOrangeBorder : colors.accentVioletBorder;
                    const fg = isSnack ? colors.accentOrange : colors.accentViolet;
                    return (
                      <BouncyPressable
                        key={action.id}
                        accessibilityRole="button"
                        onPress={() => {
                          if (Platform.OS !== 'web') {
                            void Haptics.selectionAsync();
                          }
                          navigateTarget(action.target);
                        }}
                        style={styles.quickWrap}
                      >
                        <View
                          style={[
                            styles.quickCard,
                            { backgroundColor: bg, borderColor: border },
                          ]}
                        >
                          <View style={[styles.quickBubble, { backgroundColor: fg }]} pointerEvents="none" />
                          <View style={[styles.quickIconCircle, { backgroundColor: colors.card }]}>
                            <MaterialCommunityIcons name={action.icon} size={25} color={fg} />
                          </View>
                          <AppText bold size={15} color={fg} numberOfLines={1}>
                            {action.label}
                          </AppText>
                          <AppText size={11.5} medium color={colors.muted} numberOfLines={1}>
                            {isSnack ? 'Snack change note' : 'Absent day note'}
                          </AppText>
                        </View>
                      </BouncyPressable>
                    );
                  })}
                </View>
              </StaggerIn>
            ) : null}

            {/* Sub-App Launcher */}
            <StaggerIn index={3} style={styles.sectionBlock}>
              <AppText size={11} bold color={colors.accentSky} style={styles.sectionLabel}>
                SUB-APPS
              </AppText>
              <View style={styles.subAppGrid}>
                {SUB_APPS.map((app) => {
                  const tileBg = isDark ? app.darkTintBg : app.tintBg;
                  const count = app.getCount?.(rootState) ?? 0;

                  return (
                    <BouncyPressable
                      key={app.id}
                      accessibilityRole="button"
                      activeScale={0.96}
                      onPress={() => {
                        if (Platform.OS !== 'web') {
                          void Haptics.selectionAsync();
                        }
                        if (app.route) navigation.navigate(app.route);
                      }}
                    >
                      <Card
                        style={[
                          styles.subAppCard,
                          {
                            backgroundColor: colors.accentSkyBg,
                            borderColor: isDark ? '#0369A1' : '#BAE6FD',
                          },
                        ]}
                      >
                        <IconBadge icon={app.icon} color={app.tint} bg={tileBg} size={52} />
                        <View style={styles.flex}>
                          <AppText bold size={16} color={colors.text}>
                            {app.title}
                          </AppText>
                          <AppText size={12.5} color={colors.muted} numberOfLines={2}>
                            {app.description}
                          </AppText>
                          <View style={[styles.countPill, { backgroundColor: colors.card }]}>
                            <AppText size={11} bold color={colors.accentSky}>
                              {formatToolStatus(app.itemUnit, count)}
                            </AppText>
                          </View>
                        </View>
                        <View style={[styles.arrowCircle, { backgroundColor: colors.card }]}>
                          <MaterialCommunityIcons name="chevron-right" size={20} color={colors.accentSky} />
                        </View>
                      </Card>
                    </BouncyPressable>
                  );
                })}
              </View>
            </StaggerIn>

            {/* Recent Activity */}
            <StaggerIn index={4} style={styles.sectionBlock}>
              <AppText size={11} bold color={colors.success} style={styles.sectionLabel}>
                RECENT
              </AppText>
              {recentActivity.length > 0 ? (
                <Card style={[styles.listCard, { borderColor: colors.successBg }]}>
                  {recentActivity.map((item, idx) => (
                    <View key={item.id}>
                      {idx > 0 ? (
                        <View style={[styles.divider, { backgroundColor: colors.border }]} />
                      ) : null}
                      <BouncyPressable
                        activeScale={0.97}
                        onPress={() => navigateTarget(item.target)}
                        style={styles.activityRow}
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
                      </BouncyPressable>
                    </View>
                  ))}
                </Card>
              ) : (
                <Card
                  style={[
                    styles.emptyRecent,
                    { backgroundColor: colors.accentYellowBg, borderColor: isDark ? '#713F12' : '#FEF08A' },
                  ]}
                >
                  <SparklePulse>
                    <IconBadge
                      icon="star-four-points-outline"
                      color={colors.accentYellow}
                      bg={colors.card}
                      size={44}
                    />
                  </SparklePulse>
                  <View style={styles.flex}>
                    <AppText bold size={14.5} color={colors.text}>
                      No letters yet!
                    </AppText>
                    <AppText size={12.5} color={colors.muted}>
                      Tap Leave Letter or Alternate Snack above to make your first one.
                    </AppText>
                  </View>
                </Card>
              )}
            </StaggerIn>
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
    paddingBottom: 14,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  heroBubbleLg: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: 'rgba(56, 189, 248, 0.2)',
    right: -30,
    top: -36,
  },
  heroBubblePink: {
    position: 'absolute',
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: 'rgba(244, 114, 182, 0.22)',
    left: -24,
    bottom: -18,
  },
  heroBubbleYellow: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(253, 224, 71, 0.22)',
    right: 84,
    bottom: 6,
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
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  heroTitle: { marginTop: 8 },
  heroSubtitle: { marginTop: 4, lineHeight: 18 },
  heroIconWrap: {
    width: 66,
    height: 66,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rainbowStrip: {
    flexDirection: 'row',
    gap: 5,
    marginTop: 14,
  },
  rainbowSeg: {
    flex: 1,
    height: 5,
    borderRadius: radius.pill,
    opacity: 0.9,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    minHeight: 48,
    borderWidth: 2,
    borderRadius: radius.lg,
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: Platform.OS === 'ios' ? 10 : 6,
  },
  sectionBlock: { gap: spacing.sm },
  sectionLabel: { letterSpacing: 1, paddingHorizontal: 2 },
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
    overflow: 'hidden',
    position: 'relative',
  },
  quickBubble: {
    position: 'absolute',
    width: 72,
    height: 72,
    borderRadius: 36,
    opacity: 0.1,
    right: -18,
    top: -18,
  },
  quickIconCircle: {
    width: 46,
    height: 46,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  subAppGrid: { gap: spacing.sm },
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
    borderWidth: 1.5,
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
    borderWidth: 1.5,
  },
});
