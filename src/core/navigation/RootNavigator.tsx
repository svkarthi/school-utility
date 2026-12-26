import { Ionicons } from '@expo/vector-icons';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  StackActions,
  useNavigationContainerRef,
  type LinkingOptions,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as Linking from 'expo-linking';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import LettersNavigator from '../../features/letters/navigation/LettersNavigator';
import { FloatingTabBar, type FloatingTabKey } from '../components/FloatingTabBar';
import { ToastProvider } from '../components/ToastProvider';
import HomeScreen from '../screens/HomeScreen';
import SettingsScreen from '../screens/SettingsScreen';
import { useTheme } from '../theme';
import { ChromeVisibilityProvider, useChromeVisibility } from './ChromeVisibilityContext';
import { buildHeaderOptions } from './headerStyle';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

const LEAF_ROUTE_TO_TAB: Record<string, FloatingTabKey> = {
  Home: 'Home',
  LettersList: 'Letters',
  Settings: 'Settings',
};

const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [Linking.createURL('/'), 'schoolutility://'],
  config: {
    screens: {
      Home: '',
      Settings: 'settings',
      Letters: {
        path: 'letters',
        screens: {
          LettersList: '',
          LetterEditor: 'new',
          LetterDetail: ':letterId',
        },
      },
    },
  },
};

function RootNavigatorInner() {
  const { colors, isDark } = useTheme();
  const { setChromeVisible, setDockVisible } = useChromeVisibility();
  const navigationRef = useNavigationContainerRef<RootStackParamList>();
  const [activeLeafRoute, setActiveLeafRoute] = useState<string>('Home');

  const syncCurrentRoute = useCallback(() => {
    const current = navigationRef.getCurrentRoute()?.name;
    if (current) {
      setActiveLeafRoute(current);
      setChromeVisible(true);
    }
  }, [navigationRef, setChromeVisible]);

  const activeTab = LEAF_ROUTE_TO_TAB[activeLeafRoute] ?? null;

  useEffect(() => {
    setDockVisible(Boolean(activeTab));
    return () => setDockVisible(false);
  }, [activeTab, setDockVisible]);

  const handleSelectTab = useCallback(
    (tab: FloatingTabKey) => {
      if (!navigationRef.isReady()) return;
      if (tab === 'Home') {
        navigationRef.navigate('Home');
        return;
      }
      if (activeTab === 'Home') {
        navigationRef.navigate(tab);
      } else {
        navigationRef.dispatch(StackActions.replace(tab));
      }
    },
    [navigationRef, activeTab],
  );

  const navTheme = useMemo(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        background: colors.bg,
        primary: colors.primary,
        card: colors.card,
        text: colors.text,
        border: colors.border,
      },
    };
  }, [colors, isDark]);

  const screenOptions = useMemo(() => buildHeaderOptions(colors), [colors]);

  return (
    <View style={styles.root}>
      <NavigationContainer
        ref={navigationRef}
        theme={navTheme}
        linking={linking}
        onReady={syncCurrentRoute}
        onStateChange={syncCurrentRoute}
      >
        <Stack.Navigator screenOptions={screenOptions}>
          <Stack.Screen
            name="Home"
            component={HomeScreen}
            options={({ navigation }) => ({
              title: 'School Utility',
              headerTitleAlign: 'left',
              headerBackVisible: false,
              headerLeft: () => (
                <View style={styles.brandMark} pointerEvents="none" accessible={false}>
                  <Ionicons name="school-outline" size={17} color={colors.heroText} />
                </View>
              ),
              headerRight: () => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Open settings"
                  onPress={() => navigation.navigate('Settings')}
                  hitSlop={10}
                  style={({ pressed }) => [
                    styles.headerAction,
                    pressed && styles.headerActionPressed,
                  ]}
                >
                  <Ionicons name="settings-outline" size={19} color={colors.heroText} />
                </Pressable>
              ),
            })}
          />
          <Stack.Screen
            name="Settings"
            component={SettingsScreen}
            options={{ title: 'Settings' }}
          />
          <Stack.Screen
            name="Letters"
            component={LettersNavigator}
            options={{ headerShown: false, animation: 'fade', animationDuration: 180 }}
          />
        </Stack.Navigator>
      </NavigationContainer>

      {activeTab ? <FloatingTabBar activeTab={activeTab} onSelect={handleSelectTab} /> : null}
    </View>
  );
}

export default function RootNavigator() {
  return (
    <ChromeVisibilityProvider>
      <ToastProvider>
        <RootNavigatorInner />
      </ToastProvider>
    </ChromeVisibilityProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  brandMark: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    marginRight: 10,
  },
  headerAction: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    marginLeft: 4,
  },
  headerActionPressed: { opacity: 0.65 },
});
