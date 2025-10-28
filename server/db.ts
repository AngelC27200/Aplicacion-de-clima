import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "@shared/schema";

// Database connection
let db: any = null;

// Initialize database connection asynchronously
async function initializeDatabase() {
  if (process.env.DATABASE_URL) {
    try {
      const pool = new Pool({
        connectionString: process.env.DATABASE_URL,
      });
      db = drizzle(pool, { schema });
      console.log("✓ Database connected successfully (PostgreSQL)");
    } catch (error) {
      console.warn("⚠ Database connection failed, continuing without database");
      console.warn("App will work using localStorage for data persistence");
    }
  } else {
    console.log("ℹ No DATABASE_URL found - running without database");
    console.log("App will use localStorage for data persistence");
  }
}

// Start database initialization (non-blocking)
initializeDatabase().catch(err => {
  console.warn("Database initialization error:", err);
});

export { db, schema };
