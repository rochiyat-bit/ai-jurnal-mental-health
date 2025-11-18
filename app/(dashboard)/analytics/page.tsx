import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { getComprehensiveAnalysis } from '@/lib/analysis/moodAnalyzer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MoodChart } from '@/components/dashboard';
import { Badge } from '@/components/ui/badge';
import { EMOTION_COLORS, ACTIVITY_LABELS } from '@/types';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export default async function AnalyticsPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect('/login');
  }

  const analysis = await getComprehensiveAnalysis(parseInt(session.user.id));

  const trendIcon = analysis.trend === 'improving'
    ? <TrendingUp className="h-5 w-5 text-green-500" />
    : analysis.trend === 'declining'
    ? <TrendingDown className="h-5 w-5 text-red-500" />
    : <Minus className="h-5 w-5 text-gray-500" />;

  return (
    <div className="container mx-auto p-6 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Analytics & Insights</h1>
        <p className="text-muted-foreground mt-2">
          Deep insights into your mental health patterns and trends
        </p>
      </div>

      {/* Mood Trend Overview */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>7-Day Average</CardDescription>
            <CardTitle className="text-3xl">
              {analysis.avgMood7d > 0 ? analysis.avgMood7d.toFixed(1) : 'N/A'}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>14-Day Average</CardDescription>
            <CardTitle className="text-3xl">
              {analysis.avgMood14d > 0 ? analysis.avgMood14d.toFixed(1) : 'N/A'}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>30-Day Average</CardDescription>
            <CardTitle className="text-3xl flex items-center gap-2">
              {analysis.avgMood30d > 0 ? analysis.avgMood30d.toFixed(1) : 'N/A'}
              {trendIcon}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground capitalize">
              Trend: {analysis.trend}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Emotion Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Emotion Distribution (Last 30 Days)</CardTitle>
          <CardDescription>How often you experienced each emotion</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(analysis.emotionDistribution).map(([emotion, count]) => (
              <div
                key={emotion}
                className="flex flex-col items-center p-4 rounded-lg border"
                style={{ borderColor: EMOTION_COLORS[emotion as keyof typeof EMOTION_COLORS] }}
              >
                <div className="text-2xl font-bold">{count}</div>
                <div className="text-sm capitalize mt-1">{emotion}</div>
                <Badge
                  variant="outline"
                  className="mt-2"
                  style={{
                    borderColor: EMOTION_COLORS[emotion as keyof typeof EMOTION_COLORS],
                    color: EMOTION_COLORS[emotion as keyof typeof EMOTION_COLORS],
                  }}
                >
                  {count > 0 ? `${((count / Object.values(analysis.emotionDistribution).reduce((a, b) => a + b, 0)) * 100).toFixed(0)}%` : '0%'}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Activity Correlation */}
      <Card>
        <CardHeader>
          <CardTitle>Activity & Mood Correlation</CardTitle>
          <CardDescription>
            Activities ranked by their correlation with positive mood
          </CardDescription>
        </CardHeader>
        <CardContent>
          {analysis.activityCorrelation.length > 0 ? (
            <div className="space-y-3">
              {analysis.activityCorrelation.map((item) => (
                <div key={item.activity} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <div className="font-medium">{ACTIVITY_LABELS[item.activity]}</div>
                    <Badge variant="secondary">{item.count} times</Badge>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-lg">{item.avgMood.toFixed(1)}</div>
                    <div className="text-xs text-muted-foreground">Avg Mood</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-8">
              No activity data available yet. Keep journaling!
            </p>
          )}
        </CardContent>
      </Card>

      {/* Insights & Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>Personalized Insights</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {analysis.avgMood30d > 0 && (
            <>
              {analysis.trend === 'improving' && (
                <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
                  <h4 className="font-semibold text-green-900 dark:text-green-100 mb-2">
                    Positive Trend Detected 📈
                  </h4>
                  <p className="text-sm text-green-800 dark:text-green-200">
                    Your mood has been improving! Keep up the good work with the activities that make you feel better.
                  </p>
                </div>
              )}
              {analysis.trend === 'declining' && (
                <div className="p-4 bg-orange-50 dark:bg-orange-950 rounded-lg border border-orange-200 dark:border-orange-800">
                  <h4 className="font-semibold text-orange-900 dark:text-orange-100 mb-2">
                    Mood Declining 📉
                  </h4>
                  <p className="text-sm text-orange-800 dark:text-orange-200">
                    Your mood has been declining lately. Consider reaching out to someone you trust or engaging in activities you enjoy.
                  </p>
                </div>
              )}
              {analysis.activityCorrelation.length > 0 && (
                <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
                  <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                    Best Activity for You 🌟
                  </h4>
                  <p className="text-sm text-blue-800 dark:text-blue-200">
                    <strong>{ACTIVITY_LABELS[analysis.activityCorrelation[0].activity]}</strong> has the highest correlation with your positive mood (avg {analysis.activityCorrelation[0].avgMood.toFixed(1)}). Try to do it more often!
                  </p>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
