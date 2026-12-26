import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useMemo } from 'react';

import { buildHeaderOptions } from '@core/navigation/headerStyle';
import type { LettersStackParamList } from '@core/navigation/types';
import { useTheme } from '@core/theme';
import LetterDetailScreen from '../screens/LetterDetailScreen';
import LetterEditorScreen from '../screens/LetterEditorScreen';
import LettersListScreen from '../screens/LettersListScreen';

const Stack = createNativeStackNavigator<LettersStackParamList>();

export default function LettersNavigator() {
  const { colors } = useTheme();
  const screenOptions = useMemo(() => buildHeaderOptions(colors), [colors]);

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="LettersList"
        component={LettersListScreen}
        options={{ title: 'Letters' }}
      />
      <Stack.Screen
        name="LetterEditor"
        component={LetterEditorScreen}
        options={{ title: 'New Letter' }}
      />
      <Stack.Screen
        name="LetterDetail"
        component={LetterDetailScreen}
        options={{ title: 'Preview & Print' }}
      />
    </Stack.Navigator>
  );
}
