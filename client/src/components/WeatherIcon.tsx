import { Cloud, CloudRain, CloudSnow, Sun, CloudDrizzle } from "lucide-react";
import type { WeatherCondition } from "@shared/schema";

interface WeatherIconProps {
  condition: WeatherCondition;
  size?: number;
  className?: string;
}

export function WeatherIcon({ condition, size = 120, className = "" }: WeatherIconProps) {
  const iconProps = {
    size,
    className: `${className} transition-all duration-300`,
  };

  switch (condition) {
    case "clear":
      return (
        <div className="relative">
          <Sun
            {...iconProps}
            className={`${iconProps.className} text-yellow-500 dark:text-yellow-400`}
            fill="currentColor"
            strokeWidth={1.5}
          />
        </div>
      );
    case "partly_cloudy":
      return (
        <div className="relative">
          <Sun
            size={size * 0.6}
            className="absolute top-0 right-0 text-yellow-500 dark:text-yellow-400"
            fill="currentColor"
            strokeWidth={1.5}
          />
          <Cloud
            {...iconProps}
            className={`${iconProps.className} text-gray-300 dark:text-gray-400`}
            fill="currentColor"
          />
        </div>
      );
    case "cloudy":
      return (
        <Cloud
          {...iconProps}
          className={`${iconProps.className} text-gray-400 dark:text-gray-500`}
          fill="currentColor"
        />
      );
    case "rainy":
      return (
        <CloudRain
          {...iconProps}
          className={`${iconProps.className} text-blue-400`}
        />
      );
    case "stormy":
      return (
        <CloudDrizzle
          {...iconProps}
          className={`${iconProps.className} text-gray-600`}
        />
      );
    case "snowy":
      return (
        <CloudSnow
          {...iconProps}
          className={`${iconProps.className} text-blue-200`}
        />
      );
    default:
      return <Sun {...iconProps} />;
  }
}

export function SmallWeatherIcon({ condition }: { condition: WeatherCondition }) {
  return <WeatherIcon condition={condition} size={48} />;
}
