import { JournalEntry, Alert } from '@/lib/db/models';
import { PatternDetectionResult } from '@/types';
import { Op } from 'sequelize';
import { subDays } from 'date-fns';
import { analyzeSentiment } from './sentimentAnalysis';

/**
 * Detect depression pattern
 * Criteria:
 * - Mood rating consistently < 4 for 7+ days
 * - High frequency of negative keywords
 * - Significant mood drop (>3 points) in 3 days
 */
async function detectDepressionPattern(
  userId: number,
  entries: JournalEntry[]
): Promise<{ detected: boolean; details: any }> {
  if (entries.length < 7) {
    return { detected: false, details: {} };
  }

  // Check last 7 days for consistently low mood
  const last7Days = entries.slice(0, 7);
  const lowMoodDays = last7Days.filter(e => e.moodRating < 4).length;

  // Check for mood drop
  let significantDrop = false;
  let moodDropDays = 0;
  for (let i = 0; i < Math.min(3, entries.length - 1); i++) {
    const diff = entries[i + 1].moodRating - entries[i].moodRating;
    if (diff >= 3) {
      significantDrop = true;
      moodDropDays = i + 1;
      break;
    }
  }

  // Analyze sentiment in recent entries
  const recentContents = entries.slice(0, 5).map(e => e.content).join(' ');
  const sentiment = analyzeSentiment(recentContents);

  const detected = lowMoodDays >= 7 || (lowMoodDays >= 5 && sentiment.negativeKeywordCount >= 5);

  return {
    detected,
    details: {
      lowMoodDays,
      significantDrop,
      moodDropDays,
      negativeKeywords: sentiment.foundNegativeKeywords.slice(0, 5),
    },
  };
}

/**
 * Detect anxiety pattern
 * Criteria:
 * - Category "anxious/stressed" appears >4 times in a week
 * - High frequency of anxiety-related keywords
 * - Sleep quality consistently < 3 for 5+ days
 */
async function detectAnxietyPattern(
  userId: number,
  entries: JournalEntry[]
): Promise<{ detected: boolean; details: any }> {
  if (entries.length < 5) {
    return { detected: false, details: {} };
  }

  // Count anxious/stressed entries in last 7 days
  const last7Days = entries.slice(0, 7);
  const anxiousCount = last7Days.filter(
    e => e.emotionCategory === 'anxious' || e.emotionCategory === 'stressed'
  ).length;

  // Check sleep quality
  const poorSleepDays = entries
    .slice(0, 7)
    .filter(e => e.sleepQuality !== null && e.sleepQuality < 3).length;

  // Analyze for anxiety keywords
  const recentContents = entries.slice(0, 5).map(e => e.content).join(' ');
  const sentiment = analyzeSentiment(recentContents);

  const detected = anxiousCount >= 4 || (anxiousCount >= 3 && sentiment.anxietyKeywordCount >= 4) || poorSleepDays >= 5;

  return {
    detected,
    details: {
      anxiousCount,
      poorSleepDays,
      anxietyKeywords: sentiment.foundAnxietyKeywords.slice(0, 5),
    },
  };
}

/**
 * Detect red flags (critical keywords)
 * This requires immediate attention
 */
async function detectRedFlags(
  userId: number,
  entries: JournalEntry[]
): Promise<{ detected: boolean; details: any }> {
  // Check all recent entries (last 14 days)
  const allContents = entries.map(e => e.content).join(' ');
  const sentiment = analyzeSentiment(allContents);

  const detected = sentiment.redFlagKeywordCount > 0;

  return {
    detected,
    details: {
      criticalKeywords: sentiment.foundRedFlagKeywords,
      foundInRecentDays: entries.length,
    },
  };
}

/**
 * Detect sleep issues
 */
async function detectSleepIssue(
  userId: number,
  entries: JournalEntry[]
): Promise<{ detected: boolean; details: any }> {
  if (entries.length < 5) {
    return { detected: false, details: {} };
  }

  const entriesWithSleep = entries.filter(e => e.sleepQuality !== null);

  if (entriesWithSleep.length < 5) {
    return { detected: false, details: {} };
  }

  const poorSleepDays = entriesWithSleep
    .slice(0, 7)
    .filter(e => e.sleepQuality! < 3).length;

  const detected = poorSleepDays >= 5;

  return {
    detected,
    details: {
      poorSleepDays,
      totalDaysTracked: entriesWithSleep.length,
    },
  };
}

/**
 * Detect declining mood trend
 */
async function detectDecliningMood(
  userId: number,
  entries: JournalEntry[]
): Promise<{ detected: boolean; details: any }> {
  if (entries.length < 14) {
    return { detected: false, details: {} };
  }

  // Compare first 7 days vs last 7 days average
  const recent7 = entries.slice(0, 7);
  const previous7 = entries.slice(7, 14);

  const avgRecent = recent7.reduce((sum, e) => sum + e.moodRating, 0) / recent7.length;
  const avgPrevious = previous7.reduce((sum, e) => sum + e.moodRating, 0) / previous7.length;

  const decline = avgPrevious - avgRecent;
  const declineRate = decline / avgPrevious;

  const detected = declineRate > 0.3; // 30% decline

  return {
    detected,
    details: {
      moodDecline: Math.round(decline * 100) / 100,
      declineRate: Math.round(declineRate * 100),
    },
  };
}

/**
 * Main pattern detection function
 */
export async function detectPatterns(userId: number): Promise<PatternDetectionResult> {
  // Fetch recent entries (last 30 days)
  const thirtyDaysAgo = subDays(new Date(), 30);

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
      hasDepressionPattern: false,
      hasAnxietyPattern: false,
      hasRedFlag: false,
      hasSleepIssue: false,
      details: {},
    };
  }

  // Run all detections in parallel
  const [depression, anxiety, redFlag, sleepIssue, decliningMood] = await Promise.all([
    detectDepressionPattern(userId, entries),
    detectAnxietyPattern(userId, entries),
    detectRedFlags(userId, entries),
    detectSleepIssue(userId, entries),
    detectDecliningMood(userId, entries),
  ]);

  return {
    hasDepressionPattern: depression.detected,
    hasAnxietyPattern: anxiety.detected,
    hasRedFlag: redFlag.detected,
    hasSleepIssue: sleepIssue.detected,
    details: {
      depression: depression.details,
      anxiety: anxiety.details,
      redFlag: redFlag.details,
      sleepIssue: sleepIssue.details,
      decliningMood: decliningMood.details,
    },
  };
}

/**
 * Create alerts based on pattern detection
 */
export async function createAlertsFromPatterns(
  userId: number,
  patterns: PatternDetectionResult
): Promise<void> {
  const alertsToCreate: Array<{
    userId: number;
    alertType: string;
    severity: 'info' | 'warning' | 'critical';
    title: string;
    description: string;
    recommendations: string;
  }> = [];

  // Red flag alert (highest priority)
  if (patterns.hasRedFlag) {
    const keywords = patterns.details.redFlag?.criticalKeywords?.join(', ') || '';
    alertsToCreate.push({
      userId,
      alertType: 'red_flag',
      severity: 'critical',
      title: 'Critical: Concerning Content Detected',
      description: `We've detected concerning keywords in your recent journal entries. This may indicate you're experiencing severe distress.`,
      recommendations: `Please reach out to a mental health professional immediately. If you're in crisis, contact:\n- National Crisis Hotline: 119 (Indonesia)\n- Mental Health Crisis: 021-500-454\n- Emergency Services: 112\n\nYou don't have to go through this alone.`,
    });
  }

  // Depression pattern alert
  if (patterns.hasDepressionPattern) {
    const days = patterns.details.depression?.lowMoodDays || 0;
    alertsToCreate.push({
      userId,
      alertType: 'depression_pattern',
      severity: 'warning',
      title: 'Pattern Detected: Persistent Low Mood',
      description: `Your mood has been consistently low for ${days} days. This pattern may indicate symptoms of depression.`,
      recommendations: `Consider:\n- Scheduling an appointment with a mental health professional\n- Talking to someone you trust about how you're feeling\n- Engaging in activities that previously brought you joy\n- Maintaining a regular sleep schedule and eating well\n\nRemember: Depression is treatable, and help is available.`,
    });
  }

  // Anxiety pattern alert
  if (patterns.hasAnxietyPattern) {
    const count = patterns.details.anxiety?.anxiousCount || 0;
    alertsToCreate.push({
      userId,
      alertType: 'anxiety_pattern',
      severity: 'warning',
      title: 'Pattern Detected: Elevated Anxiety',
      description: `You've reported feeling anxious or stressed ${count} times in the past week. Your anxiety levels appear elevated.`,
      recommendations: `Try these coping strategies:\n- Practice deep breathing exercises (4-7-8 technique)\n- Try progressive muscle relaxation\n- Limit caffeine and alcohol intake\n- Engage in regular physical activity\n- Consider speaking with a therapist who specializes in anxiety\n\nAnxiety is manageable with the right support and techniques.`,
    });
  }

  // Sleep issue alert
  if (patterns.hasSleepIssue) {
    const days = patterns.details.sleepIssue?.poorSleepDays || 0;
    alertsToCreate.push({
      userId,
      alertType: 'sleep_issue',
      severity: 'info',
      title: 'Pattern Detected: Sleep Quality Issues',
      description: `You've reported poor sleep quality for ${days} days. Sleep is crucial for mental health.`,
      recommendations: `Improve your sleep hygiene:\n- Maintain a consistent sleep schedule\n- Avoid screens 1 hour before bed\n- Create a relaxing bedtime routine\n- Keep your bedroom cool, dark, and quiet\n- Limit caffeine after 2 PM\n\nIf sleep problems persist, consult a healthcare provider.`,
    });
  }

  // Create all alerts
  for (const alertData of alertsToCreate) {
    // Check if similar alert exists in last 7 days to avoid duplicates
    const sevenDaysAgo = subDays(new Date(), 7);
    const existingAlert = await Alert.findOne({
      where: {
        userId,
        alertType: alertData.alertType,
        detectedAt: {
          [Op.gte]: sevenDaysAgo,
        },
      },
    });

    if (!existingAlert) {
      await Alert.create(alertData);
    }
  }
}
