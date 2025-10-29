import 'dotenv/config';
import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import * as schema from '../../shared/schema.js';

// Cargar variables de entorno - FORZAR la carga
dotenv.config({ path: '.env' });

// Verificar si DATABASE_URL está definida
console.log('DATABASE_URL:', process.env.DATABASE_URL ? '✅ Definida' : '❌ No definida');

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL no está definida en las variables de entorno');
}

// Configurar conexión a MySQL
const connection = mysql.createPool(process.env.DATABASE_URL);

// Crear instancia de Drizzle con el schema
export const db = drizzle(connection, { schema, mode: 'default' });

// Función para verificar la conexión
export async function testConnection() {
  try {
    const [result] = await connection.execute('SELECT 1');
    console.log('✅ Conexión a la base de datos establecida correctamente');
    return true;
  } catch (error) {
    console.error('❌ Error conectando a la base de datos:', error);
    return false;
  }
}