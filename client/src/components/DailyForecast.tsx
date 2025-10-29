import { Card } from "@/components/ui/card";
import { Sun, Cloud, CloudRain, CloudSnow, CloudDrizzle } from "lucide-react";
import type { DailyForecast as DailyForecastType } from "@shared/schema";
import { useSettings } from "@/contexts/SettingsContext";
import { translations } from "@/lib/translations";
import { convertTemperature, getTemperatureUnit } from "@/lib/units";

interface DailyForecastProps {
  forecast: DailyForecastType[];
}

// ✅ ÍCONOS CON COLORES CORRECTOS
function getWeatherIcon(condition: string, size: number = 24) {
  const baseProps = { size };
  
  switch (condition) {
    case "clear":
      return <Sun {...baseProps} className="text-yellow-500" />; // ✅ AMARILLO
    case "partly_cloudy":
      return <Cloud {...baseProps} className="text-blue-300" />; // ✅ AZUL CLARO
    case "cloudy":
      return <Cloud {...baseProps} className="text-gray-400" />; // ✅ GRIS
    case "rainy":
      return <CloudRain {...baseProps} className="text-blue-400" />; // ✅ AZUL
    case "snowy":
      return <CloudSnow {...baseProps} className="text-blue-200" />; // ✅ AZUL MUY CLARO
    case "stormy":
      return <CloudDrizzle {...baseProps} className="text-purple-500" />; // ✅ MORADO
    default:
      return <Sun {...baseProps} className="text-yellow-500" />;
  }
}

export function DailyForecast({ forecast }: DailyForecastProps) {
  const { units, language } = useSettings();
  const t = translations[language];
  const tempUnit = getTemperatureUnit(units);

  const safeForecast = forecast || [];

  // ✅ FUNCIÓN MEJORADA PARA MOSTRAR DÍAS
  const formatDate = (dateString: string, index: number) => {
    try {
      const date = new Date(dateString);
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      // Para hoy y mañana
      if (date.toDateString() === today.toDateString()) {
        return t.today;
      } else if (date.toDateString() === tomorrow.toDateString()) {
        return t.tomorrow;
      } else {
        // Para los demás días: "Lun", "Mar", etc.
        const dayOfWeek = date.getDay();
        const daysShort = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        return t[daysShort[dayOfWeek] as keyof typeof t];
      }
    } catch (error) {
      // Fallback: usar días de la semana en secuencia
      const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
      return t[days[(new Date().getDay() + index) % 7] as keyof typeof t];
    }
  };

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-6">{t.dailyForecast}</h3>
      
      {/* ✅ DISEÑO EN CUADRÍCULA MEJORADO */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {safeForecast.slice(0, 15).map((day, index) => {
          const highTemp = convertTemperature(day.high, units);
          const lowTemp = convertTemperature(day.low, units);
          
          return (
            <div
              key={index}
              className="flex flex-col items-center p-4 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 transition-all duration-200 shadow-sm hover:shadow-md"
            >
              {/* ✅ DÍA DE LA SEMANA - MÁS DESTACADO */}
              <div className="text-sm font-semibold text-gray-800 mb-3">
                {formatDate(day.date, index)}
              </div>
              
              {/* ✅ ÍCONO MÁS GRANDE CON COLORES */}
              <div className="mb-3">
                {getWeatherIcon(day.condition, 32)}
              </div>
              
              {/* ✅ CONDICIÓN DEL CLIMA */}
              <div className="text-xs text-gray-600 mb-4 text-center capitalize">
                {t[day.condition as keyof typeof t] || day.condition}
              </div>
              
              {/* ✅ TEMPERATURAS MEJOR ORGANIZADAS */}
              <div className="flex items-center justify-center gap-3 w-full">
                <div className="text-center">
                  <div className="text-lg font-bold text-gray-800">
                    {Math.round(highTemp)}°
                  </div>
                  <div className="text-xs text-gray-500">Máx</div>
                </div>
                
                <div className="text-center">
                  <div className="text-lg font-semibold text-gray-500">
                    {Math.round(lowTemp)}°
                  </div>
                  <div className="text-xs text-gray-500">Mín</div>
                </div>
              </div>
              
              {/* ✅ UNIDAD DE TEMPERATURA */}
              <div className="text-xs text-gray-400 mt-2">
                {tempUnit}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}