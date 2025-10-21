# 🎨 Documentación de Estilos y Patrones Visuales - iWeather

> Guía completa del sistema de diseño, componentes reutilizables y patrones visuales

---

## 📋 Tabla de Contenidos

1. [Paleta de Colores](#-paleta-de-colores)
2. [Tipografía](#-tipografía)
3. [Sistema de Espaciado](#-sistema-de-espaciado)
4. [Componentes Reutilizables](#-componentes-reutilizables)
5. [Patrones de Diseño](#-patrones-de-diseño)
6. [Animaciones e Interacciones](#-animaciones-e-interacciones)
7. [Responsive Design](#-responsive-design)
8. [Accesibilidad](#-accesibilidad)
9. [Ejemplos de Código](#-ejemplos-de-código)

---

## 🎨 Paleta de Colores

### Tema Claro (Light Mode)

| Elemento | HSL | Uso |
|----------|-----|-----|
| **Primary** | `210 85% 55%` | Color principal (azul cielo) - Botones, enlaces, énfasis |
| **Background** | `210 25% 98%` | Fondo principal de la aplicación |
| **Card** | `0 0% 100%` | Fondo de tarjetas y contenedores |
| **Foreground** | `220 15% 20%` | Texto principal (casi negro) |
| **Muted Foreground** | `220 10% 50%` | Texto secundario (gris medio) |
| **Border** | `210 15% 88%` | Bordes de elementos |
| **Input** | `210 20% 75%` | Bordes de inputs |
| **Secondary** | `210 18% 94%` | Fondos alternativos |
| **Accent** | `210 30% 94%` | Destacados sutiles |

### Tema Oscuro (Dark Mode)

| Elemento | HSL | Uso |
|----------|-----|-----|
| **Primary** | `210 75% 65%` | Color principal (azul más claro) |
| **Background** | `220 20% 12%` | Fondo principal oscuro |
| **Card** | `220 18% 16%` | Fondo de tarjetas (ligeramente más claro) |
| **Foreground** | `210 15% 95%` | Texto principal (casi blanco) |
| **Muted Foreground** | `210 10% 70%` | Texto secundario (gris claro) |
| **Border** | `220 15% 25%` | Bordes de elementos |

### Colores Dinámicos del Clima

Los fondos del componente principal cambian según la condición climática:

```typescript
// Función getWeatherGradient en WeatherHero.tsx
const gradients = {
  clear: "from-sky-400 to-blue-500",        // Despejado
  partly_cloudy: "from-blue-300 to-sky-400", // Parcialmente nublado
  cloudy: "from-gray-400 to-slate-500",      // Nublado
  rainy: "from-blue-600 to-slate-700",       // Lluvioso
  stormy: "from-slate-700 to-gray-800",      // Tormentoso
  snowy: "from-slate-300 to-blue-200"        // Nevado
};
```

### Colores de Estado

| Estado | Color | Código |
|--------|-------|--------|
| **Success** | Verde | `142 76% 36%` |
| **Warning** | Amarillo | `48 96% 53%` |
| **Error/Destructive** | Rojo | `0 84% 48%` |
| **Info** | Azul | `210 85% 55%` |

---

## 📝 Tipografía

### Familias de Fuentes

```css
/* En index.css */
--font-sans: 'Inter', 'Poppins', 'Open Sans', sans-serif;
--font-serif: Georgia, serif;
--font-mono: Menlo, monospace;
```

**Fuentes importadas desde Google Fonts:**
- Inter - Para texto de interfaz
- Poppins - Para títulos y énfasis

### Escala de Tamaños

| Uso | Clase Tailwind | Tamaño | Peso |
|-----|---------------|---------|------|
| **Temperatura grande** | `text-7xl` | 4.5rem (72px) | 700 (Bold) |
| **Título principal** | `text-3xl` | 1.875rem (30px) | 600 (Semibold) |
| **Subtítulos** | `text-xl` | 1.25rem (20px) | 600 (Semibold) |
| **Cuerpo principal** | `text-base` | 1rem (16px) | 400 (Regular) |
| **Cuerpo pequeño** | `text-sm` | 0.875rem (14px) | 400 (Regular) |
| **Etiquetas** | `text-xs` | 0.75rem (12px) | 500 (Medium) |

### Jerarquía de Texto

```tsx
// Ejemplo de uso
<h1 className="text-3xl font-bold">Título Principal</h1>
<h2 className="text-xl font-semibold">Subtítulo</h2>
<p className="text-base">Texto principal</p>
<span className="text-sm text-muted-foreground">Texto secundario</span>
```

---

## 📏 Sistema de Espaciado

### Unidades Base

Basado en el sistema de Tailwind CSS con `0.25rem` (4px) como unidad base:

| Clase | Valor | Píxeles | Uso |
|-------|-------|---------|-----|
| `p-2` | 0.5rem | 8px | Espaciado mínimo |
| `p-4` | 1rem | 16px | Espaciado pequeño |
| `p-6` | 1.5rem | 24px | Espaciado mediano |
| `p-8` | 2rem | 32px | Espaciado grande |
| `p-12` | 3rem | 48px | Espaciado extra grande |

### Patrones de Espaciado

```tsx
// Container principal
<div className="container mx-auto px-4 py-8">

// Tarjeta estándar
<Card className="p-6">

// Sección con separación
<section className="space-y-8">

// Grid con gaps
<div className="grid grid-cols-2 gap-4">
```

---

## 🧩 Componentes Reutilizables

### Sistema de Componentes

Basado en **shadcn/ui** sobre **Radix UI**. Todos los componentes están en `client/src/components/ui/`

#### 1. Button

```tsx
import { Button } from "@/components/ui/button";

// Variantes disponibles
<Button variant="default">Primario</Button>
<Button variant="secondary">Secundario</Button>
<Button variant="outline">Contorneado</Button>
<Button variant="ghost">Transparente</Button>
<Button variant="destructive">Peligro</Button>

// Tamaños
<Button size="sm">Pequeño</Button>
<Button size="default">Normal</Button>
<Button size="lg">Grande</Button>
<Button size="icon">Icono</Button>
```

#### 2. Card

```tsx
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter
} from "@/components/ui/card";

<Card>
  <CardHeader>
    <CardTitle>Título</CardTitle>
    <CardDescription>Descripción</CardDescription>
  </CardHeader>
  <CardContent>
    Contenido principal
  </CardContent>
  <CardFooter>
    Pie de tarjeta
  </CardFooter>
</Card>
```

#### 3. Input

```tsx
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

<div className="space-y-2">
  <Label htmlFor="email">Email</Label>
  <Input
    id="email"
    type="email"
    placeholder="usuario@ejemplo.com"
  />
</div>
```

#### 4. Dialog/Modal

```tsx
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";

<Dialog>
  <DialogTrigger asChild>
    <Button>Abrir</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Título del Modal</DialogTitle>
    </DialogHeader>
    <div>Contenido del modal</div>
  </DialogContent>
</Dialog>
```

#### 5. Select

```tsx
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";

<Select>
  <SelectTrigger>
    <SelectValue placeholder="Selecciona..." />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="option1">Opción 1</SelectItem>
    <SelectItem value="option2">Opción 2</SelectItem>
  </SelectContent>
</Select>
```

### Componentes Personalizados del Proyecto

#### WeatherHero

Tarjeta principal que muestra el clima actual con gradiente dinámico:

```tsx
<WeatherHero
  currentWeather={weatherData}
  isFavorite={false}
  onToggleFavorite={() => {}}
/>
```

**Características:**
- Gradiente dinámico según condición climática
- Temperatura grande y destacada
- Icono de clima animado
- Botón de favoritos
- Información de ubicación

#### HourlyForecast

Gráfico de 24 horas con visualización SVG:

```tsx
<HourlyForecast hourlyData={weatherData.hourlyForecast} />
```

**Características:**
- Gráfico SVG responsive
- Curva suave de temperatura
- Gradiente de relleno
- Etiquetas de hora y temperatura

#### DailyForecast

Pronóstico de 5 días en tarjetas:

```tsx
<DailyForecast dailyForecasts={weatherData.dailyForecast} />
```

**Características:**
- Grid responsive
- Iconos de clima
- Temperaturas máximas y mínimas
- Nombre del día traducido

#### WeatherInfo

Grid de métricas detalladas:

```tsx
<WeatherInfo
  uvIndex={8}
  uvLevel="uvHigh"
  humidity={65}
  pressure={1013}
  windSpeed={12.5}
  windDirection="northeast"
/>
```

**Características:**
- Grid 2x2 en desktop
- Iconos Lucide
- Valores con unidades
- Indicadores visuales (barras de progreso para UV)

---

## 🎭 Patrones de Diseño

### 1. Layout Container

```tsx
// Patrón estándar de página
<div className="min-h-screen bg-background">
  <Header />
  <main className="container mx-auto px-4 py-8 space-y-8">
    {/* Contenido */}
  </main>
</div>
```

### 2. Tarjeta de Información

```tsx
<Card className="p-6">
  <div className="flex items-center gap-2 mb-2">
    <Icon className="w-5 h-5 text-muted-foreground" />
    <span className="text-sm text-muted-foreground">Etiqueta</span>
  </div>
  <p className="text-2xl font-bold">Valor</p>
</Card>
```

### 3. Grid Responsive

```tsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
  {/* Elementos */}
</div>
```

### 4. Búsqueda con Dropdown

```tsx
<div className="relative">
  <Input
    placeholder="Buscar..."
    value={query}
    onChange={e => setQuery(e.target.value)}
  />
  {showResults && (
    <div className="absolute top-full mt-2 w-full bg-card border rounded-lg shadow-lg">
      {results.map(result => (
        <div className="px-4 py-2 hover:bg-accent cursor-pointer">
          {result}
        </div>
      ))}
    </div>
  )}
</div>
```

### 5. Loading States

```tsx
import { Skeleton } from "@/components/ui/skeleton";

{isLoading ? (
  <Skeleton className="h-64 w-full rounded-3xl" />
) : (
  <WeatherHero currentWeather={data} />
)}
```

---

## ✨ Animaciones e Interacciones

### Transiciones de Hover

```tsx
// Elevación sutil en cards
<Card className="transition-transform hover:scale-105 duration-200" />

// Cambio de color en botones
<Button className="transition-colors" />
```

### Animaciones de Entrada

```tsx
// Fade in
<div className="animate-in fade-in duration-300">

// Slide from bottom
<div className="animate-in slide-in-from-bottom-4 duration-500">
```

### Estados Interactivos

```css
/* Estilos automáticos en index.css */

/* Elevación en hover */
.hover-elevate:hover {
  background: var(--elevate-1);
}

/* Elevación en active */
.active-elevate-2:active {
  background: var(--elevate-2);
}
```

---

## 📱 Responsive Design

### Breakpoints

```css
/* Tailwind breakpoints */
sm: 640px   /* Mobile grande */
md: 768px   /* Tablet */
lg: 1024px  /* Desktop pequeño */
xl: 1280px  /* Desktop */
2xl: 1536px /* Desktop grande */
```

### Ejemplos Responsive

```tsx
// Ocultar en mobile, mostrar en desktop
<div className="hidden md:block">Solo desktop</div>

// Grid adaptable
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

// Texto responsive
<h1 className="text-2xl md:text-3xl lg:text-4xl">
```

---

## ♿ Accesibilidad

### Principios Implementados

1. **Contraste de Colores**
   - Relación 4.5:1 mínimo para texto normal
   - 3:1 para texto grande

2. **Navegación por Teclado**
   - Todos los elementos interactivos accesibles con Tab
   - Focus visible con `ring-2 ring-primary`

3. **ARIA Labels**
   ```tsx
   <button aria-label="Cerrar modal">
     <X className="w-4 h-4" />
   </button>
   ```

4. **Test IDs**
   ```tsx
   <Button data-testid="button-submit">Enviar</Button>
   <Input data-testid="input-email" type="email" />
   ```

---

## 💻 Ejemplos de Código

### Ejemplo Completo: Tarjeta de Métrica

```tsx
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Sun } from "lucide-react";

export function UVIndexCard({ uvIndex, uvLevel }: { uvIndex: number; uvLevel: string }) {
  return (
    <Card className="p-6">
      <div className="flex items-center gap-2 mb-3">
        <Sun className="w-5 h-5 text-muted-foreground" />
        <span className="text-sm font-medium text-muted-foreground">
          Índice UV
        </span>
      </div>
      
      <div className="space-y-2">
        <p className="text-3xl font-bold">{uvIndex}</p>
        <p className="text-sm text-muted-foreground">{uvLevel}</p>
        <Progress value={(uvIndex / 11) * 100} className="h-2" />
      </div>
    </Card>
  );
}
```

### Ejemplo: Tema Dinámico

```tsx
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === "light" ? "dark" : "light")}
    >
      <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
    </Button>
  );
}
```

### Ejemplo: Internacionalización

```tsx
import { useSettings } from "@/contexts/SettingsContext";
import { translations } from "@/lib/translations";

export function Greeting() {
  const { language } = useSettings();
  const t = translations[language];
  
  return (
    <h1 className="text-2xl font-bold">
      {t.welcome}
    </h1>
  );
}
```

---

## 📐 Reglas de Consistencia

1. **Espaciado:** Usar múltiplos de 4px (1, 2, 3, 4, 6, 8, 12, 16)
2. **Bordes:** Siempre usar `rounded-lg` (0.5rem) o `rounded-full` para círculos
3. **Sombras:** Usar las variables CSS predefinidas (`--shadow-sm`, `--shadow-md`, etc.)
4. **Iconos:** Tamaño consistente `w-5 h-5` para iconos en UI, `w-6 h-6` para iconos principales
5. **Colores:** Siempre usar las variables CSS del tema, nunca colores hardcoded

---

## 🎯 Mejores Prácticas

### ✅ Hacer

- Usar componentes de shadcn/ui para consistencia
- Aplicar clases de Tailwind para estilos
- Mantener jerarquía visual clara
- Usar variables CSS del tema
- Implementar estados de loading
- Añadir data-testid a elementos interactivos

### ❌ Evitar

- CSS inline excepto para valores dinámicos
- Colores hardcoded (ej: `bg-blue-500`)
- Mezclar sistemas de espaciado
- Ignorar estados responsive
- Olvidar accesibilidad

---

## 📚 Recursos Adicionales

- **shadcn/ui:** https://ui.shadcn.com/
- **Tailwind CSS:** https://tailwindcss.com/
- **Radix UI:** https://www.radix-ui.com/
- **Lucide Icons:** https://lucide.dev/

---

**Versión:** 1.0  
**Última actualización:** Octubre 2025  
**Proyecto:** iWeather - Aplicación del Clima
