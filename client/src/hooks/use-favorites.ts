import { useState, useEffect } from "react";

export interface FavoriteCity {
  city: string;
  country: string;
  key: string;
}

const FAVORITES_KEY = "iweather-favorites";
const STORAGE_EVENT = "iweather-favorites-updated";

export function useFavorites() {
  const [favorites, setFavorites] = useState<FavoriteCity[]>([]);

  const loadFavorites = () => {
    const stored = localStorage.getItem(FAVORITES_KEY);
    if (stored) {
      try {
        setFavorites(JSON.parse(stored));
      } catch (error) {
        console.error("Failed to parse favorites:", error);
        setFavorites([]);
      }
    } else {
      setFavorites([]);
    }
  };

  useEffect(() => {
    loadFavorites();

    const handleStorageChange = () => {
      loadFavorites();
    };

    window.addEventListener(STORAGE_EVENT, handleStorageChange);
    return () => window.removeEventListener(STORAGE_EVENT, handleStorageChange);
  }, []);

  const addFavorite = (city: FavoriteCity) => {
    setFavorites((prev) => {
      const exists = prev.some((fav) => fav.key === city.key);
      if (exists) return prev;
      
      const updated = [...prev, city];
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
      window.dispatchEvent(new Event(STORAGE_EVENT));
      return updated;
    });
  };

  const removeFavorite = (cityKey: string) => {
    setFavorites((prev) => {
      const updated = prev.filter((fav) => fav.key !== cityKey);
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
      window.dispatchEvent(new Event(STORAGE_EVENT));
      return updated;
    });
  };

  const isFavorite = (cityKey: string) => {
    return favorites.some((fav) => fav.key === cityKey);
  };

  const toggleFavorite = (city: FavoriteCity) => {
    if (isFavorite(city.key)) {
      removeFavorite(city.key);
    } else {
      addFavorite(city);
    }
  };

  return {
    favorites,
    addFavorite,
    removeFavorite,
    isFavorite,
    toggleFavorite,
  };
}
