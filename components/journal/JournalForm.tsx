"use client";

import { useState } from "react";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  EmotionCategory,
  Activity,
  JournalFormData,
  MOOD_EMOJIS,
  ACTIVITY_LABELS,
} from "@/types";
import { Star } from "lucide-react";

// Validation schema
const journalFormSchema = z.object({
  entryDate: z.date(),
  moodRating: z.number().min(1).max(10),
  emotionCategory: z.enum([
    "happy",
    "sad",
    "anxious",
    "angry",
    "neutral",
    "stressed",
    "energetic",
  ]),
  content: z.string().min(1, "Content is required"),
  activities: z.array(
    z.enum(["work", "exercise", "social", "relaxation", "hobby", "sleep"])
  ),
  sleepQuality: z.number().min(1).max(5).nullable(),
  energyLevel: z.number().min(1).max(5).nullable(),
  tags: z.array(z.string()),
  status: z.enum(["draft", "published"]).default("published"),
});

interface JournalFormProps {
  initialData?: Partial<JournalFormData>;
  onSubmit: (data: JournalFormData) => Promise<void>;
  isSubmitting?: boolean;
}

const emotionOptions: { value: EmotionCategory; label: string }[] = [
  { value: "happy", label: "Happy" },
  { value: "sad", label: "Sad" },
  { value: "anxious", label: "Anxious" },
  { value: "angry", label: "Angry" },
  { value: "neutral", label: "Neutral" },
  { value: "stressed", label: "Stressed" },
  { value: "energetic", label: "Energetic" },
];

const activityOptions: { value: Activity; label: string }[] = [
  { value: "work", label: "Work" },
  { value: "exercise", label: "Exercise" },
  { value: "social", label: "Social" },
  { value: "relaxation", label: "Relaxation" },
  { value: "hobby", label: "Hobby" },
  { value: "sleep", label: "Sleep" },
];

export default function JournalForm({
  initialData,
  onSubmit,
  isSubmitting = false,
}: JournalFormProps) {
  const [formData, setFormData] = useState<JournalFormData>({
    entryDate: initialData?.entryDate || new Date(),
    moodRating: initialData?.moodRating || 5,
    emotionCategory: initialData?.emotionCategory || "neutral",
    content: initialData?.content || "",
    activities: initialData?.activities || [],
    sleepQuality: initialData?.sleepQuality || null,
    energyLevel: initialData?.energyLevel || null,
    tags: initialData?.tags || [],
    status: initialData?.status || "published",
  });

  const [tagInput, setTagInput] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleMoodChange = (value: number[]) => {
    setFormData({ ...formData, moodRating: value[0] });
  };

  const handleActivityToggle = (activity: Activity) => {
    const activities = formData.activities.includes(activity)
      ? formData.activities.filter((a) => a !== activity)
      : [...formData.activities, activity];
    setFormData({ ...formData, activities });
  };

  const handleAddTag = () => {
    const trimmedTag = tagInput.trim();
    if (trimmedTag && !formData.tags.includes(trimmedTag)) {
      setFormData({ ...formData, tags: [...formData.tags, trimmedTag] });
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter((tag) => tag !== tagToRemove),
    });
  };

  const handleSubmit = async (e: React.FormEvent, status: "draft" | "published") => {
    e.preventDefault();
    setErrors({});

    try {
      const dataToSubmit = { ...formData, status };
      const validatedData = journalFormSchema.parse(dataToSubmit);
      await onSubmit(validatedData);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        error.errors.forEach((err) => {
          if (err.path[0]) {
            newErrors[err.path[0].toString()] = err.message;
          }
        });
        setErrors(newErrors);
      }
    }
  };

  const renderStars = (
    count: number,
    value: number | null,
    onChange: (value: number | null) => void
  ) => {
    return (
      <div className="flex gap-1">
        {[...Array(count)].map((_, index) => (
          <button
            key={index}
            type="button"
            onClick={() => onChange(index + 1)}
            className="focus:outline-none"
          >
            <Star
              className={`h-6 w-6 ${
                value && index < value
                  ? "fill-yellow-400 text-yellow-400"
                  : "text-gray-300"
              }`}
            />
          </button>
        ))}
        {value !== null && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="ml-2 text-sm text-gray-500 hover:text-gray-700"
          >
            Clear
          </button>
        )}
      </div>
    );
  };

  const getMoodEmoji = (rating: number): string => {
    return MOOD_EMOJIS[rating] || "😐";
  };

  return (
    <form className="space-y-6">
      {/* Mood Rating */}
      <div className="space-y-2">
        <Label htmlFor="moodRating">
          Mood Rating: {formData.moodRating} {getMoodEmoji(formData.moodRating)}
        </Label>
        <Slider
          id="moodRating"
          min={1}
          max={10}
          step={1}
          value={[formData.moodRating]}
          onValueChange={handleMoodChange}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-gray-500">
          <span>1 - Very Low</span>
          <span>10 - Excellent</span>
        </div>
        {errors.moodRating && (
          <p className="text-sm text-red-500">{errors.moodRating}</p>
        )}
      </div>

      {/* Emotion Category */}
      <div className="space-y-2">
        <Label htmlFor="emotionCategory">Emotion</Label>
        <Select
          value={formData.emotionCategory}
          onValueChange={(value: EmotionCategory) =>
            setFormData({ ...formData, emotionCategory: value })
          }
        >
          <SelectTrigger id="emotionCategory">
            <SelectValue placeholder="Select emotion" />
          </SelectTrigger>
          <SelectContent>
            {emotionOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.emotionCategory && (
          <p className="text-sm text-red-500">{errors.emotionCategory}</p>
        )}
      </div>

      {/* Content */}
      <div className="space-y-2">
        <Label htmlFor="content">How are you feeling today?</Label>
        <Textarea
          id="content"
          value={formData.content}
          onChange={(e) =>
            setFormData({ ...formData, content: e.target.value })
          }
          placeholder="Write about your day, thoughts, and feelings..."
          rows={6}
          className="resize-none"
        />
        {errors.content && (
          <p className="text-sm text-red-500">{errors.content}</p>
        )}
      </div>

      {/* Activities */}
      <div className="space-y-2">
        <Label>Activities</Label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {activityOptions.map((activity) => (
            <label
              key={activity.value}
              className="flex items-center space-x-2 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={formData.activities.includes(activity.value)}
                onChange={() => handleActivityToggle(activity.value)}
                className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
              />
              <span className="text-sm">{activity.label}</span>
            </label>
          ))}
        </div>
        {errors.activities && (
          <p className="text-sm text-red-500">{errors.activities}</p>
        )}
      </div>

      {/* Sleep Quality */}
      <div className="space-y-2">
        <Label>Sleep Quality</Label>
        {renderStars(5, formData.sleepQuality, (value) =>
          setFormData({ ...formData, sleepQuality: value })
        )}
        {errors.sleepQuality && (
          <p className="text-sm text-red-500">{errors.sleepQuality}</p>
        )}
      </div>

      {/* Energy Level */}
      <div className="space-y-2">
        <Label>Energy Level</Label>
        {renderStars(5, formData.energyLevel, (value) =>
          setFormData({ ...formData, energyLevel: value })
        )}
        {errors.energyLevel && (
          <p className="text-sm text-red-500">{errors.energyLevel}</p>
        )}
      </div>

      {/* Tags */}
      <div className="space-y-2">
        <Label htmlFor="tagInput">Tags</Label>
        <div className="flex gap-2">
          <Input
            id="tagInput"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddTag();
              }
            }}
            placeholder="Add a tag..."
          />
          <Button type="button" onClick={handleAddTag} variant="outline">
            Add
          </Button>
        </div>
        {formData.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {formData.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
        {errors.tags && <p className="text-sm text-red-500">{errors.tags}</p>}
      </div>

      {/* Submit Buttons */}
      <div className="flex gap-4">
        <Button
          type="submit"
          onClick={(e) => handleSubmit(e, "published")}
          disabled={isSubmitting}
          className="flex-1"
        >
          {isSubmitting ? "Saving..." : "Save Entry"}
        </Button>
        <Button
          type="button"
          onClick={(e) => handleSubmit(e, "draft")}
          disabled={isSubmitting}
          variant="outline"
        >
          Save as Draft
        </Button>
      </div>
    </form>
  );
}
