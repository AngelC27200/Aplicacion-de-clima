import { db } from "./db";
import { sql } from "drizzle-orm";

async function initializeDatabase() {
  if (!db) {
    console.error("Database not connected");
    process.exit(1);
  }

  try {
    // Create usuarios table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS usuarios (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) NOT NULL UNIQUE,
        contrasena_hash VARCHAR(255) NOT NULL,
        nombre VARCHAR(100),
        fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
        idioma VARCHAR(5) DEFAULT 'es',
        unidades VARCHAR(10) DEFAULT 'metric',
        esta_activo BOOLEAN DEFAULT TRUE
      )
    `);
    console.log("✓ Table 'usuarios' created");

    // Create ubicaciones_favoritas table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS ubicaciones_favoritas (
        id INT AUTO_INCREMENT PRIMARY KEY,
        usuario_id INT NOT NULL,
        ciudad VARCHAR(255) NOT NULL,
        pais VARCHAR(10) NOT NULL,
        latitud DECIMAL(10, 7) NOT NULL,
        longitud DECIMAL(10, 7) NOT NULL,
        nombre_lugar VARCHAR(255) NOT NULL,
        fecha_agregado DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
        UNIQUE KEY uq_usuario_lat_lon (usuario_id, latitud, longitud),
        INDEX idx_usuario_id_favoritas (usuario_id)
      )
    `);
    console.log("✓ Table 'ubicaciones_favoritas' created");

    // Create consultas_clima table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS consultas_clima (
        id INT AUTO_INCREMENT PRIMARY KEY,
        usuario_id INT,
        latitud DECIMAL(10, 7) NOT NULL,
        longitud DECIMAL(10, 7) NOT NULL,
        fecha_consulta DATETIME DEFAULT CURRENT_TIMESTAMP,
        ip_address VARCHAR(45),
        user_agent TEXT,
        datos_clima JSON,
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL,
        INDEX idx_usuario_id_consultas (usuario_id),
        INDEX idx_fecha_consulta (fecha_consulta)
      )
    `);
    console.log("✓ Table 'consultas_clima' created");

    // Create sessions table (for express-mysql-session)
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS sessions (
        session_id VARCHAR(128) PRIMARY KEY,
        expires INT NOT NULL,
        data TEXT
      )
    `);
    console.log("✓ Table 'sessions' created");

    console.log("\n✅ Database initialized successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Error initializing database:", error);
    process.exit(1);
  }
}

// Wait a bit for db connection to establish
setTimeout(initializeDatabase, 2000);
