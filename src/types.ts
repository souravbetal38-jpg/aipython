export type ScreenId =
  | 'home'
  | 'code'
  | 'arena'
  | 'projects'
  | 'lab'
  | 'settings'
  | 'login';

export type LangMode = 'both' | 'en' | 'hi';

export type ThemeMode = 'daylight' | 'cyberpunk';

export type ClassLevel = 5 | 6 | 7 | 8;

export type ArenaTab = 'contest' | 'board' | 'feedback';

export type LabId = 'ttt' | 'rps' | 'bot' | 'face' | 'emo';

export type PackId = LabId | 'games200';

export interface ClassStory {
  levelTag: string;
  badge: string;
  title: string;
  body: string;
  codeSnippet: string;
  storyHint: string;
}

export interface RoadmapStep {
  id: string;
  stepLabel: string;
  title: string;
  status: 'completed' | 'current' | 'upcoming';
  exampleKey: string;
  icon: 'check' | 'cricket' | 'play' | 'traffic';
}

export interface CodeExample {
  key: string;
  cls: ClassLevel;
  kicker: string;
  kickerTone: 'emerald' | 'primary' | 'saffron';
  title: string;
  subtitle: string;
  icon:
    | 'calculate'
    | 'functions'
    | 'receipt'
    | 'bot'
    | 'gamepad'
    | 'savings'
    | 'grading'
    | 'grid'
    | 'bolt'
    | 'quiz'
    | 'bus'
    | 'weather'
    | 'water';
  code: string;
  expectedOut: string;
}

export interface LabProjectMeta {
  id: LabId;
  chipLabel: string;
  title: string;
  fileName: string;
  code: string;
}

export interface ProPack {
  id: PackId;
  title: string;
  subtitle: string;
  description: string;
  icon: 'grid' | 'hand' | 'bot' | 'face' | 'smile' | 'crown';
  tone: 'primary' | 'saffron' | 'emerald' | 'featured';
  labId?: LabId;
  exampleKey?: string;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  shortName: string;
  cls: ClassLevel;
  streak: number;
  xp: number;
  isUser?: boolean;
}

export interface StudentProfile {
  name: string;
  phone: string;
  cls: ClassLevel;
  verified: boolean;
}

export interface AppPreferences {
  easyStoryMethod: boolean;
  hindiErrorHints: boolean;
}
