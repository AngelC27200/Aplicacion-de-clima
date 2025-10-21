import { MapPin, Star } from "lucide-react";
import { WeatherIcon } from "./WeatherIcon";
import { Button } from "@/components/ui/button";
import type { WeatherData } from "@shared/schema";
import { useFavorites } from "@/hooks/use-favorites";
import { useSettings } from "@/contexts/SettingsContext";
import { translations } from "@/lib/translations";
import { convertTemperature, getTemperatureUnit } from "@/lib/units";

interface WeatherHeroProps {
  weather: WeatherData;
}

export function WeatherHero({ weather }: WeatherHeroProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const { units, language } = useSettings();
  const t = translations[language];
  
  const cityKey = `${weather.city.toLowerCase().replace(/\s+/g, '')}-${weather.country.toLowerCase()}`;
  const favorited = isFavorite(cityKey);

  const handleToggleFavorite = () => {
    toggleFavorite({
      city: weather.city,
      country: weather.country,
      key: cityKey,
    });
  };

  const currentTemp = convertTemperature(weather.currentTemp, units);
  const highTemp = convertTemperature(weather.high, units);
  const tempUnit = getTemperatureUnit(units);

  // Colores dinámicos según condición del clima
  const getWeatherGradient = (condition: string) => {
    switch (condition) {
      case "clear":
        return "from-sky-400 via-blue-500 to-blue-600"; // Azul cielo
      case "partly_cloudy":
        return "from-blue-400 via-slate-400 to-slate-500"; // Azul-gris
      case "cloudy":
        return "from-slate-400 via-slate-500 to-slate-600"; // Gris
      case "rainy":
        return "from-slate-600 via-blue-700 to-slate-800"; // Azul oscuro
      case "snowy":
        return "from-slate-200 via-slate-300 to-slate-400"; // Gris claro
      case "stormy":
        return "from-slate-700 via-slate-800 to-slate-900"; // Gris muy oscuro
      default:
        return "from-sky-400 via-blue-500 to-blue-600"; // Default azul
    }
  };

  const gradientClass = getWeatherGradient(weather.condition);
  const isLightBackground = weather.condition === "snowy";

  return (
    <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${gradientClass} p-8 md:p-12 ${isLightBackground ? 'text-slate-900' : 'text-white'} transition-all duration-300 hover:shadow-xl`}>
      <div className="absolute inset-0 bg-black/10"></div>
      
      <div className="relative z-10">
        <div className="flex items-center justify-between gap-2 mb-8">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            <h2 className="text-xl font-medium" data-testid="text-location">
              {weather.city}, {weather.country}
            </h2>
          </div>
          
          <Button
            variant="ghost"
            size="icon"
            onClick={handleToggleFavorite}
            className={`${isLightBackground ? 'text-slate-900 hover:bg-slate-900/20' : 'text-white hover:bg-white/20'}`}
            data-testid="button-toggle-favorite"
            title={favorited ? t.removeFromFavorites : t.addToFavorites}
          >
            <Star className={`h-5 w-5 ${favorited ? "fill-current" : ""}`} />
          </Button>
        </div>

        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-8xl font-bold" data-testid="text-temperature">
                {Math.round(currentTemp)}{tempUnit}
              </span>
              <span className={`text-4xl ${isLightBackground ? 'text-slate-900/80' : 'text-white/80'}`}>
                /{Math.round(highTemp)}{tempUnit}
              </span>
            </div>
            <p className={`text-2xl mt-4 ${isLightBackground ? 'text-slate-900/90' : 'text-white/90'}`} data-testid="text-description">
              {t[weather.description as keyof typeof t] || weather.description}
            </p>
          </div>

          <div className="flex justify-center md:justify-end">
            <WeatherIcon condition={weather.condition} size={200} />
          </div>
        </div>
      </div>
    </div>
  );
}
