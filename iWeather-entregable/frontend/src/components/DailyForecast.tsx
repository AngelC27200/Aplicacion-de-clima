import { Card } from "@/components/ui/card";
import { SmallWeatherIcon } from "./WeatherIcon";
import type { DailyForecast as DailyForecastType } from "@shared/schema";
import { useSettings } from "@/contexts/SettingsContext";
import { translations } from "@/lib/translations";
import { convertTemperature, getTemperatureUnit } from "@/lib/units";

interface DailyForecastProps {
  forecast: DailyForecastType[];
}

export function DailyForecast({ forecast }: DailyForecastProps) {
  const { units, language } = useSettings();
  const t = translations[language];
  const tempUnit = getTemperatureUnit(units);
  
  return (
    <Card className="p-6 transition-all duration-200 hover:shadow-md">
      <h3 className="text-lg font-semibold mb-4">{t.dailyForecast}</h3>
      <div className="space-y-3">
        {forecast.map((day, index) => {
          const highTemp = convertTemperature(day.high, units);
          
          return (
            <div
              key={index}
              className="flex items-center justify-between py-2 border-b last:border-b-0 transition-colors hover:bg-accent/50"
              data-testid={`forecast-day-${index}`}
            >
              <span className="font-medium w-24" data-testid={`text-day-${index}`}>
                {t[day.day as keyof typeof t] || day.day}
              </span>
              <div className="flex items-center gap-2">
                <SmallWeatherIcon condition={day.condition} />
              </div>
              <span className="font-bold text-lg" data-testid={`text-temp-${index}`}>
                {Math.round(highTemp)}{tempUnit}
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
