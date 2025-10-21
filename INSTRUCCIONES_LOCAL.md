# 🚀 Instrucciones para Ejecutar iWeather Localmente

Esta guía te ayudará a ejecutar el proyecto iWeather en tu computadora local después de descargar el ZIP.

---

## 📋 Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

- **Node.js** (versión 18 o superior)
  - Descarga: https://nodejs.org/
  - Verifica la instalación: `node --version`
  
- **npm** (viene con Node.js)
  - Verifica la instalación: `npm --version`

- **Git** (opcional, pero recomendado)
  - Descarga: https://git-scm.com/

---

## 🔧 Pasos de Instalación

### 1️⃣ **Abrir el Proyecto en Visual Studio Code**

```bash
# Si descargaste el ZIP, descomprímelo
# Luego abre la carpeta en VSCode:
# Archivo > Abrir Carpeta > Selecciona la carpeta iWeather
```

### 2️⃣ **Abrir la Terminal en VSCode**

- **Windows/Linux**: `Ctrl + ñ` o `Ctrl + J`
- **Mac**: `Cmd + J`
- O desde el menú: **Terminal > Nueva Terminal**

### 3️⃣ **Instalar Dependencias**

En la terminal, ejecuta:

```bash
npm install
```

Este comando instalará todas las librerías necesarias. Puede tomar 2-5 minutos.

**Nota:** Verás muchas líneas de texto. Es normal. Espera hasta que termine.

### 4️⃣ **Configurar Variables de Entorno**

#### a) Crear archivo `.env`

En la raíz del proyecto (donde está `package.json`), crea un archivo llamado `.env`

**En VSCode:**
- Click derecho en el explorador de archivos
- "Nuevo archivo"
- Nómbralo exactamente: `.env` (con el punto al inicio)

#### b) Agregar tus credenciales

Copia y pega esto en el archivo `.env`:

```env
OPENWEATHER_API_KEY=tu_api_key_aqui
SESSION_SECRET=mi_secreto_super_seguro_123
```

#### c) Obtener tu API Key de OpenWeather (GRATIS)

1. Ve a: https://openweathermap.org/api
2. Click en "Sign Up" (registrarse)
3. Crea una cuenta gratis
4. Ve a "API Keys" en tu perfil
5. Copia tu API Key
6. Reemplaza `tu_api_key_aqui` en el archivo `.env` con tu API Key real

**Ejemplo de `.env` completo:**
```env
OPENWEATHER_API_KEY=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
SESSION_SECRET=mi_secreto_super_seguro_123
```

### 5️⃣ **Ejecutar el Proyecto**

En la terminal, ejecuta:

```bash
npm run dev
```

Verás algo como:

```
> rest-express@1.0.0 dev
> NODE_ENV=development tsx server/index.ts

Server running on http://localhost:5000
```

### 6️⃣ **Abrir en el Navegador**

Abre tu navegador favorito (Chrome, Firefox, Edge) y ve a:

```
http://localhost:5000
```

¡Listo! 🎉 Deberías ver la aplicación iWeather funcionando.

---

## 🛑 Detener el Servidor

Para detener la aplicación:

- En la terminal de VSCode, presiona: `Ctrl + C`
- Confirma con `S` o `Y` si te pregunta

---

## ❌ Solución de Problemas Comunes

### **Error: "Cannot find module"**

**Solución:**
```bash
# Borra node_modules e instala de nuevo
rm -rf node_modules
npm install
```

### **Error: "Port 5000 is already in use"**

**Solución:**
```bash
# En Windows:
netstat -ano | findstr :5000
taskkill /PID <numero_PID> /F

# En Mac/Linux:
lsof -ti:5000 | xargs kill -9
```

O simplemente cambia el puerto en `server/index.ts`:
```typescript
const PORT = 3000; // Cambia de 5000 a 3000
```

### **Error: "OPENWEATHER_API_KEY is not defined"**

**Solución:**
- Verifica que el archivo `.env` esté en la raíz del proyecto
- Verifica que la API key esté correcta
- Reinicia el servidor (`Ctrl + C` y luego `npm run dev`)

### **La página no carga / "Cannot GET /"**

**Solución:**
- Espera 10-15 segundos después de ejecutar `npm run dev`
- Refresca la página en el navegador (F5)
- Verifica que no haya errores en la terminal

### **Errores de TypeScript**

**Solución:**
```bash
# Verifica los errores
npm run check

# Si persisten, ignóralos y ejecuta:
npm run dev
```

---

## 📁 Estructura del Proyecto

```
iWeather/
├── client/              ← FRONTEND (React)
│   ├── src/
│   │   ├── components/  ← Componentes reutilizables
│   │   ├── pages/       ← Páginas de la app
│   │   └── lib/         ← Utilidades
│   └── index.html
│
├── server/              ← BACKEND (Express)
│   ├── index.ts         ← Punto de entrada
│   ├── routes.ts        ← Rutas API
│   └── weather.ts       ← Lógica del clima
│
├── shared/              ← Código compartido
│   └── schema.ts        ← Tipos TypeScript
│
├── .env                 ← Variables de entorno (TÚ LO CREAS)
├── package.json         ← Dependencias
└── README.md
```

---

## 🎓 Comandos Útiles

```bash
# Instalar dependencias
npm install

# Ejecutar en modo desarrollo
npm run dev

# Compilar para producción
npm run build

# Ejecutar versión de producción
npm start

# Verificar errores de TypeScript
npm run check
```

---

## 🌐 URLs Importantes

- **Aplicación local:** http://localhost:5000
- **OpenWeather API:** https://openweathermap.org/api
- **Documentación React:** https://react.dev/
- **Documentación Express:** https://expressjs.com/

---

## 📝 Notas Importantes

1. **Nunca compartas tu `.env`**: Este archivo contiene información sensible
2. **El archivo `.env` NO se sube a Git**: Está en `.gitignore`
3. **La base de datos es opcional**: La app funciona sin MySQL, usa localStorage
4. **Necesitas internet**: Para obtener datos reales del clima de OpenWeather

---

## 🆘 ¿Necesitas Ayuda?

Si tienes problemas:

1. Lee los mensajes de error en la terminal
2. Verifica que instalaste Node.js correctamente
3. Verifica que tu API Key de OpenWeather esté activa
4. Intenta reiniciar VSCode
5. Intenta reiniciar tu computadora

---

## ✅ Checklist de Verificación

Antes de ejecutar, verifica que:

- [ ] Node.js está instalado (`node --version`)
- [ ] npm está instalado (`npm --version`)
- [ ] Ejecutaste `npm install`
- [ ] Creaste el archivo `.env`
- [ ] Agregaste tu OPENWEATHER_API_KEY al `.env`
- [ ] No hay otro proceso usando el puerto 5000

---

¡Listo para desarrollar! 🚀
