"use client";

import * as React from "react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertType, AlertSeverity } from "@/types";
import { cn } from "@/lib/utils";
import {
  AlertCircle,
  AlertTriangle,
  Info,
  TrendingDown,
  Brain,
  Moon,
} from "lucide-react";

export interface AlertCardProps {
  alert: {
    id: number;
    alertType: AlertType;
    severity: AlertSeverity;
    title: string;
    description: string;
    recommendations: string | null;
    detectedAt: Date;
    isAcknowledged: boolean;
  };
  onAcknowledge?: (alertId: number) => void;
  className?: string;
}

const severityConfig = {
  info: {
    color: "border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-950",
    icon: Info,
    iconColor: "text-blue-600 dark:text-blue-400",
  },
  warning: {
    color: "border-orange-200 bg-orange-50 dark:border-orange-900 dark:bg-orange-950",
    icon: AlertTriangle,
    iconColor: "text-orange-600 dark:text-orange-400",
  },
  critical: {
    color: "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950",
    icon: AlertCircle,
    iconColor: "text-red-600 dark:text-red-400",
  },
};

const alertTypeIcons = {
  depression_pattern: Brain,
  anxiety_pattern: Brain,
  red_flag: AlertCircle,
  sleep_issue: Moon,
  declining_mood: TrendingDown,
};

export function AlertCard({ alert, onAcknowledge, className }: AlertCardProps) {
  const config = severityConfig[alert.severity];
  const SeverityIcon = config.icon;
  const TypeIcon = alertTypeIcons[alert.alertType];

  const handleAcknowledge = () => {
    if (onAcknowledge) {
      onAcknowledge(alert.id);
    }
  };

  return (
    <Card
      className={cn(
        "border-l-4 transition-all hover:shadow-md",
        config.color,
        alert.isAcknowledged && "opacity-60",
        className
      )}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 mt-0.5">
            <SeverityIcon className={cn("h-5 w-5", config.iconColor)} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <TypeIcon className={cn("h-4 w-4", config.iconColor)} />
              <h3 className="font-semibold text-sm leading-none">
                {alert.title}
              </h3>
            </div>
            <p className="text-xs text-muted-foreground">
              Detected on {new Date(alert.detectedAt).toLocaleDateString()}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pb-3">
        <p className="text-sm text-foreground/90 mb-3">{alert.description}</p>
        {alert.recommendations && (
          <div className={cn("rounded-md p-3 text-sm",
            alert.severity === "info" && "bg-blue-100 dark:bg-blue-900/30",
            alert.severity === "warning" && "bg-orange-100 dark:bg-orange-900/30",
            alert.severity === "critical" && "bg-red-100 dark:bg-red-900/30"
          )}>
            <p className="font-medium text-xs mb-1">Recommendations:</p>
            <p className="text-xs leading-relaxed">{alert.recommendations}</p>
          </div>
        )}
      </CardContent>
      {!alert.isAcknowledged && onAcknowledge && (
        <CardFooter className="pt-0">
          <Button
            onClick={handleAcknowledge}
            variant="outline"
            size="sm"
            className="w-full"
          >
            Acknowledge
          </Button>
        </CardFooter>
      )}
      {alert.isAcknowledged && (
        <CardFooter className="pt-0">
          <p className="text-xs text-muted-foreground italic">
            Acknowledged on {new Date(alert.acknowledgedAt || alert.detectedAt).toLocaleDateString()}
          </p>
        </CardFooter>
      )}
    </Card>
  );
}
