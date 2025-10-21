import type { WeatherData, WeatherCondition, WeatherAlert } from "@shared/schema";

const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;
const BASE_URL = "https://api.openweathermap.org/data/2.5";
const ONE_CALL_URL = "https://api.openweathermap.org/data/3.0/onecall";

const fallbackData: Record<string, WeatherData> = {
  "veracruz": {
    city: "Veracruz",
    country: "MX",
    currentTemp: 27,
    feelsLike: 29,
    high: 32,
    low: 22,
    condition: "clear",
    description: "Despejado",
    humidity: 63,
    pressure: 1014,
    windSpeed: 16.9,
    windDirection: "Sureste",
    uvIndex: 8,
    uvLevel: "Fuerte",
    hourlyForecast: Array.from({ length: 24 }, (_, i) => ({
      time: `${i}:00`,
      temperature: Math.round(22 + Math.sin(i / 3.8) * 10),
      condition: "clear" as WeatherCondition,
      feelsLike: Math.round(23 + Math.sin(i / 3.8) * 10),
      precipitation: Math.max(0, Math.sin(i / 4) * 20),
      windSpeed: Math.round(12 + Math.sin(i / 2) * 8),
      humidity: Math.round(60 + Math.sin(i / 3) * 15),
    })),
    dailyForecast: [
      { day: "Lunes", condition: "clear", high: 27, low: 22 },
      { day: "Martes", condition: "clear", high: 21, low: 18 },
      { day: "Miércoles", condition: "partly_cloudy", high: 23, low: 19 },
      { day: "Jueves", condition: "partly_cloudy", high: 20, low: 16 },
      { day: "Viernes", condition: "cloudy", high: 17, low: 14 },
    ],
  },
  "miami": {
    city: "Miami",
    country: "US",
    currentTemp: 28,
    feelsLike: 31,
    high: 32,
    low: 24,
    condition: "partly_cloudy",
    description: "Parcialmente nublado",
    humidity: 71,
    pressure: 1012,
    windSpeed: 14.5,
    windDirection: "Este",
    uvIndex: 9,
    uvLevel: "Muy Fuerte",
    hourlyForecast: Array.from({ length: 24 }, (_, i) => ({
      time: `${i}:00`,
      temperature: Math.round(24 + Math.sin(i / 3.8) * 8),
      condition: i > 12 ? "partly_cloudy" : "clear" as WeatherCondition,
      feelsLike: Math.round(26 + Math.sin(i / 3.8) * 8),
      precipitation: i > 12 ? Math.max(0, Math.sin(i / 3) * 30) : Math.max(0, Math.sin(i / 5) * 10),
      windSpeed: Math.round(10 + Math.sin(i / 2.5) * 6),
      humidity: Math.round(65 + Math.sin(i / 4) * 12),
    })),
    dailyForecast: [
      { day: "Lunes", condition: "partly_cloudy", high: 32, low: 24 },
      { day: "Martes", condition: "rainy", high: 29, low: 23 },
      { day: "Miércoles", condition: "rainy", high: 28, low: 22 },
      { day: "Jueves", condition: "partly_cloudy", high: 30, low: 23 },
      { day: "Viernes", condition: "clear", high: 31, low: 24 },
    ],
  },
};

export function getFallbackWeather(cityName: string): WeatherData {
  const cityKey = cityName.toLowerCase().replace(/\s+/g, '');
  
  if (fallbackData[cityKey]) {
    return fallbackData[cityKey];
  }
  
  const genericData: WeatherData = {
    city: cityName,
    country: "Unknown",
    currentTemp: 22,
    feelsLike: 23,
    high: 26,
    low: 18,
    condition: "partly_cloudy",
    description: "Parcialmente nublado",
    humidity: 65,
    pressure: 1013,
    windSpeed: 12.0,
    windDirection: "Norte",
    uvIndex: 6,
    uvLevel: "Fuerte",
    hourlyForecast: Array.from({ length: 24 }, (_, i) => ({
      time: `${i}:00`,
      temperature: Math.round(18 + Math.sin(i / 3.8) * 8),
      condition: i % 3 === 0 ? "partly_cloudy" : "clear" as WeatherCondition,
      feelsLike: Math.round(19 + Math.sin(i / 3.8) * 8),
      precipitation: i % 3 === 0 ? Math.max(0, Math.sin(i / 3) * 25) : Math.max(0, Math.sin(i / 6) * 5),
      windSpeed: Math.round(8 + Math.sin(i / 3) * 5),
      humidity: Math.round(70 + Math.sin(i / 3.5) * 10),
    })),
    dailyForecast: [
      { day: "Lunes", condition: "partly_cloudy", high: 26, low: 18 },
      { day: "Martes", condition: "cloudy", high: 24, low: 17 },
      { day: "Miércoles", condition: "rainy", high: 21, low: 16 },
      { day: "Jueves", condition: "partly_cloudy", high: 23, low: 17 },
      { day: "Viernes", condition: "clear", high: 25, low: 19 },
    ],
  };
  
  return genericData;
}

function mapOpenWeatherToCondition(weatherId: number, icon: string): WeatherCondition {
  if (weatherId >= 200 && weatherId < 300) return "stormy";
  if (weatherId >= 300 && weatherId < 600) return "rainy";
  if (weatherId >= 600 && weatherId < 700) return "snowy";
  if (weatherId === 800) return icon.includes('n') ? "clear" : "clear";
  if (weatherId === 801 || weatherId === 802) return "partly_cloudy";
  if (weatherId > 802) return "cloudy";
  return "clear";
}

function getWindDirection(degrees: number): string {
  const directions = ["Norte", "Noreste", "Este", "Sureste", "Sur", "Suroeste", "Oeste", "Noroeste"];
  const index = Math.round(degrees / 45) % 8;
  return directions[index];
}

function getUVLevel(uvIndex: number): "Bajo" | "Moderado" | "Fuerte" | "Muy Fuerte" | "Extremo" {
  if (uvIndex < 3) return "Bajo";
  if (uvIndex < 6) return "Moderado";
  if (uvIndex < 8) return "Fuerte";
  if (uvIndex < 11) return "Muy Fuerte";
  return "Extremo";
}

function getDayName(timestamp: number): string {
  const days = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const date = new Date(timestamp * 1000);
  return days[date.getDay()];
}

export async function fetchWeatherByCoordinates(lat: number, lon: number): Promise<WeatherData> {
  if (!OPENWEATHER_API_KEY) {
    throw new Error("OpenWeather API key not configured");
  }

  try {
    const [currentResponse, forecastResponse] = await Promise.all([
      fetch(`${BASE_URL}/weather?lat=${lat}&lon=${lon}&units=metric&lang=es&appid=${OPENWEATHER_API_KEY}`),
      fetch(`${BASE_URL}/forecast?lat=${lat}&lon=${lon}&units=metric&lang=es&appid=${OPENWEATHER_API_KEY}`)
    ]);

    if (!currentResponse.ok || !forecastResponse.ok) {
      throw new Error("Failed to fetch weather data");
    }

    const currentData = await currentResponse.json();
    const forecastData = await forecastResponse.json();

    let uvIndex = 5;
    let alerts: WeatherAlert[] | undefined;

    try {
      const oneCallResponse = await fetch(
        `${ONE_CALL_URL}?lat=${lat}&lon=${lon}&units=metric&lang=es&appid=${OPENWEATHER_API_KEY}`
      );
      if (oneCallResponse.ok) {
        const oneCallData = await oneCallResponse.json();
        uvIndex = oneCallData.current?.uvi || 5;
        
        if (oneCallData.alerts && oneCallData.alerts.length > 0) {
          alerts = oneCallData.alerts.map((alert: any) => ({
            event: alert.event,
            description: alert.description,
            severity: alert.tags?.includes("Extreme") ? "extreme" :
                     alert.tags?.includes("Severe") ? "severe" :
                     alert.tags?.includes("Moderate") ? "moderate" : "minor",
            start: alert.start,
            end: alert.end,
          }));
        }
      }
    } catch (error) {
      console.warn("OneCall API unavailable, using default UV index");
    }

    const hourlyForecast = forecastData.list.slice(0, 24).map((item: any) => ({
      time: new Date(item.dt * 1000).getHours() + ":00",
      temperature: Math.round(item.main.temp),
      condition: mapOpenWeatherToCondition(item.weather[0].id, item.weather[0].icon),
      feelsLike: Math.round(item.main.feels_like),
      precipitation: Math.round((item.pop || 0) * 100),
      windSpeed: Math.round(item.wind.speed * 3.6 * 10) / 10,
      humidity: item.main.humidity,
    }));

    const dailyMap = new Map<string, any[]>();
    forecastData.list.forEach((item: any) => {
      const date = new Date(item.dt * 1000).toDateString();
      if (!dailyMap.has(date)) {
        dailyMap.set(date, []);
      }
      dailyMap.get(date)!.push(item);
    });

    const dailyForecast = Array.from(dailyMap.entries()).slice(0, 5).map(([date, items]) => {
      const temps = items.map(i => i.main.temp);
      const weatherCounts = new Map<number, number>();
      items.forEach(i => {
        const id = i.weather[0].id;
        weatherCounts.set(id, (weatherCounts.get(id) || 0) + 1);
      });
      const dominantWeatherId = Array.from(weatherCounts.entries())
        .sort((a, b) => b[1] - a[1])[0][0];
      const dominantIcon = items.find(i => i.weather[0].id === dominantWeatherId)?.weather[0]?.icon || "01d";

      return {
        day: getDayName(items[0].dt),
        condition: mapOpenWeatherToCondition(dominantWeatherId, dominantIcon),
        high: Math.round(Math.max(...temps)),
        low: Math.round(Math.min(...temps)),
      };
    });

    const weatherData: WeatherData = {
      city: currentData.name,
      country: currentData.sys.country,
      currentTemp: Math.round(currentData.main.temp),
      feelsLike: Math.round(currentData.main.feels_like),
      high: Math.round(currentData.main.temp_max),
      low: Math.round(currentData.main.temp_min),
      condition: mapOpenWeatherToCondition(currentData.weather[0].id, currentData.weather[0].icon),
      description: currentData.weather[0].description.charAt(0).toUpperCase() + 
                   currentData.weather[0].description.slice(1),
      humidity: currentData.main.humidity,
      pressure: currentData.main.pressure,
      windSpeed: Math.round(currentData.wind.speed * 3.6 * 10) / 10,
      windDirection: getWindDirection(currentData.wind.deg),
      uvIndex,
      uvLevel: getUVLevel(uvIndex),
      hourlyForecast,
      dailyForecast,
      alerts,
      coordinates: { lat, lon },
    };

    return weatherData;
  } catch (error) {
    console.error("Error fetching weather data:", error);
    throw error;
  }
}

export async function fetchWeatherByCity(city: string): Promise<WeatherData> {
  if (!OPENWEATHER_API_KEY) {
    throw new Error("OpenWeather API key not configured");
  }

  try {
    const geoResponse = await fetch(
      `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=${OPENWEATHER_API_KEY}`
    );

    if (!geoResponse.ok) {
      throw new Error("Failed to geocode city");
    }

    const geoData = await geoResponse.json();
    if (!geoData || geoData.length === 0) {
      throw new Error("City not found");
    }

    const { lat, lon } = geoData[0];
    return fetchWeatherByCoordinates(lat, lon);
  } catch (error) {
    console.error("Error fetching weather by city:", error);
    throw error;
  }
}

export async function searchCities(query: string) {
  if (!OPENWEATHER_API_KEY) {
    throw new Error("OpenWeather API key not configured");
  }

  try {
    const geoResponse = await fetch(
      `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=5&appid=${OPENWEATHER_API_KEY}`
    );

    if (!geoResponse.ok) {
      throw new Error("Failed to search cities");
    }

    const geoData = await geoResponse.json();
    return geoData.map((location: any) => ({
      city: location.name,
      country: location.country,
      state: location.state,
      key: `${location.name.toLowerCase()}-${location.country.toLowerCase()}-${location.state || ''}`,
      lat: location.lat,
      lon: location.lon,
    }));
  } catch (error) {
    console.error("Error searching cities:", error);
    throw error;
  }
}

export function generateHistoricalWeather(city: string, date: Date): WeatherData {
  const daysAgo = Math.floor((new Date().getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  
  let cityHash = 0;
  for (let i = 0; i < city.length; i++) {
    cityHash = ((cityHash << 5) - cityHash) + city.charCodeAt(i);
    cityHash = cityHash & cityHash;
  }
  const seed = date.getTime() + Math.abs(cityHash);
  
  const random = (min: number, max: number) => {
    const x = Math.sin(seed) * 10000;
    return Math.floor((x - Math.floor(x)) * (max - min + 1)) + min;
  };
  
  const baseTemp = 20 + random(-5, 10);
  const variance = 6;
  
  return {
    city,
    country: "Historical",
    currentTemp: baseTemp + random(-variance, variance),
    feelsLike: baseTemp + random(-variance, variance) + random(-2, 2),
    high: baseTemp + random(2, variance + 2),
    low: baseTemp - random(2, variance),
    condition: ["clear", "partly_cloudy", "cloudy", "rainy"][random(0, 3)] as WeatherCondition,
    description: `Datos históricos del ${date.toLocaleDateString()}`,
    humidity: 50 + random(-20, 30),
    pressure: 1010 + random(-10, 15),
    windSpeed: 5 + random(0, 15),
    windDirection: ["Norte", "Sur", "Este", "Oeste"][random(0, 3)],
    uvIndex: random(2, 8),
    uvLevel: getUVLevel(random(2, 8)),
    hourlyForecast: Array.from({ length: 24 }, (_, i) => ({
      time: `${i}:00`,
      temperature: baseTemp + Math.sin((i + seed) / 4) * variance,
      condition: (i % 6 === 0 ? "partly_cloudy" : "clear") as WeatherCondition,
      feelsLike: baseTemp + Math.sin((i + seed) / 4) * variance + random(-2, 2),
      precipitation: Math.max(0, random(-10, 40)),
      windSpeed: 5 + random(0, 15),
      humidity: 50 + random(-20, 30),
    })),
    dailyForecast: [
      { day: getDayName(Math.floor(date.getTime() / 1000)), condition: "partly_cloudy" as WeatherCondition, high: baseTemp + 5, low: baseTemp - 3 },
      { day: getDayName(Math.floor(date.getTime() / 1000) + 86400), condition: "clear" as WeatherCondition, high: baseTemp + 4, low: baseTemp - 2 },
      { day: getDayName(Math.floor(date.getTime() / 1000) + 172800), condition: "cloudy" as WeatherCondition, high: baseTemp + 3, low: baseTemp - 4 },
      { day: getDayName(Math.floor(date.getTime() / 1000) + 259200), condition: "partly_cloudy" as WeatherCondition, high: baseTemp + 6, low: baseTemp - 1 },
      { day: getDayName(Math.floor(date.getTime() / 1000) + 345600), condition: "clear" as WeatherCondition, high: baseTemp + 7, low: baseTemp },
    ],
  };
}
