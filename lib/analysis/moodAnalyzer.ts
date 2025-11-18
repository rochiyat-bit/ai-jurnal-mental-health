import { JournalEntry } from '@/lib/db/models';
import { EmotionCategory, Activity } from '@/lib/db/models/JournalEntry';
import { AnalysisResult } from '@/types';
import { Op } from 'sequelize';
import { subDays, format } from 'date-fns';

export interface MoodStatistics {
  avgMood7d: number;
  avgMood14d: number;
  avgMood30d: number;
  trend: 'improving' | 'declining' | 'stable';
  moodData: Array<{ date: string; mood: number }>;
}

/**
 * Calculate mood statistics for a user
 */
export async function calculateMoodStatistics(userId: number): Promise<MoodStatistics> {
  const now = new Date();
  const thirtyDaysAgo = subDays(now, 30);

  // Fetch entries from last 30 days
  const entries = await JournalEntry.findAll({
    where: {
      userId,
      entryDate: {
        [Op.gte]: thirtyDaysAgo,
      },
      status: 'published',
    },
    order: [['entryDate', 'DESC']],
  });

  if (entries.length === 0) {
    return {
      avgMood7d: 0,
      avgMood14d: 0,
      avgMood30d: 0,
      trend: 'stable',
      moodData: [],
    };
  }

  // Calculate averages
  const sevenDaysAgo = subDays(now, 7);
  const fourteenDaysAgo = subDays(now, 14);

  const last7Days = entries.filter(e => new Date(e.entryDate) >= sevenDaysAgo);
  const last14Days = entries.filter(e => new Date(e.entryDate) >= fourteenDaysAgo);

  const avgMood7d = last7Days.length > 0
    ? last7Days.reduce((sum, e) => sum + e.moodRating, 0) / last7Days.length
    : 0;

  const avgMood14d = last14Days.length > 0
    ? last14Days.reduce((sum, e) => sum + e.moodRating, 0) / last14Days.length
    : 0;

  const avgMood30d = entries.reduce((sum, e) => sum + e.moodRating, 0) / entries.length;

  // Determine trend
  let trend: 'improving' | 'declining' | 'stable' = 'stable';
  if (last7Days.length >= 3 && last14Days.length >= 7) {
    const diff = avgMood7d - avgMood14d;
    if (diff > 0.5) trend = 'improving';
    else if (diff < -0.5) trend = 'declining';
  }

  // Prepare mood data for charts
  const moodData = entries.map(e => ({
    date: format(new Date(e.entryDate), 'yyyy-MM-dd'),
    mood: e.moodRating,
  })).reverse();

  return {
    avgMood7d: Math.round(avgMood7d * 100) / 100,
    avgMood14d: Math.round(avgMood14d * 100) / 100,
    avgMood30d: Math.round(avgMood30d * 100) / 100,
    trend,
    moodData,
  };
}

/**
 * Analyze emotion distribution
 */
export async function analyzeEmotionDistribution(
  userId: number,
  days: number = 30
): Promise<Record<EmotionCategory, number>> {
  const startDate = subDays(new Date(), days);

  const entries = await JournalEntry.findAll({
    where: {
      userId,
      entryDate: {
        [Op.gte]: startDate,
      },
      status: 'published',
    },
  });

  const distribution: Record<EmotionCategory, number> = {
    happy: 0,
    sad: 0,
    anxious: 0,
    angry: 0,
    neutral: 0,
    stressed: 0,
    energetic: 0,
  };

  entries.forEach(entry => {
    distribution[entry.emotionCategory]++;
  });

  return distribution;
}

/**
 * Analyze activity correlation with mood
 */
export async function analyzeActivityCorrelation(
  userId: number,
  days: number = 30
): Promise<Array<{ activity: Activity; avgMood: number; count: number }>> {
  const startDate = subDays(new Date(), days);

  const entries = await JournalEntry.findAll({
    where: {
      userId,
      entryDate: {
        [Op.gte]: startDate,
      },
      status: 'published',
    },
  });

  const activityStats: Record<Activity, { total: number; count: number }> = {
    work: { total: 0, count: 0 },
    exercise: { total: 0, count: 0 },
    social: { total: 0, count: 0 },
    relaxation: { total: 0, count: 0 },
    hobby: { total: 0, count: 0 },
    sleep: { total: 0, count: 0 },
  };

  entries.forEach(entry => {
    entry.activities.forEach(activity => {
      activityStats[activity].total += entry.moodRating;
      activityStats[activity].count++;
    });
  });

  return Object.entries(activityStats)
    .map(([activity, stats]) => ({
      activity: activity as Activity,
      avgMood: stats.count > 0 ? Math.round((stats.total / stats.count) * 100) / 100 : 0,
      count: stats.count,
    }))
    .filter(item => item.count > 0)
    .sort((a, b) => b.avgMood - a.avgMood);
}

/**
 * Get comprehensive analysis
 */
export async function getComprehensiveAnalysis(userId: number): Promise<AnalysisResult> {
  const [moodStats, emotionDist, activityCorr] = await Promise.all([
    calculateMoodStatistics(userId),
    analyzeEmotionDistribution(userId),
    analyzeActivityCorrelation(userId),
  ]);

  return {
    avgMood7d: moodStats.avgMood7d,
    avgMood14d: moodStats.avgMood14d,
    avgMood30d: moodStats.avgMood30d,
    trend: moodStats.trend,
    emotionDistribution: emotionDist,
    activityCorrelation: activityCorr,
  };
}
