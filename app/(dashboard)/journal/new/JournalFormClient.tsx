"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import JournalForm from "@/components/journal/JournalForm";
import { JournalFormData } from "@/types";

export default function JournalFormClient() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (data: JournalFormData) => {
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/journal", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          entryDate: data.entryDate.toISOString(),
          moodRating: data.moodRating,
          emotionCategory: data.emotionCategory,
          content: data.content,
          activities: data.activities,
          sleepQuality: data.sleepQuality,
          energyLevel: data.energyLevel,
          tags: data.tags,
          status: data.status,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to create journal entry");
      }

      // Redirect to dashboard on success
      router.push("/journal");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-md">
          {error}
        </div>
      )}
      <JournalForm onSubmit={handleSubmit} isSubmitting={isSubmitting} />
    </div>
  );
}
