import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Animated, Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useChromeVisibility } from '../navigation/ChromeVisibilityContext';
import { radius, useTheme } from '../theme';
import { AppText, type IconName } from './ui';

export type FloatingTabKey = 'Home' | 'Letters' | 'Settings';

type TabDef = {
  key: FloatingTabKey;
  label: string;
  icon: IconName;
  activeIcon: IconName;
};

const TABS: TabDef[] = [
  { key: 'Home', label: 'Home', icon: 'home-outline', activeIcon: 'home' },
  { key: 'Letters', label: 'Letters', icon: 'file-document-edit-outline', activeIcon: 'file-document-edit' },
  { key: 'Settings', label: 'Settings', icon: 'cog-outline', activeIcon: 'cog' },
];

type FloatingTabBarProps = {
  activeTab: FloatingTabKey;
  onSelect: (tab: FloatingTabKey) => void;
};

export function FloatingTabBar({ activeTab, onSelect }: FloatingTabBarProps) {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const { visible, anim } = useChromeVisibility();
  const bottomOffset = Math.max(insets.bottom, 12);
  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [96, 0] });

  const tabAccent = (key: FloatingTabKey) => {
    if (key === 'Letters') return { fg: colors.accentViolet, bg: colors.accentVioletBg };
    if (key === 'Settings') return { fg: colors.accentPink, bg: colors.accentPinkBg };
    return { fg: colors.primary, bg: colors.primaryBg };
  };

  return (
    <Animated.View
      pointerEvents={visible ? 'box-none' : 'none'}
      style={[styles.wrapper, { bottom: bottomOffset, opacity: anim, transform: [{ translateY }] }]}
    >
      <View
        style={[
          styles.pill,
          {
            backgroundColor: isDark ? '#1A2140' : '#FFFFFF',
            borderColor: colors.border,
            shadowColor: colors.primary,
          },
        ]}
      >
        {TABS.map((tab) => {
          const active = tab.key === activeTab;
          const accent = tabAccent(tab.key);
          const activeColor = isDark ? '#FFFFFF' : accent.fg;
          const inactiveColor = isDark ? '#9FB0DC' : '#64748B';

          return (
            <Pressable
              key={tab.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={tab.label}
              onPress={() => {
                if (active) return;
                if (Platform.OS !== 'web') {
                  void Haptics.selectionAsync();
                }
                onSelect(tab.key);
              }}
              style={({ pressed }) => [
                styles.tabItem,
                active && { backgroundColor: accent.bg },
                pressed && styles.pressed,
              ]}
            >
              <MaterialCommunityIcons
                name={active ? tab.activeIcon : tab.icon}
                size={21}
                color={active ? activeColor : inactiveColor}
              />
              <AppText
                size={10.5}
                bold={active}
                medium={!active}
                color={active ? activeColor : inactiveColor}
                numberOfLines={1}
              >
                {tab.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 380,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    paddingHorizontal: 6,
    paddingVertical: 5,
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    paddingHorizontal: 4,
    borderRadius: radius.pill,
    gap: 2,
  },
  pressed: {
    opacity: 0.8,
  },
});
