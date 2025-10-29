/// client/src/hooks/use-favorites.ts - VERSIÓN CON MYSQL
import { useState, useEffect } from 'react';

export interface FavoriteLocation {
  city: string;
  country: string;
  key: string;
  lat?: number;
  lon?: number;
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<FavoriteLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ✅ Cargar favoritos desde MySQL (NO localStorage)
  const loadFavorites = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/favorites');
      
      if (!response.ok) {
        throw new Error('Error al cargar favoritos');
      }
      
      const favoritesData = await response.json();
      setFavorites(favoritesData);
    } catch (err) {
      console.error('Error loading favorites:', err);
      setError('No se pudieron cargar los favoritos');
      setFavorites([]); // Limpiar en caso de error
    } finally {
      setLoading(false);
    }
  };

  // Cargar favoritos cuando el componente se monta
  useEffect(() => {
    loadFavorites();
  }, []);

  // ✅ Agregar o quitar favorito (usa MySQL)
  const toggleFavorite = async (location: FavoriteLocation) => {
    try {
      const isCurrentlyFavorite = favorites.some(fav => fav.key === location.key);
      
      if (isCurrentlyFavorite) {
        // ❌ ELIMINAR de favoritos (MySQL)
        const response = await fetch(
          `/api/favorites/${encodeURIComponent(location.city)}/${encodeURIComponent(location.country)}`, 
          { 
            method: 'DELETE' 
          }
        );
        
        if (response.ok) {
          // Actualizar estado local
          setFavorites(prev => prev.filter(fav => fav.key !== location.key));
        } else {
          throw new Error('Error al eliminar favorito');
        }
      } else {
        // ✅ AGREGAR a favoritos (MySQL) - CON VALORES POR DEFECTO
        const response = await fetch('/api/favorites', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json' 
          },
          body: JSON.stringify({
            city: location.city,
            country: location.country,
            lat: location.lat || 0,  // ✅ VALOR POR DEFECTO SI ES UNDEFINED
            lon: location.lon || 0   // ✅ VALOR POR DEFECTO SI ES UNDEFINED
          }),
        });
        
        if (response.ok) {
          // Actualizar estado local
          setFavorites(prev => [...prev, location]);
        } else {
          throw new Error('Error al agregar favorito');
        }
      }
    } catch (err) {
      console.error('Error toggling favorite:', err);
      setError('Error al actualizar favoritos');
    }
  };

  // ✅ Verificar si una ciudad es favorita
  const isFavorite = (key: string) => {
    return favorites.some(fav => fav.key === key);
  };

  return {
    favorites,
    loading,
    error,
    toggleFavorite,
    isFavorite,
    refreshFavorites: loadFavorites, // Para recargar manualmente
  };
}