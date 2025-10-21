import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { fetchWeatherByCoordinates, fetchWeatherByCity, searchCities, getFallbackWeather, generateHistoricalWeather } from "./weather";
import { db } from "./db";
import { usuarios } from "@shared/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

export async function registerRoutes(app: Express): Promise<Server> {
  // ========== AUTHENTICATION ROUTES ==========
  
  // Register new user
  app.post("/api/auth/register", async (req, res) => {
    if (!db) {
      return res.status(503).json({ error: "Database not available. Authentication requires database connection." });
    }
    
    try {
      const { email, password, nombre } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ error: "Email y contraseña requeridos" });
      }

      // Check if user already exists
      const existingUser = await db.select().from(usuarios).where(eq(usuarios.email, email)).limit(1);
      if (existingUser.length > 0) {
        return res.status(400).json({ error: "El email ya está registrado" });
      }

      // Hash password
      const contrasenaHash = await bcrypt.hash(password, 10);

      // Create user
      const [newUser] = await db.insert(usuarios).values({
        email,
        contrasenaHash,
        nombre: nombre || null,
      });

      res.json({ message: "Usuario registrado exitosamente", userId: newUser.insertId });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ error: "Error al registrar usuario" });
    }
  });

  // Login
  app.post("/api/auth/login", async (req, res) => {
    if (!db) {
      return res.status(503).json({ error: "Database not available. Authentication requires database connection." });
    }
    
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ error: "Email y contraseña requeridos" });
      }

      // Find user
      const [user] = await db.select().from(usuarios).where(eq(usuarios.email, email)).limit(1);
      
      if (!user) {
        return res.status(401).json({ error: "Credenciales inválidas" });
      }

      // Check if user is active
      if (!user.estaActivo) {
        return res.status(401).json({ error: "Cuenta desactivada" });
      }

      // Verify password
      const validPassword = await bcrypt.compare(password, user.contrasenaHash);
      if (!validPassword) {
        return res.status(401).json({ error: "Credenciales inválidas" });
      }

      // Store user ID in session (will be added with express-session middleware)
      if (req.session) {
        req.session.userId = user.idUsuario;
      }

      res.json({ 
        message: "Login exitoso",
        user: {
          id: user.idUsuario,
          email: user.email,
          nombre: user.nombre,
        }
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Error al iniciar sesión" });
    }
  });

  // Logout
  app.post("/api/auth/logout", async (req, res) => {
    if (req.session) {
      req.session.destroy((err) => {
        if (err) {
          return res.status(500).json({ error: "Error al cerrar sesión" });
        }
        res.json({ message: "Sesión cerrada exitosamente" });
      });
    } else {
      res.json({ message: "No hay sesión activa" });
    }
  });

  // Get current user
  app.get("/api/auth/me", async (req, res) => {
    if (!db) {
      return res.status(503).json({ error: "Database not available. Authentication requires database connection." });
    }
    
    try {
      if (!req.session?.userId) {
        return res.status(401).json({ error: "No autenticado" });
      }

      const [user] = await db.select({
        id: usuarios.idUsuario,
        email: usuarios.email,
        nombre: usuarios.nombre,
        idioma: usuarios.idiomaPreferido,
      }).from(usuarios).where(eq(usuarios.idUsuario, req.session.userId)).limit(1);

      if (!user) {
        return res.status(401).json({ error: "Usuario no encontrado" });
      }

      res.json({ user });
    } catch (error) {
      console.error("Get current user error:", error);
      res.status(500).json({ error: "Error al obtener usuario" });
    }
  });

  // ========== WEATHER ROUTES ==========
  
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

  app.get("/api/weather/historical", async (req, res) => {
    try {
      const { city, date } = req.query;
      
      if (!city || !date) {
        return res.status(400).json({ error: "City and date required" });
      }

      const historicalDate = new Date(date as string);
      if (isNaN(historicalDate.getTime())) {
        return res.status(400).json({ error: "Invalid date format" });
      }

      if (historicalDate > new Date()) {
        return res.status(400).json({ error: "Cannot get historical data for future dates" });
      }

      const weatherData = generateHistoricalWeather(city as string, historicalDate);
      res.json(weatherData);
    } catch (error) {
      console.error("Historical weather error:", error);
      res.status(500).json({ error: "Failed to fetch historical weather" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
