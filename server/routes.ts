import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { fetchWeatherByCoordinates, fetchWeatherByCity, searchCities, getFallbackWeather } from "./weather";

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/weather/coordinates", async (req, res) => {
    const { lat, lon } = req.query;
    
    if (!lat || !lon) {
      return res.status(400).json({ error: "Latitude and longitude required" });
    }

    const latitude = parseFloat(lat as string);
    const longitude = parseFloat(lon as string);

    if (isNaN(latitude) || isNaN(longitude)) {
      return res.status(400).json({ error: "Invalid coordinates" });
    }

    try {
      const weatherData = await fetchWeatherByCoordinates(latitude, longitude);
      res.json(weatherData);
    } catch (apiError) {
      console.warn("API unavailable, using fallback data");
      const fallbackDataResult = getFallbackWeather("Veracruz");
      res.json(fallbackDataResult);
    }
  });

  app.get("/api/weather/city/:cityName", async (req, res) => {
    const { cityName } = req.params;
    
    if (!cityName) {
      return res.status(400).json({ error: "City name required" });
    }

    try {
      const weatherData = await fetchWeatherByCity(cityName);
      res.json(weatherData);
    } catch (apiError) {
      console.warn("API unavailable, using fallback data for", cityName);
      const fallbackDataResult = getFallbackWeather(cityName);
      res.json(fallbackDataResult);
    }
  });

  app.get("/api/cities/search", async (req, res) => {
    try {
      const { q } = req.query;
      
      if (!q || typeof q !== "string") {
        return res.status(400).json({ error: "Search query required" });
      }

      const cities = await searchCities(q);
      res.json(cities);
    } catch (error) {
      console.error("City search error:", error);
      res.status(500).json({ error: "Failed to search cities" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
