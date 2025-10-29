import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { registerUser, loginUser, requireAuth, verifyEmail, requestPasswordReset, resetPassword } from "./auth";
import { fetchWeatherByCoordinates, fetchWeatherByCity, searchCities, getFallbackWeather, generateHistoricalWeather } from "./weather";
import { db } from "./db";
import { registroUsuarioSchema, loginUsuarioSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // ========== AUTHENTICATION ROUTES ==========
  
  app.post("/api/auth/register", async (req, res) => {
    if (!db) {
      return res.status(503).json({ error: "Database not available. Authentication requires database connection." });
    }
    
    try {
      const validation = registroUsuarioSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({ error: "Invalid input", details: validation.error.issues });
      }
      
      const result = await registerUser(validation.data);
      
      if (!result.success) {
        return res.status(400).json({ error: result.error });
      }
      
      req.session.userId = result.user!.id;
      
      res.json({ 
        message: "Usuario registrado exitosamente",
        user: {
          id: result.user!.id,
          email: result.user!.email,
          nombre: result.user!.nombre,
          idioma: result.user!.idioma,
          unidades: result.user!.unidades,
          notificarAlertas: result.user!.notificarAlertas ?? true,
        }
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ error: "Error al registrar usuario" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    if (!db) {
      return res.status(503).json({ error: "Database not available. Authentication requires database connection." });
    }
    
    try {
      const validation = loginUsuarioSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({ error: "Invalid input", details: validation.error.issues });
      }
      
      const result = await loginUser(validation.data);
      
      if (!result.success) {
        return res.status(401).json({ error: result.error });
      }
      
      req.session.userId = result.user!.id;
      
      res.json({ 
        message: "Login exitoso",
        user: {
          id: result.user!.id,
          email: result.user!.email,
          nombre: result.user!.nombre,
          idioma: result.user!.idioma,
          unidades: result.user!.unidades,
          notificarAlertas: result.user!.notificarAlertas ?? true,
        }
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ error: "Error al iniciar sesión" });
    }
  });

  app.post("/api/auth/logout", async (req, res) => {
    if (req.session) {
      req.session.destroy((err: any) => {
        if (err) {
          return res.status(500).json({ error: "Error al cerrar sesión" });
        }
        res.json({ message: "Sesión cerrada exitosamente" });
      });
    } else {
      res.json({ message: "No hay sesión activa" });
    }
  });

  app.get("/api/auth/me", async (req, res) => {
    if (!db) {
      return res.status(503).json({ error: "Database not available. Authentication requires database connection." });
    }
    
    try {
      if (!req.session?.userId) {
        return res.status(401).json({ error: "No autenticado" });
      }

      const user = await storage.getUsuarioById(req.session.userId);

      if (!user) {
        return res.status(401).json({ error: "Usuario no encontrado" });
      }

      res.json({ 
        id: user.id,
        email: user.email,
        nombre: user.nombre,
        idioma: user.idioma,
        unidades: user.unidades,
        notificarAlertas: user.notificarAlertas ?? true,
      });
    } catch (error) {
      console.error("Get current user error:", error);
      res.status(500).json({ error: "Error al obtener usuario" });
    }
  });

  // Email verification route
  app.get("/api/auth/verify/:token", async (req, res) => {
    if (!db) {
      return res.status(503).json({ error: "Database not available" });
    }
    
    try {
      const { token } = req.params;
      const result = await verifyEmail(token);
      
      if (result.success) {
        res.json({ message: result.message });
      } else {
        res.status(400).json({ error: result.message });
      }
    } catch (error) {
      console.error("Email verification error:", error);
      res.status(500).json({ error: "Error al verificar email" });
    }
  });

  // Password reset request
  app.post("/api/auth/forgot-password", async (req, res) => {
    if (!db) {
      return res.status(503).json({ error: "Database not available" });
    }
    
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({ error: "Email is required" });
      }
      
      const result = await requestPasswordReset(email);
      res.json({ message: result.message });
    } catch (error) {
      console.error("Password reset request error:", error);
      res.status(500).json({ error: "Error al procesar solicitud" });
    }
  });

  // Password reset
  app.post("/api/auth/reset-password/:token", async (req, res) => {
    if (!db) {
      return res.status(503).json({ error: "Database not available" });
    }
    
    try {
      const { token } = req.params;
      const { password } = req.body;
      
      if (!password || password.length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters" });
      }
      
      const result = await resetPassword(token, password);
      
      if (result.success) {
        res.json({ message: result.message });
      } else {
        res.status(400).json({ error: result.message });
      }
    } catch (error) {
      console.error("Password reset error:", error);
      res.status(500).json({ error: "Error al resetear contraseña" });
    }
  });

  // ========== FAVORITES ROUTES ==========
  
  app.get("/api/favorites", requireAuth, async (req, res) => {
    if (!db) {
      return res.status(503).json({ error: "Database not available" });
    }
    
    try {
      const favoritos = await storage.getFavoritosByUsuario(req.session.userId!);
      
      const favoritosFormatted = favoritos.map(fav => ({
        city: fav.ciudad,
        country: fav.pais,
        key: `${fav.ciudad.toLowerCase()}-${fav.pais.toLowerCase()}`,
        lat: Number(fav.latitud),
        lon: Number(fav.longitud),
      }));
      
      res.json(favoritosFormatted);
    } catch (error) {
      console.error("Get favorites error:", error);
      res.status(500).json({ error: "Error al obtener favoritos" });
    }
  });
  
  app.post("/api/favorites", requireAuth, async (req, res) => {
    console.log('🎯 INICIANDO GUARDADO DE FAVORITO');
    
    try {
      console.log('1. 📥 BODY recibido:', JSON.stringify(req.body, null, 2));
      console.log('2. 👤 USER ID de sesión:', req.session.userId);
      console.log('3. 🔐 Sesión completa:', req.session);
      
      const { city, country, lat, lon } = req.body;
      
      console.log('4. 📋 CAMPOS extraídos:', { city, country, lat, lon });
      
      // Validación
      if (!city || !country || lat === undefined || lon === undefined) {
        console.log('❌ ERROR: Faltan campos requeridos');
        return res.status(400).json({ 
          error: "City, country, lat, and lon are required",
          received: { city, country, lat, lon }
        });
      }
      
      console.log('5. ✅ VALIDACIÓN EXITOSA');
      
      // Verificar que el usuario existe en la BD
      console.log('6. 🔍 Buscando usuario en BD...');
      const usuario = await storage.getUsuarioById(req.session.userId!);
      console.log('7. 👤 Usuario encontrado:', usuario);
      
      if (!usuario) {
        console.log('❌ ERROR: Usuario no existe en BD');
        return res.status(401).json({ error: "Usuario no válido" });
      }
      
      console.log('8. 💾 Preparando datos para guardar...');
      const favoritoData = {
        usuarioId: req.session.userId!,
        ciudad: city,
        pais: country,
        latitud: lat.toString(),
        longitud: lon.toString(),
        nombreLugar: `${city}, ${country}`,
      };
      
      console.log('9. 📝 Datos del favorito:', favoritoData);
      
      console.log('10. 🗄️  Llamando a storage.addFavorito...');
      const favorito = await storage.addFavorito(favoritoData);
      
      console.log('11. ✅ FAVORITO GUARDADO EN BD:', favorito);
      
      res.json({ 
        message: "Favorito agregado exitosamente",
        favorito: {
          city: favorito.ciudad,
          country: favorito.pais,
          key: `${favorito.ciudad.toLowerCase()}-${favorito.pais.toLowerCase()}`,
        }
      });
      
      console.log('12. 🎉 RESPUESTA ENVIADA AL CLIENTE');
      
    } catch (error) {
      console.error('💥 ERROR CRÍTICO en add favorite:', error);
      console.error('💥 Stack trace:', error.stack);
      res.status(500).json({ error: "Error al agregar favorito" });
    }
  });
  
  app.delete("/api/favorites/:ciudad/:pais", requireAuth, async (req, res) => {
    if (!db) {
      return res.status(503).json({ error: "Database not available" });
    }
    
    try {
      const { ciudad, pais } = req.params;
      
      await storage.removeFavorito(req.session.userId!, ciudad, pais);
      
      res.json({ message: "Favorito eliminado exitosamente" });
    } catch (error) {
      console.error("Remove favorite error:", error);
      res.status(500).json({ error: "Error al eliminar favorito" });
    }
  });

  // ========== USER SETTINGS ROUTES ==========
  
  app.patch("/api/user/settings", requireAuth, async (req, res) => {
    if (!db) {
      return res.status(503).json({ error: "Database not available" });
    }
    
    try {
      // Validar el payload con Zod
      const updateSettingsSchema = z.object({
        idioma: z.enum(["es", "en"]).optional(),
        unidades: z.enum(["metric", "imperial"]).optional(),
        notificarAlertas: z.boolean().optional(),
      });
      
      const validation = updateSettingsSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({ error: "Invalid input", details: validation.error.issues });
      }
      
      const { idioma, unidades, notificarAlertas } = validation.data;
      
      const config: { idioma?: string; unidades?: string; notificarAlertas?: boolean } = {};
      if (idioma !== undefined) config.idioma = idioma;
      if (unidades !== undefined) config.unidades = unidades;
      if (notificarAlertas !== undefined) config.notificarAlertas = notificarAlertas;
      
      await storage.updateUsuarioConfig(req.session.userId!, config);
      
      res.json({ message: "Configuración actualizada exitosamente" });
    } catch (error) {
      console.error("Update settings error:", error);
      res.status(500).json({ error: "Error al actualizar configuración" });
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