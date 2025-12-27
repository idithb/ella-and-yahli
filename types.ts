
export enum Page {
  HOME = 'HOME',
  DAILY_CHALLENGE = 'DAILY_CHALLENGE'
}

export interface Question {
  id: string;
  text: string;
  requiresInput?: 'NAME' | 'SCHOOL';
}

export interface SearchResult {
  answer: string;
  sources: { title: string; uri: string }[];
}

export interface DailyChallengeState {
  lastPlayed: number | null;
  currentQuestion: Question | null;
  aiAnswer: string;
  isCorrect: boolean;
  status: 'PENDING' | 'CHOSEN_TRUE' | 'CHOSEN_FALSE';
  realAnswer: string;
}
