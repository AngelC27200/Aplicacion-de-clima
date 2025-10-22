import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { LoginModal } from "@/components/LoginModal";
import { SettingsSheet } from "@/components/SettingsSheet";
import { WeatherHero } from "@/components/WeatherHero";
import { DailyForecast } from "@/components/DailyForecast";
import { HourlyForecast } from "@/components/HourlyForecast";
import { WeatherInfo } from "@/components/WeatherInfo";
import { WeatherAlerts } from "@/components/WeatherAlerts";
import type { WeatherData } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useSettings } from "@/contexts/SettingsContext";
import { translations } from "@/lib/translations";

export default function Home() {
  const { language } = useSettings();
  const t = translations[language];
  const [cityQuery, setCityQuery] = useState<string>("Veracruz");
  const [coordinates, setCoordinates] = useState<{ lat: number; lon: number } | null>(null);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [isFirstLoad, setIsFirstLoad] = useState(true);
  const [historicalDate, setHistoricalDate] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const hasVisited = localStorage.getItem('iweather-visited');
    
    if (!hasVisited && isFirstLoad) {
      localStorage.setItem('iweather-visited', 'true');
      setIsFirstLoad(false);
    }
  }, [isFirstLoad]);

  const requestUserLocation = () => {
    if (!navigator.geolocation) {
      toast({
        title: t.geolocationNotAvailable,
        description: t.browserNotSupported,
        variant: "destructive",
      });
      return;
    }

    setIsGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoordinates({
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        });
        setIsGettingLocation(false);
      },
      (error) => {
        console.error("Geolocation error:", error);
        setIsGettingLocation(false);
        toast({
          title: t.locationError,
          description: t.showingDefaultCity,
        });
      },
      { timeout: 5000 }
    );
  };

  const { data: currentWeather, isLoading, error } = useQuery<WeatherData>({
    queryKey: historicalDate
      ? ['/api/weather/historical', cityQuery, historicalDate]
      : coordinates 
        ? ['/api/weather/coordinates', coordinates.lat, coordinates.lon]
        : ['/api/weather/city', cityQuery],
    queryFn: async () => {
      if (historicalDate) {
        const response = await fetch(
          `/api/weather/historical?city=${encodeURIComponent(cityQuery)}&date=${historicalDate}`
        );
        if (!response.ok) {
          throw new Error('Failed to fetch historical weather data');
        }
        return response.json();
      } else if (coordinates) {
        const response = await fetch(
          `/api/weather/coordinates?lat=${coordinates.lat}&lon=${coordinates.lon}`
        );
        if (!response.ok) {
          throw new Error('Failed to fetch weather data');
        }
        return response.json();
      } else {
        const response = await fetch(`/api/weather/city/${encodeURIComponent(cityQuery)}`);
        if (!response.ok) {
          throw new Error('Failed to fetch weather data');
        }
        return response.json();
      }
    },
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
  });

  const handleCityChange = (cityName: string, countryCode?: string) => {
    setCoordinates(null);
    // Include country code in query if provided for more accurate search
    setCityQuery(countryCode ? `${cityName},${countryCode}` : cityName);
    setHistoricalDate(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUseMyLocation = () => {
    setHistoricalDate(null);
    requestUserLocation();
  };

  const handleHistoricalDateSelect = (date: string | null) => {
    setHistoricalDate(date);
    setCoordinates(null);
    if (!date) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">{t.errorLoadingWeather}</h2>
          <p className="text-muted-foreground">{t.tryAgainLater}</p>
        </div>
      </div>
    );
  }

  if (isLoading || !currentWeather || isGettingLocation) {
    return (
      <div className="min-h-screen bg-background">
        <Header
          onCitySelect={handleCityChange}
          onLoginClick={() => setLoginModalOpen(true)}
          onSettingsClick={() => setSettingsOpen(true)}
          onUseMyLocation={handleUseMyLocation}
        />
        <main className="container mx-auto px-4 py-8 space-y-8">
          <Skeleton className="h-64 w-full rounded-3xl" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Skeleton className="h-96 w-full" />
            <Skeleton className="h-96 w-full" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        </main>
        
        <LoginModal open={loginModalOpen} onOpenChange={setLoginModalOpen} />
        <SettingsSheet 
          open={settingsOpen} 
          onOpenChange={setSettingsOpen}
          onCitySelect={handleCityChange}
          onHistoricalDateSelect={handleHistoricalDateSelect}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header
        onCitySelect={handleCityChange}
        onLoginClick={() => setLoginModalOpen(true)}
        onSettingsClick={() => setSettingsOpen(true)}
        onUseMyLocation={handleUseMyLocation}
      />

      <main className="container mx-auto px-4 py-8 space-y-8">
        {historicalDate && (
          <div className="flex items-center justify-between p-4 rounded-lg bg-primary/10 border border-primary/20">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">{t.viewingHistoricalData}: {new Date(historicalDate).toLocaleDateString(language === "es" ? "es-ES" : "en-US", { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleHistoricalDateSelect(null)}
              data-testid="button-back-to-current"
            >
              {t.backToCurrentData}
            </Button>
          </div>
        )}
        
        {currentWeather.alerts && currentWeather.alerts.length > 0 && (
          <WeatherAlerts alerts={currentWeather.alerts} />
        )}
        
        <WeatherHero weather={currentWeather} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <DailyForecast forecast={currentWeather.dailyForecast} />
          </div>

          <div className="lg:col-span-2 space-y-6">
            <HourlyForecast hourlyData={currentWeather.hourlyForecast} />
            <WeatherInfo weather={currentWeather} />
          </div>
        </div>
      </main>

      <LoginModal open={loginModalOpen} onOpenChange={setLoginModalOpen} />
      <SettingsSheet 
        open={settingsOpen} 
        onOpenChange={setSettingsOpen}
        onCitySelect={handleCityChange}
        onHistoricalDateSelect={handleHistoricalDateSelect}
      />
    </div>
  );
}
