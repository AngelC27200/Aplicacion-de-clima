import express from 'express';
import session from 'express-session';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { testConnection, db } from './db/index';
import { registerRoutes } from './routes';

dotenv.config({ path: '.env' });

const app = express();
const PORT = process.env.PORT || 8081;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json());

// ✅ SESIONES EN MEMORIA (FUNCIONA SIEMPRE)
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'clave_secreta_muy_segura_para_desarrollo',
    resave: false,
    saveUninitialized: true, // ✅ true para desarrollo
    cookie: { 
      secure: false, // false en desarrollo
      maxAge: 24 * 60 * 60 * 1000 // 24 horas
    }
    // ✅ SIN store - usa MemoryStore por defecto
  })
);

// Servir archivos estáticos
app.use(express.static(path.join(__dirname, '../dist')));

// ✅ REGISTRAR RUTAS
registerRoutes(app);

// Ruta catch-all para SPA
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../dist/index.html'));
});

// Iniciar servidor
(async () => {
  try {
    const dbConnected = await testConnection();
    if (dbConnected) {
      console.log('✅ Conexión a MySQL establecida correctamente');
      console.log('🗄️  Base de datos: iWeather');
      
      app.listen(PORT, () => {
        console.log('🚀 ======================================');
        console.log('🚀 Servidor corriendo en http://localhost:' + PORT);
        console.log('🚀 ======================================');
        console.log('📊 Estado de la aplicación:');
        console.log('   ✅ MySQL conectado para usuarios y favoritos');
        console.log('   💡 Sesiones en memoria (para desarrollo)');
        console.log('   🌡️  APIs de clima funcionando');
        console.log('   🔐 Sistema de autenticación listo');
        console.log('   ⭐ Favoritos guardándose en MySQL');
      });
    } else {
      throw new Error('No se pudo conectar a MySQL');
    }
  } catch (error) {
    console.error('❌ Error iniciando servidor:', error);
    console.log('💡 Solución:');
    console.log('   1. Asegúrate que MySQL esté corriendo');
    console.log('   2. Verifica las credenciales en .env');
    console.log('   3. Ejecuta el script de tablas en MySQL Workbench');
    process.exit(1);
  }
})();