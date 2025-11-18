"use client";

import { format } from "date-fns";
import { Edit, Trash2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MOOD_EMOJIS, EMOTION_COLORS, EmotionCategory } from "@/types";

interface JournalEntry {
  id: number;
  entryDate: Date | string;
  moodRating: number;
  emotionCategory: EmotionCategory;
  content: string;
  activities: string[];
  sleepQuality: number | null;
  energyLevel: number | null;
  tags: string[];
  status: "draft" | "published";
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

interface JournalCardProps {
  entry: JournalEntry;
  onEdit?: (id: number) => void;
  onDelete?: (id: number) => void;
}

export default function JournalCard({
  entry,
  onEdit,
  onDelete,
}: JournalCardProps) {
  const getMoodEmoji = (rating: number): string => {
    return MOOD_EMOJIS[rating] || "😐";
  };

  const getEmotionColor = (emotion: EmotionCategory): string => {
    return EMOTION_COLORS[emotion] || "#6b7280";
  };

  const formatDate = (date: Date | string): string => {
    const dateObj = typeof date === "string" ? new Date(date) : date;
    return format(dateObj, "MMM dd, yyyy 'at' h:mm a");
  };

  const getExcerpt = (text: string, maxLength: number = 150): string => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength).trim() + "...";
  };

  return (
    <Card className="w-full hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="flex items-center gap-2">
              <span className="text-3xl">{getMoodEmoji(entry.moodRating)}</span>
              <span className="text-lg">
                {formatDate(entry.entryDate)}
              </span>
              {entry.status === "draft" && (
                <Badge variant="outline" className="ml-2">
                  Draft
                </Badge>
              )}
            </CardTitle>
            <CardDescription className="mt-1">
              Mood: {entry.moodRating}/10
            </CardDescription>
          </div>
          <div className="flex gap-2">
            {onEdit && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onEdit(entry.id)}
                aria-label="Edit entry"
              >
                <Edit className="h-4 w-4" />
              </Button>
            )}
            {onDelete && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onDelete(entry.id)}
                aria-label="Delete entry"
                className="text-red-500 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Emotion Badge */}
        <div>
          <Badge
            style={{
              backgroundColor: getEmotionColor(entry.emotionCategory),
              color: "white",
            }}
          >
            {entry.emotionCategory.charAt(0).toUpperCase() +
              entry.emotionCategory.slice(1)}
          </Badge>
        </div>

        {/* Content Excerpt */}
        <p className="text-gray-700 leading-relaxed">
          {getExcerpt(entry.content)}
        </p>

        {/* Activities */}
        {entry.activities.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {entry.activities.map((activity) => (
              <Badge key={activity} variant="outline" className="text-xs">
                {activity.charAt(0).toUpperCase() + activity.slice(1)}
              </Badge>
            ))}
          </div>
        )}

        {/* Sleep & Energy */}
        <div className="flex gap-4 text-sm text-gray-600">
          {entry.sleepQuality !== null && (
            <div className="flex items-center gap-1">
              <span>Sleep:</span>
              <span className="font-medium">
                {"⭐".repeat(entry.sleepQuality)}
              </span>
            </div>
          )}
          {entry.energyLevel !== null && (
            <div className="flex items-center gap-1">
              <span>Energy:</span>
              <span className="font-medium">
                {"⚡".repeat(entry.energyLevel)}
              </span>
            </div>
          )}
        </div>
      </CardContent>

      {/* Tags */}
      {entry.tags.length > 0 && (
        <CardFooter className="flex flex-wrap gap-2">
          {entry.tags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs"
            >
              #{tag}
            </span>
          ))}
        </CardFooter>
      )}
    </Card>
  );
}
