import type { SubAppPlugin } from '@core/plugins/types';
import { formatLongDate } from './utils/letterTemplates';

export const lettersPlugin: SubAppPlugin = {
  id: 'letters',
  icon: 'file-document-edit-outline',
  tint: '#7C3AED',
  tintBg: '#F3E8FF',
  darkTintBg: '#2E1065',
  title: 'Letters',
  shortTitle: 'Letters',
  itemUnit: { one: 'letter', many: 'letters' },
  description: 'Generate and print leave letters and alternate snack requests.',
  route: 'Letters',
  getCount: (state) => state.letters.items.length,
  getQuickActions: () => [
    {
      id: 'new-leave-letter',
      label: 'Leave Letter',
      icon: 'calendar-remove-outline',
      primary: true,
      target: {
        route: 'Letters',
        params: { screen: 'LetterEditor', params: { initialType: 'leave' } },
      },
    },
    {
      id: 'new-snack-letter',
      label: 'Alternate Snack',
      icon: 'food-apple-outline',
      target: {
        route: 'Letters',
        params: { screen: 'LetterEditor', params: { initialType: 'alternate_snack' } },
      },
    },
  ],
  getRecentActivity: (state, limit) =>
    state.letters.items.slice(0, limit).map((item) => {
      const isLeave = item.type === 'leave';
      return {
        id: `letters:${item.id}`,
        pluginId: 'letters',
        pluginTitle: 'Letters',
        title: item.title,
        subtitle: isLeave
          ? `Leave · ${formatLongDate(item.leaveStartDate)}`
          : `Snack · ${formatLongDate(item.snackDate)}`,
        icon: isLeave ? 'calendar-remove-outline' : 'food-apple-outline',
        tint: isLeave ? '#7C3AED' : '#059669',
        tintBg: isLeave ? '#F3E8FF' : '#DCFCE7',
        darkTintBg: isLeave ? '#2E1065' : '#064E3B',
        timestamp: item.updatedAt,
        target: {
          route: 'Letters',
          params: { screen: 'LetterDetail', params: { letterId: item.id } },
        },
      };
    }),
  search: (state, query) => {
    const q = query.toLowerCase();
    return state.letters.items
      .filter((item) =>
        [
          item.title,
          item.studentName,
          item.schoolName,
          item.leaveReason,
          item.alternateSnack,
          item.snackReason,
        ]
          .join(' ')
          .toLowerCase()
          .includes(q),
      )
      .map((item) => {
        const isLeave = item.type === 'leave';
        return {
          id: `letters:${item.id}`,
          pluginId: 'letters',
          pluginTitle: 'Letters',
          title: item.title,
          subtitle: `${item.studentName || 'Student'} · ${isLeave ? 'Leave Letter' : 'Alternate Snack'}`,
          icon: isLeave ? 'calendar-remove-outline' : 'food-apple-outline',
          tint: isLeave ? '#7C3AED' : '#059669',
          tintBg: isLeave ? '#F3E8FF' : '#DCFCE7',
          darkTintBg: isLeave ? '#2E1065' : '#064E3B',
          target: {
            route: 'Letters',
            params: { screen: 'LetterDetail', params: { letterId: item.id } },
          },
        };
      });
  },
};
