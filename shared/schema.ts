import { z } from "zod";
import { mysqlTable, int, varchar, text, datetime, boolean, decimal, json, index, uniqueIndex } from "drizzle-orm/mysql-core";
import { sql } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";

export const weatherConditionSchema = z.enum([
  "clear",
  "partly_cloudy",
  "cloudy",
  "rainy",
  "stormy",
  "snowy"
]);

export const hourlyDataSchema = z.object({
  time: z.string(),
  temperature: z.number(),
  condition: weatherConditionSchema,
  feelsLike: z.number(),
  precipitation: z.number(),
  windSpeed: z.number(),
  humidity: z.number(),
});

export const dailyForecastSchema = z.object({
  day: z.string(),
  condition: weatherConditionSchema,
  high: z.number(),
  low: z.number(),
});

export const weatherAlertSchema = z.object({
  event: z.string(),
  description: z.string(),
  severity: z.enum(["minor", "moderate", "severe", "extreme"]),
  start: z.number(),
  end: z.number(),
});

export const weatherDataSchema = z.object({
  city: z.string(),
  country: z.string(),
  currentTemp: z.number(),
  feelsLike: z.number(),
  high: z.number(),
  low: z.number(),
  condition: weatherConditionSchema,
  description: z.string(),
  humidity: z.number(),
  pressure: z.number(),
  windSpeed: z.number(),
  windDirection: z.string(),
  uvIndex: z.number(),
  uvLevel: z.enum(["uvLow", "uvModerate", "uvHigh", "uvVeryHigh", "uvExtreme"]),
  hourlyForecast: z.array(hourlyDataSchema),
  dailyForecast: z.array(dailyForecastSchema),
  alerts: z.array(weatherAlertSchema).optional(),
  coordinates: z.object({
    lat: z.number(),
    lon: z.number(),
  }).optional(),
});

export type WeatherCondition = z.infer<typeof weatherConditionSchema>;
export type HourlyData = z.infer<typeof hourlyDataSchema>;
export type DailyForecast = z.infer<typeof dailyForecastSchema>;
export type WeatherAlert = z.infer<typeof weatherAlertSchema>;
export type WeatherData = z.infer<typeof weatherDataSchema>;

export const citySearchSchema = z.object({
  city: z.string(),
  country: z.string(),
  key: z.string(),
  lat: z.number().optional(),
  lon: z.number().optional(),
});

export type CitySearch = z.infer<typeof citySearchSchema>;

// ========== MySQL Database Tables ==========

// USUARIO table
export const usuarios = mysqlTable("usuarios", {
  id: int("id").primaryKey().autoincrement(), // CAMBIADO: serial → int
  email: varchar("email", { length: 255 }).notNull().unique(),
  contrasenaHash: varchar("contrasena_hash", { length: 255 }).notNull(),
  nombre: varchar("nombre", { length: 100 }),
  fechaRegistro: datetime("fecha_registro").default(sql`CURRENT_TIMESTAMP`),
  idioma: varchar("idioma", { length: 5 }).default("es"),
  unidades: varchar("unidades", { length: 10 }).default("metric"),
  estaActivo: boolean("esta_activo").default(true),
  emailVerificado: boolean("email_verificado").default(false),
  tokenVerificacion: varchar("token_verificacion", { length: 255 }),
  tokenVerificacionExpiracion: datetime("token_verificacion_expiracion"),
  tokenRecuperacion: varchar("token_recuperacion", { length: 255 }),
  tokenRecuperacionExpiracion: datetime("token_recuperacion_expiracion"),
  notificarAlertas: boolean("notificar_alertas").default(true),
});

// UBICACION_FAVORITA table
export const ubicacionesFavoritas = mysqlTable("ubicaciones_favoritas", {
  id: int("id").primaryKey().autoincrement(), // CAMBIADO: serial → int
  usuarioId: int("usuario_id").notNull().references(() => usuarios.id, { onDelete: "cascade" }),
  ciudad: varchar("ciudad", { length: 255 }).notNull(),
  pais: varchar("pais", { length: 10 }).notNull(),
  latitud: decimal("latitud", { precision: 10, scale: 7 }).notNull(),
  longitud: decimal("longitud", { precision: 10, scale: 7 }).notNull(),
  nombreLugar: varchar("nombre_lugar", { length: 255 }).notNull(),
  fechaAgregado: datetime("fecha_agregado").default(sql`CURRENT_TIMESTAMP`),
}, (table) => ({
  usuarioIdIdx: index("idx_usuario_id_favoritas").on(table.usuarioId),
  uniqueUsuarioLatLon: uniqueIndex("uq_usuario_lat_lon").on(table.usuarioId, table.latitud, table.longitud),
}));

// CONSULTA_CLIMA table
export const consultasClima = mysqlTable("consultas_clima", {
  id: int("id").primaryKey().autoincrement(), // CAMBIADO: serial → int
  usuarioId: int("usuario_id").references(() => usuarios.id, { onDelete: "set null" }),
  latitud: decimal("latitud", { precision: 10, scale: 7 }).notNull(),
  longitud: decimal("longitud", { precision: 10, scale: 7 }).notNull(),
  fechaConsulta: datetime("fecha_consulta").default(sql`CURRENT_TIMESTAMP`),
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  datosClima: json("datos_clima"),
}, (table) => ({
  usuarioIdIdx: index("idx_usuario_id_consultas").on(table.usuarioId),
  fechaConsultaIdx: index("idx_fecha_consulta").on(table.fechaConsulta),
}));

// SESION table for express-mysql-session
export const sesiones = mysqlTable("sessions", {
  sessionId: varchar("session_id", { length: 128 }).primaryKey(),
  expires: int("expires").notNull(),
  data: text("data"),
});

// ========== Drizzle Zod Schemas ==========

export const insertUsuarioSchema = createInsertSchema(usuarios).omit({ 
  id: true,
  fechaRegistro: true,
  estaActivo: true,
});

export const insertUbicacionFavoritaSchema = createInsertSchema(ubicacionesFavoritas).omit({ 
  id: true,
  fechaAgregado: true,
});

export const insertConsultaClimaSchema = createInsertSchema(consultasClima).omit({ 
  id: true,
  fechaConsulta: true,
});

export type InsertUsuario = z.infer<typeof insertUsuarioSchema>;
export type InsertUbicacionFavorita = z.infer<typeof insertUbicacionFavoritaSchema>;
export type InsertConsultaClima = z.infer<typeof insertConsultaClimaSchema>;

export type Usuario = typeof usuarios.$inferSelect;
export type UbicacionFavorita = typeof ubicacionesFavoritas.$inferSelect;
export type ConsultaClima = typeof consultasClima.$inferSelect;
export type Sesion = typeof sesiones.$inferSelect;

// ========== Auth Schemas ==========

export const registroUsuarioSchema = z.object({
  email: z.string().email("Email inválido"),
  contrasena: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
});

export const loginUsuarioSchema = z.object({
  email: z.string().email("Email inválido"),
  contrasena: z.string().min(1, "La contraseña es requerida"),
});

export type RegistroUsuario = z.infer<typeof registroUsuarioSchema>;
export type LoginUsuario = z.infer<typeof loginUsuarioSchema>;