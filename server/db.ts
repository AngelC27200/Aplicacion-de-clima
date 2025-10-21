import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "@shared/schema";

// Database is optional - app works without it using localStorage
let db: any = null;

if (process.env.DATABASE_URL) {
  try {
    const connection = await mysql.createPool(process.env.DATABASE_URL);
    db = drizzle(connection, { schema, mode: "default" });
    console.log("✓ Database connected successfully");
  } catch (error) {
    console.warn("⚠ Database connection failed, continuing without database");
    console.warn("App will work using localStorage for data persistence");
  }
} else {
  console.log("ℹ No DATABASE_URL found - running without database");
  console.log("App will use localStorage for data persistence");
}

export { db, schema };
