import { useState } from "react";
import { Header } from "@/components/Header";
import { LoginModal } from "@/components/LoginModal";
import { WeatherHero } from "@/components/WeatherHero";
import { DailyForecast } from "@/components/DailyForecast";
import { HourlyForecast } from "@/components/HourlyForecast";
import { WeatherInfo } from "@/components/WeatherInfo";
import { weatherDatabase } from "@/data/weatherData";

export default function Home() {
  const [selectedCity, setSelectedCity] = useState("veracruz-mx");
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  const handleCityChange = (cityKey: string) => {
    setSelectedCity(cityKey);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentWeather = weatherDatabase[selectedCity];

  if (!currentWeather) {
    return <div>Ciudad no encontrada</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header
        onCitySelect={handleCityChange}
        onLoginClick={() => setLoginModalOpen(true)}
      />

      <main className="container mx-auto px-4 py-8 space-y-8">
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
    </div>
  );
}
