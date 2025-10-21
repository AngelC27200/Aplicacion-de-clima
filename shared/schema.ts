import { z } from "zod";
import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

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
  uvLevel: z.enum(["Bajo", "Moderado", "Fuerte", "Muy Fuerte", "Extremo"]),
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

// Database Tables for Authentication (Replit Auth)
// Session storage table - REQUIRED for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table - REQUIRED for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
