import { Card } from "@/components/ui/card";
import { SmallWeatherIcon } from "./WeatherIcon";
import type { DailyForecast as DailyForecastType } from "@shared/schema";

interface DailyForecastProps {
  forecast: DailyForecastType[];
}

export function DailyForecast({ forecast }: DailyForecastProps) {
  return (
    <Card className="p-6 transition-all duration-200 hover:shadow-md">
      <h3 className="text-lg font-semibold mb-4">Pronóstico de {forecast.length} días</h3>
      <div className="space-y-3">
        {forecast.map((day, index) => (
          <div
            key={index}
            className="flex items-center justify-between py-2 border-b last:border-b-0 transition-colors hover:bg-accent/50"
            data-testid={`forecast-day-${index}`}
          >
            <span className="font-medium w-24" data-testid={`text-day-${index}`}>
              {day.day}
            </span>
            <div className="flex items-center gap-2">
              <SmallWeatherIcon condition={day.condition} />
            </div>
            <span className="font-bold text-lg" data-testid={`text-temp-${index}`}>
              {Math.round(day.high)}°
            </span>
          </div>
        ))}
        <button 
          className="text-sm text-primary hover:underline w-full text-right pt-2"
          data-testid="button-view-more"
        >
          Ver Más +
        </button>
      </div>
    </Card>
  );
}
