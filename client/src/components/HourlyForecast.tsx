import { Card } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Cloud, CloudRain, Sun, CloudSnow, CloudDrizzle, CloudLightning } from "lucide-react";
import type { HourlyData, WeatherCondition } from "@shared/schema";
import { useSettings } from "@/contexts/SettingsContext";
import { translations } from "@/lib/translations";
import { convertTemperature, convertSpeed, getTemperatureUnit, getSpeedUnit } from "@/lib/units";

interface HourlyForecastProps {
  hourlyData: HourlyData[];
}

function getWeatherIcon(condition: WeatherCondition, size: number = 20) {
  const iconProps = { size, className: "text-primary" };
  
  switch (condition) {
    case "clear":
      return <Sun {...iconProps} />;
    case "partly_cloudy":
      return <Cloud {...iconProps} />;
    case "cloudy":
      return <Cloud {...iconProps} className="text-muted-foreground" />;
    case "rainy":
      return <CloudRain {...iconProps} />;
    case "stormy":
      return <CloudLightning {...iconProps} />;
    case "snowy":
      return <CloudSnow {...iconProps} />;
    default:
      return <Sun {...iconProps} />;
  }
}

export function HourlyForecast({ hourlyData }: HourlyForecastProps) {
  const { units, language } = useSettings();
  const t = translations[language];
  const tempUnit = getTemperatureUnit(units);
  const speedUnit = getSpeedUnit(units);
  
  // ✅ CORREGIDO: Protección contra undefined
  const safeHourlyData = hourlyData || [];
  const maxTemp = safeHourlyData.length > 0 ? Math.max(...safeHourlyData.map((d) => d.temperature)) : 0;
  const minTemp = safeHourlyData.length > 0 ? Math.min(...safeHourlyData.map((d) => d.temperature)) : 0;
  const tempRange = maxTemp - minTemp || 1;

  const getYPosition = (temp: number) => {
    return ((maxTemp - temp) / tempRange) * 100;
  };

  const getColor = (temp: number) => {
    const ratio = (temp - minTemp) / tempRange;
    if (ratio > 0.7) return "hsl(25, 85%, 55%)"; // Hot - orange
    if (ratio > 0.4) return "hsl(var(--primary))"; // Warm - blue
    return "hsl(210, 60%, 45%)"; // Cool - darker blue
  };

  return (
    <Card className="p-6 transition-all duration-200 hover:shadow-md">
      <h3 className="text-lg font-semibold mb-6">{t.hourlyForecast}</h3>
      
      <div className="relative">
        <div className="overflow-x-auto pb-4 pt-6 scrollbar-thin scrollbar-thumb-primary/20 scrollbar-track-transparent">
          <div className="min-w-[1600px] h-72 relative">
            {/* Chart area */}
            <div className="absolute inset-0 top-12 bottom-20">
              <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="tempGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0.02" />
                  </linearGradient>
                  
                  {/* Horizontal guide lines */}
                  <pattern id="grid" width="100" height="20" patternUnits="userSpaceOnUse">
                    <line x1="0" y1="0" x2="100" y2="0" stroke="hsl(var(--border))" strokeWidth="0.5" opacity="0.3" />
                  </pattern>
                </defs>

                {/* Grid lines */}
                <rect width="100" height="100" fill="url(#grid)" />
                
                {/* Shaded area under curve */}
                <path
                  d={`
                    M 0,100
                    ${safeHourlyData.map((d, i) => {
                      const x = (i / (safeHourlyData.length - 1 || 1)) * 100;
                      const y = getYPosition(d.temperature);
                      return `L ${x},${y}`;
                    }).join(" ")}
                    L 100,100
                    Z
                  `}
                  fill="url(#tempGradient)"
                />
                
                {/* Temperature curve */}
                <path
                  d={safeHourlyData.map((d, i) => {
                    const x = (i / (safeHourlyData.length - 1 || 1)) * 100;
                    const y = getYPosition(d.temperature);
                    return `${i === 0 ? 'M' : 'L'} ${x},${y}`;
                  }).join(" ")}
                  fill="none"
                  stroke="hsl(var(--primary))"
                  strokeWidth="0.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              {/* Interactive points with tooltips */}
              <TooltipProvider>
                <div className="absolute inset-0">
                  {safeHourlyData.map((d, i) => {
                    const x = (i / (safeHourlyData.length - 1 || 1)) * 100;
                    const y = getYPosition(d.temperature);
                    
                    return (
                      <Tooltip key={i} delayDuration={0}>
                        <TooltipTrigger asChild>
                          <div
                            className="absolute w-3 h-3 -ml-1.5 -mt-1.5 rounded-full border-2 border-background cursor-pointer transition-all hover:scale-150 hover:z-10"
                            style={{
                              left: `${x}%`,
                              top: `${y}%`,
                              backgroundColor: getColor(d.temperature),
                            }}
                            data-testid={`hourly-point-${i}`}
                          />
                        </TooltipTrigger>
                        <TooltipContent className="bg-card border-border">
                          <div className="space-y-1 text-sm">
                            <div className="font-semibold text-base">{d.time}</div>
                            <div className="flex items-center gap-2">
                              {getWeatherIcon(d.condition, 16)}
                              <span>{Math.round(convertTemperature(d.temperature, units))}{tempUnit}</span>
                            </div>
                            <div className="text-muted-foreground space-y-0.5">
                              <div>{t.feelsLike}: {Math.round(convertTemperature(d.feelsLike, units))}{tempUnit}</div>
                              <div>{t.precipitation}: {Math.round(d.precipitation)}%</div>
                              <div>{t.wind}: {Math.round(convertSpeed(d.windSpeed, units))} {speedUnit}</div>
                              <div>{t.humidity}: {d.humidity}%</div>
                            </div>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    );
                  })}
                </div>
              </TooltipProvider>
            </div>

            {/* Hour labels at bottom */}
            <div className="absolute bottom-12 left-0 right-0 flex justify-between px-2">
              {safeHourlyData.map((d, i) => (
                <div
                  key={i}
                  className="flex-1 text-center text-xs text-muted-foreground"
                  style={{ maxWidth: `${100 / safeHourlyData.length}%` }}
                  data-testid={`hourly-time-${i}`}
                >
                  {d.time}
                </div>
              ))}
            </div>

            {/* Weather icons */}
            <div className="absolute bottom-5 left-0 right-0 flex justify-between px-2">
              {safeHourlyData.map((d, i) => (
                <div
                  key={i}
                  className="flex-1 flex justify-center items-center"
                  style={{ maxWidth: `${100 / safeHourlyData.length}%` }}
                  data-testid={`hourly-icon-${i}`}
                >
                  {getWeatherIcon(d.condition, 18)}
                </div>
              ))}
            </div>

            {/* Precipitation probability bars */}
            <div className="absolute bottom-0 left-0 right-0 flex justify-between px-2 h-3">
              {safeHourlyData.map((d, i) => (
                <div
                  key={i}
                  className="flex-1 flex justify-center items-end px-0.5"
                  style={{ maxWidth: `${100 / safeHourlyData.length}%` }}
                  data-testid={`hourly-precip-${i}`}
                >
                  {d.precipitation > 5 && (
                    <div
                      className="w-full bg-primary/30 rounded-t-sm transition-all hover:bg-primary/50"
                      style={{ height: `${Math.min(d.precipitation, 100)}%` }}
                      title={`${Math.round(d.precipitation)}% probabilidad de lluvia`}
                    />
                  )}
                </div>
              ))}
            </div>

            {/* Temperature labels at top */}
            <div className="absolute top-0 left-0 right-0 flex justify-between px-2 pb-2">
              {safeHourlyData.map((d, i) => {
                const displayTemp = convertTemperature(d.temperature, units);
                return (
                  <div
                    key={i}
                    className="flex-1 text-center text-sm font-semibold whitespace-nowrap"
                    style={{
                      maxWidth: `${100 / safeHourlyData.length}%`,
                      color: getColor(d.temperature),
                    }}
                    data-testid={`hourly-temp-${i}`}
                  >
                    {Math.round(displayTemp)}°
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        
        {/* Scroll indicator */}
        <div className="text-xs text-center text-muted-foreground mt-2">
          {t.scrollHint}
        </div>
      </div>
    </Card>
  );
}