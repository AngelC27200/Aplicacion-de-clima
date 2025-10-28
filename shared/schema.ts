import { z } from "zod";
import { pgTable, serial, varchar, text, timestamp, boolean, numeric, json, index, uniqueIndex } from "drizzle-orm/pg-core";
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

// ========== PostgreSQL Database Tables ==========

// USUARIO table
export const usuarios = pgTable("USUARIO", {
  idUsuario: serial("id_usuario").primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  contrasenaHash: varchar("contrasena_hash", { length: 255 }).notNull(),
  nombre: varchar("nombre", { length: 100 }),
  fechaRegistro: timestamp("fecha_registro").defaultNow(),
  idiomaPreferido: varchar("idioma_preferido", { length: 5 }).default("es"),
  unidades: varchar("unidades", { length: 10 }).default("metric"),
  estaActivo: boolean("esta_activo").default(true),
});

// UBICACION_ACTUAL table
export const ubicacionesActuales = pgTable("UBICACION_ACTUAL", {
  usuarioId: serial("usuario_id").primaryKey().references(() => usuarios.idUsuario, { onDelete: "cascade" }),
  latitud: numeric("latitud", { precision: 10, scale: 7 }).notNull(),
  longitud: numeric("longitud", { precision: 10, scale: 7 }).notNull(),
  fechaActualizacion: timestamp("fecha_actualizacion").defaultNow(),
});

// UBICACION_FAVORITA table
export const ubicacionesFavoritas = pgTable("UBICACION_FAVORITA", {
  idFavorita: serial("id_favorita").primaryKey(),
  usuarioId: serial("usuario_id").notNull().references(() => usuarios.idUsuario, { onDelete: "cascade" }),
  ciudad: varchar("ciudad", { length: 255 }).notNull(),
  pais: varchar("pais", { length: 10 }).notNull(),
  latitud: numeric("latitud", { precision: 10, scale: 7 }).notNull(),
  longitud: numeric("longitud", { precision: 10, scale: 7 }).notNull(),
  nombreLugar: varchar("nombre_lugar", { length: 255 }).notNull(),
  aliasPersonalizado: varchar("alias_personalizado", { length: 100 }),
  fechaAgregado: timestamp("fecha_agregado").defaultNow(),
  notificarAlertas: boolean("notificar_alertas").default(true),
}, (table) => ({
  usuarioIdIdx: index("idx_usuario_id").on(table.usuarioId),
  uniqueUsuarioLatLon: uniqueIndex("uq_usuario_lat_lon").on(table.usuarioId, table.latitud, table.longitud),
}));

// CONSULTA_CLIMA table
export const consultasClima = pgTable("CONSULTA_CLIMA", {
  idConsulta: serial("id_consulta").primaryKey(),
  usuarioId: serial("usuario_id").references(() => usuarios.idUsuario, { onDelete: "set null" }),
  latitud: numeric("latitud", { precision: 10, scale: 7 }).notNull(),
  longitud: numeric("longitud", { precision: 10, scale: 7 }).notNull(),
  fechaConsulta: timestamp("fecha_consulta").defaultNow(),
  datosClima: json("datos_clima").notNull(),
}, (table) => ({
  usuarioFechaIdx: index("idx_usuario_fecha").on(table.usuarioId, table.fechaConsulta),
  coordenadasIdx: index("idx_coordenadas").on(table.latitud, table.longitud),
}));

// ALERTA_METEOROLOGICA table
export const alertasMeteorologicas = mysqlTable("ALERTA_METEOROLOGICA", {
  idAlerta: int("id_alerta").primaryKey().autoincrement(),
  tipoAlerta: varchar("tipo_alerta", { length: 50 }).notNull(),
  descripcion: text("descripcion"),
  severidad: varchar("severidad", { length: 20 }).notNull(),
  fechaEmision: datetime("fecha_emision").notNull(),
  fechaExpiracion: datetime("fecha_expiracion"),
  radioKm: int("radio_km"),
}, (table) => ({
  fechasIdx: index("idx_fechas").on(table.fechaEmision, table.fechaExpiracion),
}));

// NOTIFICACION table
export const notificaciones = mysqlTable("NOTIFICACION", {
  idNotificacion: int("id_notificacion").primaryKey().autoincrement(),
  usuarioId: int("usuario_id").notNull().references(() => usuarios.idUsuario, { onDelete: "cascade" }),
  alertaId: int("alerta_id").notNull().references(() => alertasMeteorologicas.idAlerta, { onDelete: "cascade" }),
  fechaEnvio: datetime("fecha_envio").default(sql`CURRENT_TIMESTAMP`),
  leida: tinyint("leida").default(0),
}, (table) => ({
  usuarioLeidaIdx: index("idx_usuario_leida").on(table.usuarioId, table.leida),
  alertaIdIdx: index("idx_alerta_id").on(table.alertaId),
}));

// SESION table
export const sesiones = mysqlTable("SESION", {
  idSesion: int("id_sesion").primaryKey().autoincrement(),
  usuarioId: int("usuario_id").notNull().references(() => usuarios.idUsuario, { onDelete: "cascade" }),
  token: text("token").notNull(),
  fechaExpiracion: datetime("fecha_expiracion").notNull(),
  activa: tinyint("activa").default(1),
}, (table) => ({
  tokenIdx: index("idx_token").on(table.token),
  expiracionIdx: index("idx_expiracion").on(table.fechaExpiracion),
  activaIdx: index("idx_activa").on(table.activa),
}));

// ========== Insert Schemas & Types ==========

export const insertUsuarioSchema = createInsertSchema(usuarios).omit({
  idUsuario: true,
  fechaRegistro: true,
  estaActivo: true,
});

export const insertUbicacionFavoritaSchema = createInsertSchema(ubicacionesFavoritas).omit({
  idFavorita: true,
  fechaAgregado: true,
});

export const insertConsultaClimaSchema = createInsertSchema(consultasClima).omit({
  idConsulta: true,
  fechaConsulta: true,
});

export type Usuario = typeof usuarios.$inferSelect;
export type InsertUsuario = z.infer<typeof insertUsuarioSchema>;

export type UbicacionFavorita = typeof ubicacionesFavoritas.$inferSelect;
export type InsertUbicacionFavorita = z.infer<typeof insertUbicacionFavoritaSchema>;

export type ConsultaClima = typeof consultasClima.$inferSelect;
export type InsertConsultaClima = z.infer<typeof insertConsultaClimaSchema>;

export const registroUsuarioSchema = z.object({
  email: z.string().email(),
  contrasena: z.string().min(6),
  nombre: z.string().min(2).optional(),
});

export const loginUsuarioSchema = z.object({
  email: z.string().email(),
  contrasena: z.string(),
});

export type RegistroUsuario = z.infer<typeof registroUsuarioSchema>;
export type LoginUsuario = z.infer<typeof loginUsuarioSchema>;
