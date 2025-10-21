import { createContext, useContext, useState, useEffect, ReactNode } from "react";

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
  const [units, setUnitsState] = useState<Units>(() => {
    const saved = localStorage.getItem("weather-units");
    return (saved as Units) || "metric";
  });

  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem("weather-language");
    return (saved as Language) || "es";
  });

  const setUnits = (newUnits: Units) => {
    setUnitsState(newUnits);
    localStorage.setItem("weather-units", newUnits);
  };

  const setLanguage = (newLanguage: Language) => {
    setLanguageState(newLanguage);
    localStorage.setItem("weather-language", newLanguage);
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
