import type { IconName } from '@core/components/ui';
import type { RootStackParamList } from '@core/navigation/types';
import type { RootState } from '@core/store';

export type PluginRootRoute = Exclude<keyof RootStackParamList, 'Home'>;

export type PluginRouteTarget = {
  [K in PluginRootRoute]: { route: K; params?: RootStackParamList[K] };
}[PluginRootRoute];

export type PluginQuickAction = {
  id: string;
  label: string;
  icon: IconName;
  primary?: boolean;
  target: PluginRouteTarget;
};

export type PluginActivityItem = {
  id: string;
  pluginId: string;
  pluginTitle: string;
  title: string;
  subtitle: string;
  icon: IconName;
  tint: string;
  tintBg: string;
  darkTintBg: string;
  timestamp: string;
  target: PluginRouteTarget;
};

export type PluginSearchHit = {
  id: string;
  pluginId: string;
  pluginTitle: string;
  title: string;
  subtitle: string;
  icon: IconName;
  tint: string;
  tintBg: string;
  darkTintBg: string;
  target: PluginRouteTarget;
};

export type SubAppPlugin = {
  id: string;
  icon: IconName;
  tint: string;
  tintBg: string;
  darkTintBg: string;
  title: string;
  shortTitle?: string;
  itemUnit?: { one: string; many: string };
  description: string;
  route: Exclude<keyof RootStackParamList, 'Home' | 'Settings'> | null;
  getCount?: (state: RootState) => number;
  getQuickActions?: () => PluginQuickAction[];
  getRecentActivity?: (state: RootState, limit: number) => PluginActivityItem[];
  search?: (state: RootState, query: string) => PluginSearchHit[];
};
