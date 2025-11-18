/**
 * Simple sentiment analysis for mental health keywords
 */

const NEGATIVE_KEYWORDS = [
  'sad', 'hopeless', 'tired', 'worthless', 'empty', 'depressed',
  'lonely', 'helpless', 'useless', 'failure', 'burden', 'numb',
  'miserable', 'terrible', 'awful', 'horrible', 'crying', 'tears',
  'pain', 'hurt', 'broken', 'lost', 'dark', 'alone'
];

const ANXIETY_KEYWORDS = [
  'worried', 'nervous', 'panic', 'fear', 'anxious', 'stress',
  'overwhelmed', 'tense', 'restless', 'uneasy', 'scared', 'afraid',
  'terrified', 'paranoid', 'anxious', 'tension', 'worry', 'dread',
  'frightened', 'apprehensive', 'frantic', 'jittery'
];

const RED_FLAG_KEYWORDS = [
  'suicide', 'suicidal', 'kill myself', 'end it', 'self-harm',
  'self harm', 'cut myself', 'no point', 'give up', 'better off dead',
  'want to die', 'no reason to live', 'nothing matters', 'ending it',
  'harm myself', 'hurt myself'
];

export interface SentimentAnalysisResult {
  negativeKeywordCount: number;
  anxietyKeywordCount: number;
  redFlagKeywordCount: number;
  foundNegativeKeywords: string[];
  foundAnxietyKeywords: string[];
  foundRedFlagKeywords: string[];
  overallScore: number; // 0-100, lower is more negative
}

export function analyzeSentiment(text: string): SentimentAnalysisResult {
  const lowerText = text.toLowerCase();

  // Find negative keywords
  const foundNegativeKeywords = NEGATIVE_KEYWORDS.filter(keyword =>
    lowerText.includes(keyword)
  );

  // Find anxiety keywords
  const foundAnxietyKeywords = ANXIETY_KEYWORDS.filter(keyword =>
    lowerText.includes(keyword)
  );

  // Find red flag keywords
  const foundRedFlagKeywords = RED_FLAG_KEYWORDS.filter(keyword =>
    lowerText.includes(keyword)
  );

  // Calculate overall sentiment score (0-100)
  // Lower score means more negative sentiment
  const totalKeywords = foundNegativeKeywords.length +
                        foundAnxietyKeywords.length +
                        (foundRedFlagKeywords.length * 3); // Red flags weighted more

  const wordCount = text.split(/\s+/).length;
  const keywordDensity = Math.min((totalKeywords / Math.max(wordCount, 1)) * 100, 100);
  const overallScore = Math.max(0, 100 - (keywordDensity * 10));

  return {
    negativeKeywordCount: foundNegativeKeywords.length,
    anxietyKeywordCount: foundAnxietyKeywords.length,
    redFlagKeywordCount: foundRedFlagKeywords.length,
    foundNegativeKeywords,
    foundAnxietyKeywords,
    foundRedFlagKeywords,
    overallScore: Math.round(overallScore),
  };
}

export function hasHighNegativeSentiment(analysis: SentimentAnalysisResult): boolean {
  return analysis.negativeKeywordCount >= 3 || analysis.overallScore < 40;
}

export function hasHighAnxietySentiment(analysis: SentimentAnalysisResult): boolean {
  return analysis.anxietyKeywordCount >= 3;
}

export function hasRedFlags(analysis: SentimentAnalysisResult): boolean {
  return analysis.redFlagKeywordCount > 0;
}
