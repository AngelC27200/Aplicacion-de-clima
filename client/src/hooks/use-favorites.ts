import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "./use-auth";
import { useToast } from "@/hooks/use-toast";

export interface FavoriteCity {
  city: string;
  country: string;
  key: string;
  lat?: number;
  lon?: number;
}

export function useFavorites() {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  const { data: favorites = [], isLoading } = useQuery<FavoriteCity[]>({
    queryKey: ["/api/favorites"],
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
  });

  const addFavoriteMutation = useMutation({
    mutationFn: async (city: FavoriteCity) => {
      if (!city.lat || !city.lon) {
        throw new Error("Coordinates required");
      }
      const res = await apiRequest("POST", "/api/favorites", city);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/favorites"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo agregar favorito",
        variant: "destructive",
      });
    },
  });

  const removeFavoriteMutation = useMutation({
    mutationFn: async ({ city, country }: { city: string; country: string }) => {
      const res = await apiRequest("DELETE", `/api/favorites/${city}/${country}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/favorites"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo eliminar favorito",
        variant: "destructive",
      });
    },
  });

  const isFavorite = (cityKey: string) => {
    return favorites.some((fav) => fav.key === cityKey);
  };

  const addFavorite = async (city: FavoriteCity) => {
    if (!isAuthenticated) {
      toast({
        title: "Inicia sesión",
        description: "Debes iniciar sesión para guardar favoritos",
        variant: "destructive",
      });
      return;
    }
    
    if (isFavorite(city.key)) {
      return;
    }
    
    await addFavoriteMutation.mutateAsync(city);
  };

  const removeFavorite = async (cityKey: string) => {
    if (!isAuthenticated) {
      return;
    }
    
    const favorite = favorites.find((fav) => fav.key === cityKey);
    if (!favorite) {
      return;
    }
    
    await removeFavoriteMutation.mutateAsync({ 
      city: favorite.city, 
      country: favorite.country 
    });
  };

  const toggleFavorite = async (city: FavoriteCity) => {
    if (isFavorite(city.key)) {
      await removeFavorite(city.key);
    } else {
      await addFavorite(city);
    }
  };

  return {
    favorites,
    isLoading,
    addFavorite,
    removeFavorite,
    isFavorite,
    toggleFavorite,
    isAdding: addFavoriteMutation.isPending,
    isRemoving: removeFavoriteMutation.isPending,
  };
}
