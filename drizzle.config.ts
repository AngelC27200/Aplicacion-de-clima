import type { Config } from 'drizzle-kit';

export default {
  schema: './shared/schema.ts',
  out: './drizzle',
  dialect: 'mysql',
  dbCredentials: {
    host: '127.0.0.1',
    port: 3306,
    user: 'root',
    password: 'Angel365',
    database: 'iWeather', // Cambiado a iWeather (con W mayúscula)
  },
} satisfies Config;