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
  if (!unit) return count === 0 ? 'Empty' : `${count}`;
  if (count === 0) return `No ${unit.many}`;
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
        {/* Universal Search */}
        <View
          style={[
            styles.searchBar,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <MaterialCommunityIcons name="magnify" size={19} color={colors.muted} />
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
            <AppText size={10.5} semibold color={colors.muted} style={styles.sectionLabel}>
              RESULTS ({searchHits.length})
            </AppText>
            {searchHits.length === 0 ? (
              <Card style={styles.emptyCard}>
                <MaterialCommunityIcons name="magnify-close" size={26} color={colors.muted} />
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
            {/* Sub-App Launcher */}
            <View style={styles.sectionBlock}>
              <AppText size={10.5} semibold color={colors.muted} style={styles.sectionLabel}>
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
                      <Card style={styles.subAppCard}>
                        <IconBadge icon={app.icon} color={app.tint} bg={tileBg} size={48} />
                        <View style={styles.flex}>
                          <AppText bold size={15.5} color={colors.text}>
                            {app.title}
                          </AppText>
                          <AppText size={12} color={colors.muted} numberOfLines={2}>
                            {app.description}
                          </AppText>
                          <AppText size={11} semibold color={colors.primary} style={styles.statusTag}>
                            {formatToolStatus(app.itemUnit, count)}
                          </AppText>
                        </View>
                        <MaterialCommunityIcons name="chevron-right" size={20} color={colors.muted} />
                      </Card>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Quick Actions */}
            {quickActions.length > 0 ? (
              <View style={styles.sectionBlock}>
                <AppText size={10.5} semibold color={colors.muted} style={styles.sectionLabel}>
                  QUICK CREATE
                </AppText>
                <View style={styles.quickRow}>
                  {quickActions.map((action) => (
                    <Pressable
                      key={action.id}
                      accessibilityRole="button"
                      onPress={() => navigateTarget(action.target)}
                      style={({ pressed }) => [styles.quickWrap, pressed && styles.pressed]}
                    >
                      <Card
                        style={[
                          styles.quickCard,
                          action.primary && {
                            backgroundColor: colors.primary,
                            borderColor: colors.primary,
                          },
                        ]}
                      >
                        <MaterialCommunityIcons
                          name={action.icon}
                          size={20}
                          color={action.primary ? '#FFFFFF' : colors.primary}
                        />
                        <AppText
                          semibold
                          size={13.5}
                          color={action.primary ? '#FFFFFF' : colors.text}
                          numberOfLines={1}
                        >
                          {action.label}
                        </AppText>
                      </Card>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}

            {/* Recent Activity */}
            <View style={styles.sectionBlock}>
              <AppText size={10.5} semibold color={colors.muted} style={styles.sectionLabel}>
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
                          size={42}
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
                <Card style={styles.emptyRecent}>
                  <IconBadge
                    icon="clock-outline"
                    color={colors.muted}
                    bg={isDark ? '#262238' : '#F2F0F7'}
                    size={40}
                  />
                  <View style={styles.flex}>
                    <AppText semibold size={13.5} color={colors.text}>
                      No recent letters yet
                    </AppText>
                    <AppText size={12} color={colors.muted}>
                      Tap Leave Letter or Alternate Snack above to get started.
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
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    minHeight: 46,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: Platform.OS === 'ios' ? 10 : 6,
  },
  sectionBlock: { gap: spacing.sm },
  sectionLabel: { letterSpacing: 0.8, paddingHorizontal: 2 },
  subAppGrid: { gap: spacing.sm },
  subAppCardWrap: { width: '100%' },
  subAppCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: radius.lg,
  },
  statusTag: { marginTop: 4 },
  quickRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  quickWrap: {
    flex: 1,
    minWidth: 140,
  },
  quickCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: radius.lg,
  },
  listCard: {
    paddingVertical: 2,
    paddingHorizontal: 14,
    borderRadius: 18,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 54,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
  },
  emptyCard: {
    alignItems: 'center',
    gap: 6,
    paddingVertical: spacing.lg,
    borderRadius: 18,
  },
  emptyRecent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 18,
  },
  pressed: { opacity: 0.78 },
});
