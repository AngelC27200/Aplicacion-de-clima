import { Card } from "@/components/ui/card";
import { Droplets, Gauge, Wind, Sun } from "lucide-react";
import type { WeatherData } from "@shared/schema";
import { useSettings } from "@/contexts/SettingsContext";
import { translations } from "@/lib/translations";
import { convertSpeed, convertPressure, getSpeedUnit, getPressureUnit } from "@/lib/units";

interface WeatherInfoProps {
  weather: WeatherData;
}

export function WeatherInfo({ weather }: WeatherInfoProps) {
  const { units, language } = useSettings();
  const t = translations[language];
  
  const getUVColor = (uvIndex: number) => {
    if (uvIndex <= 2) return "text-green-500";
    if (uvIndex <= 5) return "text-yellow-500";
    if (uvIndex <= 7) return "text-orange-500";
    if (uvIndex <= 10) return "text-red-500";
    return "text-purple-500";
  };

  const uvPercentage = Math.min((weather.uvIndex / 11) * 100, 100);
  const windSpeed = convertSpeed(weather.windSpeed, units);
  const pressure = convertPressure(weather.pressure, units);
  const speedUnit = getSpeedUnit(units);
  const pressureUnit = getPressureUnit(units);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Card className="p-6 transition-all duration-200 hover:shadow-md">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-medium text-muted-foreground">{t.uvIndex}</h4>
          <Sun className="h-5 w-5 text-muted-foreground" />
        </div>
        <div className="space-y-2">
          <div className="flex items-baseline gap-2">
            <span className={`text-3xl font-bold ${getUVColor(weather.uvIndex)}`} data-testid="text-uv">
              {Math.round(uvPercentage)}%
            </span>
          </div>
          <div className="text-sm font-medium" data-testid="text-uv-level">
            {t[weather.uvLevel as keyof typeof t] || weather.uvLevel}
          </div>
          <div className="w-full bg-secondary rounded-full h-2 overflow-hidden">
            <div
              className={`h-full ${getUVColor(weather.uvIndex)} bg-current transition-all duration-300`}
              style={{ width: `${uvPercentage}%` }}
            ></div>
          </div>
        </div>
      </Card>

      <Card className="p-6 transition-all duration-200 hover:shadow-md">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-medium text-muted-foreground">{t.humidity}</h4>
          <Droplets className="h-5 w-5 text-muted-foreground" />
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <Droplets className="h-12 w-12 text-blue-400" fill="currentColor" />
            <span className="text-3xl font-bold" data-testid="text-humidity">{weather.humidity}%</span>
          </div>
        </div>
      </Card>

      <Card className="p-6 transition-all duration-200 hover:shadow-md">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-medium text-muted-foreground">{t.pressure}</h4>
          <Gauge className="h-5 w-5 text-muted-foreground" />
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <Gauge className="h-12 w-12 text-primary" />
            <div>
              <div className="text-sm text-muted-foreground">{pressureUnit}</div>
              <div className="text-3xl font-bold" data-testid="text-pressure">{Math.round(pressure)}</div>
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-6 transition-all duration-200 hover:shadow-md">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-medium text-muted-foreground">{t.wind}</h4>
          <Wind className="h-5 w-5 text-muted-foreground" />
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="relative h-12 w-12 rounded-full border-2 border-primary flex items-center justify-center">
              <Wind className="h-6 w-6 text-primary" />
            </div>
            <div>
              <div className="text-sm text-muted-foreground" data-testid="text-wind-direction">
                {t[weather.windDirection as keyof typeof t] || weather.windDirection}
              </div>
              <div className="text-2xl font-bold" data-testid="text-wind-speed">
                {Math.round(windSpeed)} {speedUnit}
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
