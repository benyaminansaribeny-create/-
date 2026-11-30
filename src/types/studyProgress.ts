export type LeitnerLevel = 1 | 2 | 3 | 4 | 5;

export const LEITNER_INTERVAL_DAYS: Record<LeitnerLevel, number> = {
  1: 1,
  2: 3,
  3: 7,
  4: 14,
  5: 30,
};

export interface LeitnerQuestionRecord {
  questionId: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  source: string;
  level: LeitnerLevel;
  nextReviewAt: number;
  lastReviewedAt: number;
}

export interface SimilarPracticeQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface MistakeEntry {
  id: string;
  origin: 'آزمونک' | 'تحلیل حقوقی';
  sourceRef: string;
  question: string;
  chosenAnswer: string;
  correctAnswer: string;
  ruleExplanation: string;
  wrongCount: number;
  recordedAt: string;
  mistakeReason?: string;
  similarQuestion?: SimilarPracticeQuestion;
}

export type CourtRole = 'قاضی' | 'وکیل خواهان' | 'وکیل خوانده';

export interface CourtEvaluationResult {
  lawCitationScore: number;
  logicScore: number;
  terminologyScore: number;
  overallScore: number;
  strengths: string;
  issues: string;
  suggestions: string;
}

export interface CourtHistoryEntry {
  id: string;
  scenarioId: string;
  scenarioTitle: string;
  domain: string;
  role: CourtRole;
  submissionText: string;
  evaluation: CourtEvaluationResult;
  dateLabel: string;
}

export interface WeakPointItem {
  id: string;
  topic: string;
  concept: string;
  question: string;
  correctAnswer: string;
  explanation: string;
  addedAt: string;
}

export interface DailyChallengeState {
  streakCount: number;
  totalPoints: number;
  lastCompletedDate: string | null;
  completedDates: string[];
  todayDate: string;
  todayTermId: string;
  todayLawId: string;
  todayTermDone: boolean;
  todayLawDone: boolean;
}

