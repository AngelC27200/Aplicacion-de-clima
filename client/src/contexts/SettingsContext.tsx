import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";

export type Units = "metric" | "imperial";
export type Language = "es" | "en";

interface SettingsContextType {
  units: Units;
  language: Language;
  setUnits: (units: Units) => void;
  setLanguage: (language: Language) => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  
  const [units, setUnitsState] = useState<Units>(() => {
    const saved = localStorage.getItem("weather-units");
    return (saved as Units) || "metric";
  });

  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem("weather-language");
    return (saved as Language) || "es";
  });

  useEffect(() => {
    if (isAuthenticated && user) {
      setLanguageState((user.idioma as Language) || "es");
      setUnitsState((user.unidades as Units) || "metric");
    }
  }, [isAuthenticated, user]);

  const setUnits = async (newUnits: Units) => {
    setUnitsState(newUnits);
    localStorage.setItem("weather-units", newUnits);
    
    if (isAuthenticated) {
      try {
        await apiRequest("PATCH", "/api/user/settings", { unidades: newUnits });
      } catch (error) {
        console.error("Failed to update units in database:", error);
      }
    }
  };

  const setLanguage = async (newLanguage: Language) => {
    setLanguageState(newLanguage);
    localStorage.setItem("weather-language", newLanguage);
    
    if (isAuthenticated) {
      try {
        await apiRequest("PATCH", "/api/user/settings", { idioma: newLanguage });
      } catch (error) {
        console.error("Failed to update language in database:", error);
      }
    }
  };

  return (
    <SettingsContext.Provider value={{ units, language, setUnits, setLanguage }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettings must be used within SettingsProvider");
  }
  return context;
}
