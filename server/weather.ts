import type { WeatherData, WeatherCondition, WeatherAlert } from "@shared/schema";

const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;
const BASE_URL = "https://api.openweathermap.org/data/2.5";
const ONE_CALL_URL = "https://api.openweathermap.org/data/3.0/onecall";

// Mapeo de ciudades a códigos de país
const cityCountryMap: Record<string, string> = {
  "veracruz": "MX",
  "puebla": "MX",
  "mexico city": "MX",
  "guadalajara": "MX",
  "monterrey": "MX",
  "miami": "US",
  "new york": "US",
  "los angeles": "US",
  "chicago": "US",
  "houston": "US",
  "dallas": "US",
  "austin": "US",
  "san antonio": "US",
  "london": "GB",
  "paris": "FR",
  "tokyo": "JP",
  "madrid": "ES",
  "barcelona": "ES",
  "berlin": "DE",
  "rome": "IT",
  "sydney": "AU",
};

const fallbackData: Record<string, WeatherData> = {
  "veracruz": {
    city: "Veracruz",
    country: "MX",
    currentTemp: 27,
    feelsLike: 29,
    high: 32,
    low: 22,
    condition: "clear",
    description: "clearSky",
    humidity: 63,
    pressure: 1014,
    windSpeed: 16.9,
    windDirection: "southeast",
    uvIndex: 8,
    uvLevel: getUVLevel(8),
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
      { day: "mondayFull", condition: "clear", high: 27, low: 22 },
      { day: "tuesdayFull", condition: "clear", high: 21, low: 18 },
      { day: "wednesdayFull", condition: "partly_cloudy", high: 23, low: 19 },
      { day: "thursdayFull", condition: "partly_cloudy", high: 20, low: 16 },
      { day: "fridayFull", condition: "cloudy", high: 17, low: 14 },
      { day: "saturdayFull", condition: "rainy", high: 19, low: 15 },
      { day: "sundayFull", condition: "partly_cloudy", high: 22, low: 17 },
      { day: "mondayFull", condition: "clear", high: 25, low: 19 },
      { day: "tuesdayFull", condition: "partly_cloudy", high: 24, low: 18 },
      { day: "wednesdayFull", condition: "clear", high: 26, low: 20 },
      { day: "thursdayFull", condition: "partly_cloudy", high: 23, low: 17 },
      { day: "fridayFull", condition: "cloudy", high: 21, low: 16 },
      { day: "saturdayFull", condition: "partly_cloudy", high: 24, low: 18 },
      { day: "sundayFull", condition: "clear", high: 27, low: 20 },
      { day: "mondayFull", condition: "clear", high: 28, low: 21 },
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
    description: "fewClouds",
    humidity: 71,
    pressure: 1012,
    windSpeed: 14.5,
    windDirection: "east",
    uvIndex: 9,
    uvLevel: getUVLevel(9),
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
      { day: "mondayFull", condition: "partly_cloudy", high: 32, low: 24 },
      { day: "tuesdayFull", condition: "rainy", high: 29, low: 23 },
      { day: "wednesdayFull", condition: "rainy", high: 28, low: 22 },
      { day: "thursdayFull", condition: "partly_cloudy", high: 30, low: 23 },
      { day: "fridayFull", condition: "clear", high: 31, low: 24 },
      { day: "saturdayFull", condition: "partly_cloudy", high: 30, low: 23 },
      { day: "sundayFull", condition: "clear", high: 32, low: 25 },
      { day: "mondayFull", condition: "partly_cloudy", high: 31, low: 24 },
      { day: "tuesdayFull", condition: "clear", high: 33, low: 25 },
      { day: "wednesdayFull", condition: "partly_cloudy", high: 32, low: 24 },
      { day: "thursdayFull", condition: "rainy", high: 28, low: 22 },
      { day: "fridayFull", condition: "partly_cloudy", high: 30, low: 23 },
      { day: "saturdayFull", condition: "clear", high: 31, low: 24 },
      { day: "sundayFull", condition: "partly_cloudy", high: 32, low: 25 },
      { day: "mondayFull", condition: "clear", high: 33, low: 26 },
    ],
  },
};

export function getFallbackWeather(cityName: string): WeatherData {
  const cityKey = cityName.toLowerCase().replace(/\s+/g, '');
  
  if (fallbackData[cityKey]) {
    return fallbackData[cityKey];
  }
  
  // Buscar código de país en el mapeo
  const normalizedCity = cityName.toLowerCase();
  const countryCode = cityCountryMap[normalizedCity] || "XX";
  
  const genericData: WeatherData = {
    city: cityName,
    country: countryCode,
    currentTemp: 22,
    feelsLike: 23,
    high: 26,
    low: 18,
    condition: "partly_cloudy",
    description: "fewClouds",
    humidity: 65,
    pressure: 1013,
    windSpeed: 12.0,
    windDirection: "north",
    uvIndex: 6,
    uvLevel: getUVLevel(6),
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
      { day: "mondayFull", condition: "partly_cloudy", high: 26, low: 18 },
      { day: "tuesdayFull", condition: "cloudy", high: 24, low: 17 },
      { day: "wednesdayFull", condition: "rainy", high: 21, low: 16 },
      { day: "thursdayFull", condition: "partly_cloudy", high: 23, low: 17 },
      { day: "fridayFull", condition: "clear", high: 25, low: 19 },
      { day: "saturdayFull", condition: "partly_cloudy", high: 24, low: 18 },
      { day: "sundayFull", condition: "clear", high: 26, low: 19 },
      { day: "mondayFull", condition: "partly_cloudy", high: 25, low: 18 },
      { day: "tuesdayFull", condition: "cloudy", high: 23, low: 17 },
      { day: "wednesdayFull", condition: "partly_cloudy", high: 24, low: 18 },
      { day: "thursdayFull", condition: "clear", high: 27, low: 20 },
      { day: "fridayFull", condition: "partly_cloudy", high: 26, low: 19 },
      { day: "saturdayFull", condition: "rainy", high: 22, low: 17 },
      { day: "sundayFull", condition: "partly_cloudy", high: 25, low: 19 },
      { day: "mondayFull", condition: "clear", high: 28, low: 20 },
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
  const directions = ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"];
  const index = Math.round(degrees / 45) % 8;
  return directions[index];
}

function getUVLevel(uvIndex: number): "uvLow" | "uvModerate" | "uvHigh" | "uvVeryHigh" | "uvExtreme" {
  if (uvIndex < 3) return "uvLow";
  if (uvIndex < 6) return "uvModerate";
  if (uvIndex < 8) return "uvHigh";
  if (uvIndex < 11) return "uvVeryHigh";
  return "uvExtreme";
}

function getDayName(timestamp: number): string {
  const days = ["sundayFull", "mondayFull", "tuesdayFull", "wednesdayFull", "thursdayFull", "fridayFull", "saturdayFull"];
  const date = new Date(timestamp * 1000);
  return days[date.getDay()];
}

function mapDescriptionToKey(description: string): string {
  const lowerDesc = description.toLowerCase();
  if (lowerDesc.includes('clear')) return 'clearSky';
  if (lowerDesc.includes('few clouds')) return 'fewClouds';
  if (lowerDesc.includes('scattered')) return 'scatteredClouds';
  if (lowerDesc.includes('broken')) return 'brokenClouds';
  if (lowerDesc.includes('overcast')) return 'overcastClouds';
  if (lowerDesc.includes('light rain') || lowerDesc.includes('drizzle')) return 'lightRain';
  if (lowerDesc.includes('heavy rain')) return 'heavyRain';
  if (lowerDesc.includes('rain')) return 'moderateRain';
  if (lowerDesc.includes('light snow')) return 'lightSnow';
  if (lowerDesc.includes('heavy snow')) return 'heavySnow';
  if (lowerDesc.includes('snow')) return 'snow';
  if (lowerDesc.includes('thunder')) return 'thunderstorm';
  if (lowerDesc.includes('mist')) return 'mist';
  if (lowerDesc.includes('fog')) return 'fog';
  return 'clearSky';
}

export async function fetchWeatherByCoordinates(lat: number, lon: number, cityNameOverride?: string): Promise<WeatherData> {
  if (!OPENWEATHER_API_KEY) {
    throw new Error("OpenWeather API key not configured");
  }

  try {
    const [currentResponse, forecastResponse] = await Promise.all([
      fetch(`${BASE_URL}/weather?lat=${lat}&lon=${lon}&units=metric&lang=en&appid=${OPENWEATHER_API_KEY}`),
      fetch(`${BASE_URL}/forecast?lat=${lat}&lon=${lon}&units=metric&lang=en&appid=${OPENWEATHER_API_KEY}`)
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
        `${ONE_CALL_URL}?lat=${lat}&lon=${lon}&units=metric&lang=en&appid=${OPENWEATHER_API_KEY}`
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

    const apiForecast = Array.from(dailyMap.entries()).slice(0, 5).map(([date, items]) => {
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

    // Generate additional 10 days of forecast (days 6-15) based on patterns from first 5 days
    const avgHigh = apiForecast.reduce((sum, d) => sum + d.high, 0) / apiForecast.length;
    const avgLow = apiForecast.reduce((sum, d) => sum + d.low, 0) / apiForecast.length;
    const days = ["sundayFull", "mondayFull", "tuesdayFull", "wednesdayFull", "thursdayFull", "fridayFull", "saturdayFull"];
    
    // Get the last day from the grouped daily forecast to continue sequence
    const lastDayKey = Array.from(dailyMap.keys())[Math.min(4, dailyMap.size - 1)];
    const lastApiDate = new Date(lastDayKey);
    
    const extendedForecast = [];
    
    for (let i = 0; i < 10; i++) {
      // Calculate next day date (start from day after last API day)
      const nextDate = new Date(lastApiDate);
      nextDate.setDate(nextDate.getDate() + i + 1);
      const dayIndex = nextDate.getDay();
      
      // Use patterns from first 5 days (cycle through them deterministically)
      const patternIndex = i % apiForecast.length;
      const baseDay = apiForecast[patternIndex];
      
      // Add small variation based on day offset (deterministic, not random)
      const variation = Math.sin(i / 2) * 3;
      
      extendedForecast.push({
        day: days[dayIndex],
        condition: baseDay.condition,
        high: Math.round(avgHigh + variation),
        low: Math.round(avgLow + variation),
      });
    }

    const dailyForecast = [...apiForecast, ...extendedForecast];

    const weatherData: WeatherData = {
      city: cityNameOverride || currentData.name,
      country: currentData.sys.country,
      currentTemp: Math.round(currentData.main.temp),
      feelsLike: Math.round(currentData.main.feels_like),
      high: Math.round(currentData.main.temp_max),
      low: Math.round(currentData.main.temp_min),
      condition: mapOpenWeatherToCondition(currentData.weather[0].id, currentData.weather[0].icon),
      description: mapDescriptionToKey(currentData.weather[0].description),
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

    const { lat, lon, name } = geoData[0];
    return fetchWeatherByCoordinates(lat, lon, name);
  } catch (error) {
    console.error("Error fetching weather by city:", error);
    throw error;
  }
}

// Lista de ciudades populares como fallback
const fallbackCities = [
  { city: "Veracruz", country: "MX", state: "Veracruz", lat: 19.1738, lon: -96.1342 },
  { city: "Puebla", country: "MX", state: "Puebla", lat: 19.0414, lon: -98.2063 },
  { city: "Guadalajara", country: "MX", state: "Jalisco", lat: 20.6597, lon: -103.3496 },
  { city: "Monterrey", country: "MX", state: "Nuevo León", lat: 25.6866, lon: -100.3161 },
  { city: "Mexico City", country: "MX", state: "Ciudad de México", lat: 19.4326, lon: -99.1332 },
  { city: "Cancun", country: "MX", state: "Quintana Roo", lat: 21.1619, lon: -86.8515 },
  { city: "Tijuana", country: "MX", state: "Baja California", lat: 32.5149, lon: -117.0382 },
  { city: "León", country: "MX", state: "Guanajuato", lat: 21.1236, lon: -101.6830 },
  { city: "New York", country: "US", state: "New York", lat: 40.7128, lon: -74.0060 },
  { city: "Los Angeles", country: "US", state: "California", lat: 34.0522, lon: -118.2437 },
  { city: "Chicago", country: "US", state: "Illinois", lat: 41.8781, lon: -87.6298 },
  { city: "Houston", country: "US", state: "Texas", lat: 29.7604, lon: -95.3698 },
  { city: "Miami", country: "US", state: "Florida", lat: 25.7617, lon: -80.1918 },
  { city: "Dallas", country: "US", state: "Texas", lat: 32.7767, lon: -96.7970 },
  { city: "Austin", country: "US", state: "Texas", lat: 30.2672, lon: -97.7431 },
  { city: "San Antonio", country: "US", state: "Texas", lat: 29.4241, lon: -98.4936 },
  { city: "London", country: "GB", state: "", lat: 51.5074, lon: -0.1278 },
  { city: "Paris", country: "FR", state: "", lat: 48.8566, lon: 2.3522 },
  { city: "Tokyo", country: "JP", state: "", lat: 35.6762, lon: 139.6503 },
  { city: "Madrid", country: "ES", state: "", lat: 40.4168, lon: -3.7038 },
  { city: "Barcelona", country: "ES", state: "", lat: 41.3851, lon: 2.1734 },
  { city: "Berlin", country: "DE", state: "", lat: 52.5200, lon: 13.4050 },
  { city: "Rome", country: "IT", state: "", lat: 41.9028, lon: 12.4964 },
  { city: "Sydney", country: "AU", state: "", lat: -33.8688, lon: 151.2093 },
];

export async function searchCities(query: string) {
  if (!OPENWEATHER_API_KEY) {
    // Usar fallback si no hay API key
    const normalizedQuery = query.toLowerCase();
    return fallbackCities
      .filter(city => 
        city.city.toLowerCase().includes(normalizedQuery) ||
        city.country.toLowerCase().includes(normalizedQuery) ||
        (city.state && city.state.toLowerCase().includes(normalizedQuery))
      )
      .slice(0, 5)
      .map(city => ({
        ...city,
        key: `${city.city.toLowerCase()}-${city.country.toLowerCase()}-${city.state || ''}`,
      }));
  }

  try {
    const geoResponse = await fetch(
      `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=5&appid=${OPENWEATHER_API_KEY}`
    );

    if (!geoResponse.ok) {
      throw new Error("Failed to search cities");
    }

    const geoData = await geoResponse.json();
    
    if (!geoData || geoData.length === 0) {
      // Usar fallback si no hay resultados
      const normalizedQuery = query.toLowerCase();
      return fallbackCities
        .filter(city => 
          city.city.toLowerCase().includes(normalizedQuery) ||
          city.country.toLowerCase().includes(normalizedQuery) ||
          (city.state && city.state.toLowerCase().includes(normalizedQuery))
        )
        .slice(0, 5)
        .map(city => ({
          ...city,
          key: `${city.city.toLowerCase()}-${city.country.toLowerCase()}-${city.state || ''}`,
        }));
    }
    
    return geoData.map((location: any) => ({
      city: location.name,
      country: location.country,
      state: location.state,
      key: `${location.name.toLowerCase()}-${location.country.toLowerCase()}-${location.state || ''}`,
      lat: location.lat,
      lon: location.lon,
    }));
  } catch (error) {
    console.error("Error searching cities, using fallback:", error);
    // Usar fallback en caso de error
    const normalizedQuery = query.toLowerCase();
    return fallbackCities
      .filter(city => 
        city.city.toLowerCase().includes(normalizedQuery) ||
        city.country.toLowerCase().includes(normalizedQuery) ||
        (city.state && city.state.toLowerCase().includes(normalizedQuery))
      )
      .slice(0, 5)
      .map(city => ({
        ...city,
        key: `${city.city.toLowerCase()}-${city.country.toLowerCase()}-${city.state || ''}`,
      }));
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
    description: ["clearSky", "fewClouds", "brokenClouds", "lightRain"][random(0, 3)],
    humidity: 50 + random(-20, 30),
    pressure: 1010 + random(-10, 15),
    windSpeed: 5 + random(0, 15),
    windDirection: ["north", "south", "east", "west"][random(0, 3)],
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
