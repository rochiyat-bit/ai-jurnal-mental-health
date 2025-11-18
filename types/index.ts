import { EmotionCategory, Activity } from '@/lib/db/models/JournalEntry';
import { AlertType, AlertSeverity } from '@/lib/db/models/Alert';

export type { EmotionCategory, Activity, AlertType, AlertSeverity };

export interface JournalFormData {
  entryDate: Date;
  moodRating: number;
  emotionCategory: EmotionCategory;
  content: string;
  activities: Activity[];
  sleepQuality: number | null;
  energyLevel: number | null;
  tags: string[];
  status: 'draft' | 'published';
}

export interface MoodTrendData {
  date: string;
  mood: number;
  emotion: EmotionCategory;
}

export interface AnalysisResult {
  avgMood7d: number;
  avgMood14d: number;
  avgMood30d: number;
  trend: 'improving' | 'declining' | 'stable';
  emotionDistribution: Record<EmotionCategory, number>;
  activityCorrelation: Array<{
    activity: Activity;
    avgMood: number;
    count: number;
  }>;
}

export interface PatternDetectionResult {
  hasDepressionPattern: boolean;
  hasAnxietyPattern: boolean;
  hasRedFlag: boolean;
  hasSleepIssue: boolean;
  details: {
    lowMoodDays?: number;
    anxiousCount?: number;
    poorSleepDays?: number;
    criticalKeywords?: string[];
    moodTrendRate?: number;
  };
}

export interface AlertData {
  id: number;
  alertType: AlertType;
  severity: AlertSeverity;
  title: string;
  description: string;
  recommendations: string | null;
  detectedAt: Date;
  isAcknowledged: boolean;
}

export interface DashboardStats {
  totalEntries: number;
  avgMoodThisWeek: number;
  currentStreak: number;
  lastEntryDate: Date | null;
  activeAlerts: number;
}

export const EMOTION_COLORS: Record<EmotionCategory, string> = {
  happy: '#10b981',
  sad: '#3b82f6',
  anxious: '#f59e0b',
  angry: '#ef4444',
  neutral: '#6b7280',
  stressed: '#f97316',
  energetic: '#8b5cf6',
};

export const MOOD_EMOJIS: Record<number, string> = {
  1: '😢',
  2: '😔',
  3: '😕',
  4: '🙁',
  5: '😐',
  6: '🙂',
  7: '😊',
  8: '😄',
  9: '😁',
  10: '🥳',
};

export const ACTIVITY_LABELS: Record<Activity, string> = {
  work: 'Work',
  exercise: 'Exercise',
  social: 'Social',
  relaxation: 'Relaxation',
  hobby: 'Hobby',
  sleep: 'Sleep',
};

export const SEVERITY_COLORS: Record<AlertSeverity, string> = {
  info: 'blue',
  warning: 'orange',
  critical: 'red',
};
