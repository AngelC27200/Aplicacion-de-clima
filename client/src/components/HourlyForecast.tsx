import { Card } from "@/components/ui/card";
import type { HourlyData } from "@shared/schema";

interface HourlyForecastProps {
  hourlyData: HourlyData[];
}

export function HourlyForecast({ hourlyData }: HourlyForecastProps) {
  const displayData = hourlyData.filter((_, index) => index % 1 === 0).slice(0, 7);
  
  const maxTemp = Math.max(...displayData.map((d) => d.temperature));
  const minTemp = Math.min(...displayData.map((d) => d.temperature));
  const tempRange = maxTemp - minTemp || 1; // Prevent division by zero

  const getYPosition = (temp: number) => {
    return ((maxTemp - temp) / tempRange) * 100;
  };

  return (
    <Card className="p-6 transition-all duration-200 hover:shadow-md">
      <h3 className="text-lg font-semibold mb-4">Pronóstico de 24 horas</h3>
      <div className="relative h-64">
        <svg className="w-full h-full" preserveAspectRatio="none">
          <defs>
            <linearGradient id="tempGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.3" />
              <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0.05" />
            </linearGradient>
          </defs>
          
          <polyline
            fill="url(#tempGradient)"
            stroke="hsl(var(--primary))"
            strokeWidth="2"
            points={displayData
              .map((d, i) => {
                const x = (i / (displayData.length - 1)) * 100;
                const y = getYPosition(d.temperature);
                return `${x}%,${y}%`;
              })
              .join(" ") + ` 100%,100% 0%,100%`}
          />
          
          <polyline
            fill="none"
            stroke="hsl(var(--primary))"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={displayData
              .map((d, i) => {
                const x = (i / (displayData.length - 1)) * 100;
                const y = getYPosition(d.temperature);
                return `${x}%,${y}%`;
              })
              .join(" ")}
          />

          {displayData.map((d, i) => {
            const x = (i / (displayData.length - 1)) * 100;
            const y = getYPosition(d.temperature);
            return (
              <circle
                key={i}
                cx={`${x}%`}
                cy={`${y}%`}
                r="4"
                fill="hsl(var(--primary))"
                className="hover-elevate"
              />
            );
          })}
        </svg>

        <div className="absolute inset-x-0 -bottom-8 flex justify-between px-2">
          {displayData.map((d, i) => (
            <div key={i} className="text-center text-xs" data-testid={`hourly-${i}`}>
              <div className="text-muted-foreground">{d.time}</div>
            </div>
          ))}
        </div>

        <div className="absolute inset-x-0 -top-8 flex justify-between px-2">
          {displayData.map((d, i) => (
            <div
              key={i}
              className="text-center text-sm font-semibold"
              data-testid={`hourly-temp-${i}`}
            >
              {Math.round(d.temperature)}°
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
