import { redirect } from "next/navigation";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { JournalEntry, Alert } from "@/lib/db/models";
import { Op } from "sequelize";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { MoodChart, MoodChartData } from "@/components/dashboard/MoodChart";
import { AlertList } from "@/components/alerts/AlertList";
import {
  BookOpen,
  TrendingUp,
  Flame,
  Calendar,
} from "lucide-react";
import { format, subDays, differenceInDays } from "date-fns";

async function getDashboardData(userId: number) {
  // Get all journal entries for the user
  const entries = await JournalEntry.findAll({
    where: {
      userId,
      status: "published",
    },
    order: [["entryDate", "DESC"]],
  });

  // Calculate stats
  const totalEntries = entries.length;

  // Get entries from the last 7 days for weekly average
  const sevenDaysAgo = subDays(new Date(), 7);
  const recentEntries = entries.filter(
    (entry) => new Date(entry.entryDate) >= sevenDaysAgo
  );

  const avgMoodThisWeek =
    recentEntries.length > 0
      ? recentEntries.reduce((sum, entry) => sum + entry.moodRating, 0) /
        recentEntries.length
      : 0;

  // Calculate current streak (consecutive days with entries)
  let currentStreak = 0;
  if (entries.length > 0) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const sortedEntries = [...entries].sort(
      (a, b) => new Date(b.entryDate).getTime() - new Date(a.entryDate).getTime()
    );

    const mostRecentEntryDate = new Date(sortedEntries[0].entryDate);
    mostRecentEntryDate.setHours(0, 0, 0, 0);

    // Check if the most recent entry is today or yesterday
    const daysSinceLastEntry = differenceInDays(today, mostRecentEntryDate);

    if (daysSinceLastEntry <= 1) {
      const entriesByDate = new Map<string, boolean>();
      sortedEntries.forEach((entry) => {
        const dateKey = format(new Date(entry.entryDate), "yyyy-MM-dd");
        entriesByDate.set(dateKey, true);
      });

      let checkDate = new Date(today);
      if (daysSinceLastEntry === 1) {
        checkDate = subDays(checkDate, 1);
      }

      while (true) {
        const dateKey = format(checkDate, "yyyy-MM-dd");
        if (entriesByDate.has(dateKey)) {
          currentStreak++;
          checkDate = subDays(checkDate, 1);
        } else {
          break;
        }
      }
    }
  }

  // Get last entry date
  const lastEntryDate = entries.length > 0 ? entries[0].entryDate : null;

  // Get active alerts
  const activeAlerts = await Alert.findAll({
    where: {
      userId,
      isAcknowledged: false,
    },
    order: [["detectedAt", "DESC"]],
    limit: 5,
  });

  // Get mood chart data (last 30 days)
  const thirtyDaysAgo = subDays(new Date(), 30);
  const chartData: MoodChartData[] = entries
    .filter((entry) => new Date(entry.entryDate) >= thirtyDaysAgo)
    .sort((a, b) => new Date(a.entryDate).getTime() - new Date(b.entryDate).getTime())
    .map((entry) => ({
      date: format(new Date(entry.entryDate), "yyyy-MM-dd"),
      mood: entry.moodRating,
      emotion: entry.emotionCategory,
    }));

  return {
    stats: {
      totalEntries,
      avgMoodThisWeek: Number(avgMoodThisWeek.toFixed(1)),
      currentStreak,
      lastEntryDate,
      activeAlerts: activeAlerts.length,
    },
    activeAlerts: activeAlerts.map((alert) => ({
      id: alert.id,
      alertType: alert.alertType,
      severity: alert.severity,
      title: alert.title,
      description: alert.description,
      recommendations: alert.recommendations,
      detectedAt: alert.detectedAt,
      isAcknowledged: alert.isAcknowledged,
    })),
    chartData,
  };
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/login");
  }

  const userId = parseInt(session.user.id);
  const { stats, activeAlerts, chartData } = await getDashboardData(userId);

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, {session.user.name || session.user.email}!
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Entries"
          value={stats.totalEntries}
          icon={BookOpen}
        />
        <StatsCard
          title="Average Mood (7d)"
          value={stats.avgMoodThisWeek > 0 ? stats.avgMoodThisWeek : "N/A"}
          icon={TrendingUp}
        />
        <StatsCard
          title="Current Streak"
          value={`${stats.currentStreak} days`}
          icon={Flame}
        />
        <StatsCard
          title="Last Entry"
          value={
            stats.lastEntryDate
              ? format(new Date(stats.lastEntryDate), "MMM dd")
              : "Never"
          }
          icon={Calendar}
        />
      </div>

      {/* Active Alerts */}
      {activeAlerts.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight">
            Active Alerts
          </h2>
          <AlertList alerts={activeAlerts} />
        </div>
      )}

      {/* Mood Chart */}
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">Mood Trend</h2>
        <MoodChart data={chartData} />
      </div>

      {/* Quick Actions */}
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">Quick Actions</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <a
            href="/journal/new"
            className="flex flex-col items-center justify-center p-6 border rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors"
          >
            <BookOpen className="h-8 w-8 mb-2" />
            <span className="font-medium">New Entry</span>
          </a>
          <a
            href="/journal"
            className="flex flex-col items-center justify-center p-6 border rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors"
          >
            <Calendar className="h-8 w-8 mb-2" />
            <span className="font-medium">View Entries</span>
          </a>
          <a
            href="/insights"
            className="flex flex-col items-center justify-center p-6 border rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors"
          >
            <TrendingUp className="h-8 w-8 mb-2" />
            <span className="font-medium">View Insights</span>
          </a>
        </div>
      </div>
    </div>
  );
}
