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

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-sky-400 via-blue-500 to-blue-600 p-8 md:p-12 text-white transition-all duration-300 hover:shadow-xl">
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
            className="text-white hover:bg-white/20"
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
              <span className="text-4xl text-white/80">
                /{Math.round(highTemp)}{tempUnit}
              </span>
            </div>
            <p className="text-2xl mt-4 text-white/90" data-testid="text-description">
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
