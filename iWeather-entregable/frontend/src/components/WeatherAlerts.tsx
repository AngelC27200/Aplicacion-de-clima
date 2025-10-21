import { AlertTriangle, Info, AlertCircle, X } from "lucide-react";
import type { WeatherAlert } from "@shared/schema";
import { useState } from "react";

interface WeatherAlertsProps {
  alerts: WeatherAlert[];
}

export function WeatherAlerts({ alerts }: WeatherAlertsProps) {
  const [dismissed, setDismissed] = useState<Set<number>>(new Set());

  if (!alerts || alerts.length === 0) {
    return null;
  }

  const visibleAlerts = alerts.filter((_, index) => !dismissed.has(index));

  if (visibleAlerts.length === 0) {
    return null;
  }

  const getSeverityStyles = (severity: WeatherAlert["severity"]) => {
    switch (severity) {
      case "extreme":
        return "bg-destructive/15 border-destructive text-destructive";
      case "severe":
        return "bg-orange-500/15 border-orange-500 text-orange-700 dark:text-orange-400";
      case "moderate":
        return "bg-yellow-500/15 border-yellow-500 text-yellow-700 dark:text-yellow-400";
      case "minor":
        return "bg-blue-500/15 border-blue-500 text-blue-700 dark:text-blue-400";
    }
  };

  const getSeverityIcon = (severity: WeatherAlert["severity"]) => {
    switch (severity) {
      case "extreme":
      case "severe":
        return <AlertTriangle className="h-5 w-5 flex-shrink-0" />;
      case "moderate":
        return <AlertCircle className="h-5 w-5 flex-shrink-0" />;
      case "minor":
        return <Info className="h-5 w-5 flex-shrink-0" />;
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleString("es-MX", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-3" data-testid="weather-alerts">
      {alerts.map((alert, index) => {
        if (dismissed.has(index)) return null;

        return (
          <div
            key={index}
            className={`rounded-lg border-l-4 p-4 ${getSeverityStyles(alert.severity)}`}
            data-testid={`alert-${index}`}
          >
            <div className="flex items-start gap-3">
              {getSeverityIcon(alert.severity)}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-semibold text-sm" data-testid={`alert-event-${index}`}>
                    {alert.event}
                  </h4>
                  <button
                    onClick={() => setDismissed(new Set(dismissed).add(index))}
                    className="hover-elevate active-elevate-2 rounded p-1"
                    aria-label="Cerrar alerta"
                    data-testid={`button-dismiss-alert-${index}`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-xs mt-1 opacity-90" data-testid={`alert-description-${index}`}>
                  {alert.description}
                </p>
                <p className="text-xs mt-2 opacity-75">
                  {formatDate(alert.start)} - {formatDate(alert.end)}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
