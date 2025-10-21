import type { Units } from "@/contexts/SettingsContext";

export function convertTemperature(celsius: number, units: Units): number {
  if (units === "imperial") {
    return (celsius * 9) / 5 + 32;
  }
  return celsius;
}

export function convertSpeed(kmh: number, units: Units): number {
  if (units === "imperial") {
    return kmh * 0.621371;
  }
  return kmh;
}

export function convertVisibility(km: number, units: Units): number {
  if (units === "imperial") {
    return km * 0.621371;
  }
  return km;
}

export function convertPressure(hpa: number, units: Units): number {
  if (units === "imperial") {
    return hpa * 0.02953;
  }
  return hpa;
}

export function getTemperatureUnit(units: Units): string {
  return units === "imperial" ? "°F" : "°C";
}

export function getSpeedUnit(units: Units): string {
  return units === "imperial" ? "mph" : "km/h";
}

export function getVisibilityUnit(units: Units): string {
  return units === "imperial" ? "mi" : "km";
}

export function getPressureUnit(units: Units): string {
  return units === "imperial" ? "inHg" : "hPa";
}
