# 📐 Arquitectura del Proyecto iWeather

## Estructura de Carpetas

Este proyecto sigue la arquitectura estándar de aplicaciones fullstack JavaScript modernas:

```
iWeather/
├── client/          → FRONTEND (React + TypeScript)
├── server/          → BACKEND (Express + Node.js)
├── shared/          → Tipos compartidos entre frontend y backend
└── attached_assets/ → Recursos estáticos (imágenes, etc.)
```

### 🎨 Frontend (`client/`)

**Tecnologías:**
- React 18 con TypeScript
- Vite como build tool
- TailwindCSS para estilos
- shadcn/ui para componentes reutilizables
- TanStack React Query para manejo de estado asíncrono
- Wouter para routing

**Estructura interna:**
```
client/
├── src/
│   ├── components/       # Componentes React reutilizables
│   │   ├── ui/          # Componentes de UI (shadcn)
│   │   ├── Header.tsx   # Encabezado con búsqueda
│   │   ├── WeatherHero.tsx  # Tarjeta principal del clima
│   │   ├── HourlyForecast.tsx
│   │   ├── DailyForecast.tsx
│   │   └── WeatherInfo.tsx
│   ├── pages/           # Páginas de la aplicación
│   │   ├── Home.tsx     # Página principal
│   │   └── not-found.tsx
│   ├── contexts/        # Contextos de React
│   │   ├── SettingsContext.tsx  # Idioma y unidades
│   │   └── ThemeProvider.tsx    # Tema claro/oscuro
│   ├── hooks/           # Custom hooks
│   │   ├── use-favorites.ts
│   │   ├── use-mobile.ts
│   │   └── use-toast.ts
│   ├── lib/             # Utilidades
│   │   ├── queryClient.ts
│   │   ├── translations.ts  # Sistema i18n
│   │   └── utils.ts
│   ├── App.tsx          # Componente raíz
│   ├── main.tsx         # Punto de entrada
│   └── index.css        # Estilos globales y tema
└── index.html
```

### ⚙️ Backend (`server/`)

**Tecnologías:**
- Express.js
- TypeScript
- Drizzle ORM (MySQL)
- OpenWeather API
- Sistema de fallback inteligente

**Estructura interna:**
```
server/
├── index.ts         # Punto de entrada del servidor
├── routes.ts        # Definición de rutas API
├── weather.ts       # Lógica de clima y APIs externas
├── db.ts            # Configuración de base de datos
├── storage.ts       # Interfaz de almacenamiento
└── vite.ts          # Configuración Vite en desarrollo
```

### 🔗 Shared (`shared/`)

**Contenido:**
- Schemas de Zod para validación
- Tipos TypeScript compartidos
- Definiciones de tablas de base de datos (Drizzle ORM)

```
shared/
└── schema.ts        # Schemas y tipos compartidos
```

## 🌐 API y Rutas

### Rutas del Backend

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/weather/city/:city` | Obtiene clima por nombre de ciudad |
| GET | `/api/weather/coordinates?lat=&lon=` | Obtiene clima por coordenadas |
| GET | `/api/weather/historical?city=&date=` | Obtiene clima histórico |
| GET | `/api/cities/search?q=` | Busca ciudades globalmente |

### Integración con APIs Externas

**OpenWeather API:**
- Geocoding API - Para búsqueda de ciudades
- One Call API - Para datos meteorológicos completos
- Fallback inteligente cuando la API no está disponible

## 📊 Base de Datos

**Motor:** MySQL (PostgreSQL en Replit)  
**ORM:** Drizzle ORM

**Tablas definidas:**
- `USUARIO` - Información de usuarios
- `UBICACION_ACTUAL` - Ubicación actual del usuario
- `UBICACION_FAVORITA` - Ciudades favoritas
- `CONSULTA_CLIMA` - Historial de consultas
- `ALERTA_METEOROLOGICA` - Alertas del clima
- `NOTIFICACION` - Notificaciones a usuarios
- `SESION` - Sesiones de usuario

**Estado actual:** Schema definido, persistencia en localStorage (frontend)

## 🎯 Flujo de Datos

1. **Usuario interactúa** con la UI (frontend)
2. **React Query** hace petición a API del backend
3. **Express** recibe la petición y valida con Zod
4. **weather.ts** consulta OpenWeather API o usa fallback
5. **Datos procesados** se envían al frontend
6. **Frontend renderiza** la información con componentes React

## 🔐 Características Implementadas

- ✅ Búsqueda global de ciudades en tiempo real
- ✅ Clima actual con métricas detalladas
- ✅ Pronóstico por hora (24 horas)
- ✅ Pronóstico diario (5 días)
- ✅ Datos históricos del clima
- ✅ Sistema de favoritos (localStorage)
- ✅ Internacionalización completo (ES/EN)
- ✅ Sistema de unidades (Métrico/Imperial)
- ✅ Tema claro/oscuro
- ✅ Diseño responsive
- ✅ Colores dinámicos según clima
- ✅ Sistema de fallback robusto

## 📦 Exportar para Entregables

Para generar una versión del proyecto con los nombres `frontend/` y `backend/` para presentación académica, ejecuta:

```bash
bash export-proyecto.sh
```

Esto creará una carpeta `iWeather-entregable/` con la estructura:
```
iWeather-entregable/
├── frontend/   (copia de client/)
├── backend/    (copia de server/)
├── shared/
└── documentación/
```

## 🛠️ Comandos de Desarrollo

```bash
# Iniciar servidor de desarrollo
npm run dev

# Compilar para producción
npm run build

# Iniciar en producción
npm start

# Verificar tipos TypeScript
npm run check

# Aplicar cambios al schema de BD
npm run db:push
```

## 📝 Notas Técnicas

### ¿Por qué `client/` y `server/` en desarrollo?

Los archivos de configuración de Vite y el sistema de build de Replit usan estas rutas. Para mantener la estabilidad del proyecto durante el desarrollo, mantenemos estos nombres internamente.

### Nomenclatura para Entregables

- **`client/`** = **Frontend** (Interfaz de usuario, React)
- **`server/`** = **Backend** (API, lógica de negocio, Express)
- **`shared/`** = **Común** (Tipos compartidos)

Esta es la convención estándar en el ecosistema JavaScript/TypeScript moderno.
