#!/bin/bash

# Script para exportar el proyecto con nomenclatura frontend/backend
# Para entregables académicos

echo "🚀 Exportando proyecto iWeather para entregables..."

# Crear directorio de entregables
EXPORT_DIR="iWeather-entregable"
rm -rf "$EXPORT_DIR"
mkdir -p "$EXPORT_DIR"

echo "📁 Creando estructura de carpetas..."

# Copiar client/ como frontend/
cp -r client "$EXPORT_DIR/frontend"
echo "✅ Frontend copiado"

# Copiar server/ como backend/
cp -r server "$EXPORT_DIR/backend"
echo "✅ Backend copiado"

# Copiar shared/
cp -r shared "$EXPORT_DIR/shared"
echo "✅ Shared copiado"

# Crear carpeta de documentación
mkdir -p "$EXPORT_DIR/documentacion"

# Copiar documentación
cp ARQUITECTURA.md "$EXPORT_DIR/documentacion/" 2>/dev/null || echo "⚠️  ARQUITECTURA.md no encontrado"
cp ESTILOS_Y_PATRONES.md "$EXPORT_DIR/documentacion/" 2>/dev/null || echo "⚠️  ESTILOS_Y_PATRONES.md no encontrado"
cp design_guidelines.md "$EXPORT_DIR/documentacion/" 2>/dev/null || echo "⚠️  design_guidelines.md no encontrado"
cp README.md "$EXPORT_DIR/documentacion/" 2>/dev/null || echo "⚠️  README.md no encontrado"
cp replit.md "$EXPORT_DIR/documentacion/PROYECTO.md" 2>/dev/null || echo "⚠️  replit.md no encontrado"

# Copiar archivos de configuración importantes
cp package.json "$EXPORT_DIR/" 2>/dev/null
cp tsconfig.json "$EXPORT_DIR/" 2>/dev/null
cp tailwind.config.ts "$EXPORT_DIR/" 2>/dev/null
cp vite.config.ts "$EXPORT_DIR/" 2>/dev/null

# Crear archivo README para el entregable
cat > "$EXPORT_DIR/README.md" << 'EOF'
# iWeather - Aplicación del Clima

Aplicación web moderna para consulta del clima con soporte para múltiples ciudades, pronósticos, y datos históricos.

## Estructura del Proyecto

```
iWeather-entregable/
├── frontend/        # Interfaz de usuario (React + TypeScript)
├── backend/         # API y lógica de negocio (Express + Node.js)
├── shared/          # Tipos y schemas compartidos
└── documentacion/   # Documentación técnica completa
```

## Tecnologías Utilizadas

### Frontend
- React 18 + TypeScript
- TailwindCSS para estilos
- shadcn/ui para componentes
- TanStack React Query para manejo de estado
- Wouter para routing
- Vite como build tool

### Backend
- Express.js con TypeScript
- Drizzle ORM para base de datos
- MySQL/PostgreSQL
- OpenWeather API

## Características Principales

✅ Búsqueda global de ciudades en tiempo real  
✅ Clima actual con métricas detalladas (temperatura, humedad, viento, UV)  
✅ Pronóstico por hora (24 horas)  
✅ Pronóstico diario (5 días)  
✅ Datos históricos del clima  
✅ Sistema de favoritos  
✅ Internacionalización (Español/Inglés)  
✅ Cambio de unidades (Métrico/Imperial)  
✅ Tema claro/oscuro  
✅ Diseño responsive  
✅ Colores dinámicos según condición del clima  

## Componentes Reutilizables

Todos los componentes de UI están en `frontend/src/components/ui/` siguiendo
el sistema de diseño shadcn/ui, lo que garantiza consistencia visual y reutilización.

## Integración con APIs Externas

La aplicación se integra con **OpenWeather API** para obtener:
- Datos meteorológicos en tiempo real
- Geocodificación de ciudades
- Pronósticos horarios y diarios

Incluye un sistema de fallback inteligente para cuando la API no está disponible.

## Documentación

Consulta la carpeta `documentacion/` para:
- **ARQUITECTURA.md** - Estructura técnica del proyecto
- **ESTILOS_Y_PATRONES.md** - Guía de diseño y patrones visuales
- **PROYECTO.md** - Información detallada del proyecto

## Instalación y Ejecución

```bash
# Instalar dependencias
npm install

# Iniciar en desarrollo
npm run dev

# Compilar para producción
npm run build

# Ejecutar en producción
npm start
```

## Entregables Incluidos

✅ Código de interfaces (HTML, CSS, React, JS)  
✅ Integración con APIs externas (OpenWeather)  
✅ Backend completo (Express + Base de datos)  
✅ Componentes reutilizables (shadcn/ui)  
✅ Documentación de estilos y patrones visuales  

---

**Proyecto:** iWeather  
**Tecnologías:** React, TypeScript, Express, MySQL, TailwindCSS  
**APIs:** OpenWeather API  
EOF

echo ""
echo "✨ ¡Exportación completada!"
echo ""
echo "📂 Proyecto exportado en: $EXPORT_DIR/"
echo ""
echo "📋 Contenido:"
echo "   ├── frontend/      (Interfaz React)"
echo "   ├── backend/       (API Express)"
echo "   ├── shared/        (Tipos compartidos)"
echo "   ├── documentacion/ (Docs técnicas)"
echo "   └── README.md      (Descripción general)"
echo ""
echo "💡 Para comprimir:"
echo "   zip -r iWeather-entregable.zip $EXPORT_DIR/"
echo ""
