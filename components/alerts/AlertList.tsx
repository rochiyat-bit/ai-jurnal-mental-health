"use client";

import * as React from "react";
import { AlertCard } from "./AlertCard";
import { AlertType, AlertSeverity } from "@/types";
import { useRouter } from "next/navigation";

export interface AlertListProps {
  alerts: Array<{
    id: number;
    alertType: AlertType;
    severity: AlertSeverity;
    title: string;
    description: string;
    recommendations: string | null;
    detectedAt: Date;
    isAcknowledged: boolean;
  }>;
}

export function AlertList({ alerts }: AlertListProps) {
  const router = useRouter();
  const [isAcknowledging, setIsAcknowledging] = React.useState<number | null>(
    null
  );

  const handleAcknowledge = async (alertId: number) => {
    setIsAcknowledging(alertId);

    try {
      const response = await fetch(`/api/alerts/${alertId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ isAcknowledged: true }),
      });

      if (!response.ok) {
        throw new Error("Failed to acknowledge alert");
      }

      // Refresh the page to get updated data
      router.refresh();
    } catch (error) {
      console.error("Error acknowledging alert:", error);
      alert("Failed to acknowledge alert. Please try again.");
    } finally {
      setIsAcknowledging(null);
    }
  };

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {alerts.map((alert) => (
        <AlertCard
          key={alert.id}
          alert={alert}
          onAcknowledge={
            isAcknowledging === alert.id ? undefined : handleAcknowledge
          }
        />
      ))}
    </div>
  );
}
