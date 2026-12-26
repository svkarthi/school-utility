import type { NavigatorScreenParams } from '@react-navigation/native';

export type LetterType = 'leave' | 'alternate_snack';

export type LettersStackParamList = {
  LettersList: undefined;
  LetterEditor: {
    letterId?: string;
    initialType?: LetterType;
  } | undefined;
  LetterDetail: {
    letterId: string;
  };
};

export type RootStackParamList = {
  Home: undefined;
  Settings: undefined;
  Letters: NavigatorScreenParams<LettersStackParamList> | undefined;
};
