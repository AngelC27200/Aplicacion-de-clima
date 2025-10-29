import { MapPin, Star, Sun, Cloud, CloudRain, CloudSnow, Moon, CloudMoon } from "lucide-react";
import { Card } from "@/components/ui/card";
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
  
  const cityKey = `${weather.city?.toLowerCase()?.replace(/\s+/g, '') || 'unknown'}-${weather.country?.toLowerCase() || 'unknown'}`;
  const favorited = isFavorite(cityKey);

  // ✅ FUNCIÓN PARA COORDENADAS POR DEFECTO
  const getDefaultCoordinates = (city: string) => {
    const coordinates: { [key: string]: { lat: number; lon: number } } = {
      "veracruz": { lat: 19.1738, lon: -96.1342 },
      "mexico city": { lat: 19.4326, lon: -99.1332 },
      "madrid": { lat: 40.4168, lon: -3.7038 },
      "paris": { lat: 48.8566, lon: 2.3522 },
      "new york": { lat: 40.7128, lon: -74.0060 },
      "london": { lat: 51.5074, lon: -0.1278 },
      "tokyo": { lat: 35.6762, lon: 139.6503 },
      "sydney": { lat: -33.8688, lon: 151.2093 },
      "miami": { lat: 25.7617, lon: -80.1918 },
      "chicago": { lat: 41.8781, lon: -87.6298 },
    };
    
    return coordinates[city.toLowerCase()] || { lat: 0, lon: 0 };
  };

  const handleToggleFavorite = () => {
    // ✅ OBTENER COORDENADAS DE DIFERENTES FUENTES
    const defaultCoords = getDefaultCoordinates(weather.city);
    const lat = weather.coordinates?.lat || defaultCoords.lat;
    const lon = weather.coordinates?.lon || defaultCoords.lon;

    console.log('📍 Coordenadas para favorito:', { 
      city: weather.city, 
      lat, 
      lon,
      fromCoordinates: !!weather.coordinates,
      fromDefault: !weather.coordinates
    });

    toggleFavorite({
      city: weather.city,
      country: weather.country,
      key: cityKey,
      lat: lat,  // ✅ AGREGAR LAT
      lon: lon   // ✅ AGREGAR LON
    });
  };

  const currentTemp = convertTemperature(weather.currentTemp, units);
  const highTemp = convertTemperature(weather.high, units);
  const lowTemp = convertTemperature(weather.low, units);
  const tempUnit = getTemperatureUnit(units);

  // ✅ DETERMINAR SI ES DE DÍA USANDO EL ÍCONO DE LA API
  const isDaytime = () => {
    // Si la API proporciona un icono, usar esa información
    if (weather.icon) {
      return weather.icon.includes('d'); // 'd' = day, 'n' = night en OpenWeatherMap
    }
    
    // Fallback: usar la hora local como estimación
    const hour = new Date().getHours();
    return hour >= 6 && hour < 18;
  };

  // ✅ FONDO DINÁMICO SEGÚN CLIMA Y HORA
  const getWeatherBackground = (condition: string) => {
    const daytime = isDaytime();
    
    const dayBackgrounds = {
      clear: "from-sky-400 via-blue-500 to-blue-600",
      partly_cloudy: "from-blue-300 via-slate-400 to-slate-500",
      cloudy: "from-slate-400 via-slate-500 to-slate-600",
      rainy: "from-slate-600 via-blue-700 to-slate-800",
      snowy: "from-slate-200 via-slate-300 to-slate-400",
      stormy: "from-purple-500 via-purple-600 to-purple-700"
    };

    const nightBackgrounds = {
      clear: "from-blue-900 via-purple-900 to-indigo-900",
      partly_cloudy: "from-blue-800 via-purple-800 to-indigo-800",
      cloudy: "from-slate-700 via-slate-800 to-slate-900",
      rainy: "from-slate-800 via-slate-900 to-black",
      snowy: "from-blue-800 via-indigo-800 to-purple-800",
      stormy: "from-purple-800 via-indigo-900 to-blue-900"
    };
    
    const backgrounds = daytime ? dayBackgrounds : nightBackgrounds;
    return backgrounds[condition as keyof typeof backgrounds] || "from-sky-400 via-blue-500 to-blue-600";
  };

  // ✅ ÍCONOS DINÁMICOS SEGÚN CLIMA Y HORA
  const getWeatherIcon = (condition: string, size: number = 80) => {
    const iconProps = { size, className: "text-white" };
    const daytime = isDaytime();
    
    if (!daytime) {
      // Íconos nocturnos
      switch (condition) {
        case "clear":
          return <Moon {...iconProps} />;
        case "partly_cloudy":
          return <CloudMoon {...iconProps} />;
        case "cloudy":
          return <Cloud {...iconProps} />;
        case "rainy":
          return <CloudRain {...iconProps} />;
        case "snowy":
          return <CloudSnow {...iconProps} />;
        default:
          return <Moon {...iconProps} />;
      }
    }
    
    // Íconos diurnos
    switch (condition) {
      case "clear":
        return <Sun {...iconProps} />;
      case "partly_cloudy":
        return <Cloud {...iconProps} />;
      case "cloudy":
        return <Cloud {...iconProps} />;
      case "rainy":
        return <CloudRain {...iconProps} />;
      case "snowy":
        return <CloudSnow {...iconProps} />;
      default:
        return <Sun {...iconProps} />;
    }
  };

  const gradientClass = getWeatherBackground(weather.condition);
  const isLightBackground = weather.condition === "snowy" && isDaytime();

  return (
    <Card className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${gradientClass} p-8 md:p-12 ${isLightBackground ? 'text-slate-900' : 'text-white'} transition-all duration-300 hover:shadow-xl border-0`}>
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
                {Math.round(currentTemp)}°
              </span>
              <span className={`text-4xl ${isLightBackground ? 'text-slate-900/80' : 'text-white/80'}`}>
                {tempUnit}
              </span>
            </div>
            
            <div className="flex items-center gap-4 mt-2">
              <span className={`text-lg ${isLightBackground ? 'text-slate-900/80' : 'text-white/80'}`}>
                {t.high}: {Math.round(highTemp)}°
              </span>
              <span className={`text-lg ${isLightBackground ? 'text-slate-900/60' : 'text-white/60'}`}>
                {t.low}: {Math.round(lowTemp)}°
              </span>
            </div>
            
            <p className={`text-2xl mt-4 ${isLightBackground ? 'text-slate-900/90' : 'text-white/90'}`} data-testid="text-description">
              {t[weather.description as keyof typeof t] || weather.description}
            </p>
          </div>

          <div className="flex justify-center md:justify-end">
            {getWeatherIcon(weather.condition, 140)}
          </div>
        </div>
      </div>
    </Card>
  );
}