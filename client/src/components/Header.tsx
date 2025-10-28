import { Menu, Search, MapPin, X, Crosshair, Star, Settings, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useRef, useEffect } from "react";
import type { CitySearch } from "@shared/schema";
import { ThemeToggle } from "./ThemeToggle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useFavorites } from "@/hooks/use-favorites";
import { useAuth } from "@/hooks/use-auth";
import { useSettings } from "@/contexts/SettingsContext";
import { translations } from "@/lib/translations";
import { useQuery } from "@tanstack/react-query";

interface HeaderProps {
  onCitySelect: (cityName: string, countryCode?: string) => void;
  onLoginClick: () => void;
  onSettingsClick: () => void;
  onUseMyLocation?: () => void;
}

export function Header({ onCitySelect, onLoginClick, onSettingsClick, onUseMyLocation }: HeaderProps) {
  const { favorites } = useFavorites();
  const { user, isAuthenticated, logout } = useAuth();
  const { language } = useSettings();
  const t = translations[language];
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const searchRef = useRef<HTMLDivElement>(null);

  // Debounce búsqueda
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Buscar ciudades en el API
  const { data: searchResults, isLoading } = useQuery<CitySearch[]>({
    queryKey: [`/api/cities/search?q=${debouncedQuery}`],
    enabled: debouncedQuery.length >= 2,
  });

  const filteredCities = searchResults || [];

  const handleCityClick = (cityName: string) => {
    onCitySelect(cityName);
    setSearchQuery("");
    setShowResults(false);
    setSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            data-testid="button-menu"
            className="md:hidden"
          >
            <Menu className="h-5 w-5" />
          </Button>
          
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">
              <span className="text-foreground">i</span>
              <span className="text-primary">Weather</span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          <Button
            variant="ghost"
            size="icon"
            onClick={onSettingsClick}
            data-testid="button-settings"
            title={t.settings}
          >
            <Settings className="h-5 w-5" />
          </Button>
          
          {onUseMyLocation && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onUseMyLocation}
              data-testid="button-my-location"
              title={t.myLocation}
            >
              <Crosshair className="h-5 w-5" />
            </Button>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                data-testid="button-favorites"
                title={t.favorites}
              >
                <Star className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>{t.favorites}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {favorites.length === 0 ? (
                <div className="px-2 py-6 text-center text-sm text-muted-foreground">
                  {t.noFavorites}
                </div>
              ) : (
                favorites.map((fav) => (
                  <DropdownMenuItem
                    key={fav.key}
                    onClick={() => onCitySelect(fav.city, fav.country)}
                    data-testid={`favorite-${fav.key}`}
                  >
                    <MapPin className="mr-2 h-4 w-4" />
                    <div>
                      <div className="font-medium">{fav.city}</div>
                      <div className="text-xs text-muted-foreground">{fav.country}</div>
                    </div>
                  </DropdownMenuItem>
                ))
              )}
            </DropdownMenuContent>
          </DropdownMenu>
          
          {!searchOpen && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSearchOpen(true)}
              data-testid="button-search-open"
              className="md:hidden"
            >
              <Search className="h-5 w-5" />
            </Button>
          )}

          <div ref={searchRef} className={`relative ${searchOpen ? "block" : "hidden md:block"}`}>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder={t.searchCity}
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowResults(true);
                }}
                onFocus={() => setShowResults(true)}
                className="w-64 pl-9 pr-9"
                data-testid="input-search"
              />
              {searchOpen && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-1/2 -translate-y-1/2 md:hidden h-9 w-9"
                  onClick={() => {
                    setSearchOpen(false);
                    setSearchQuery("");
                    setShowResults(false);
                  }}
                  data-testid="button-search-close"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>

            {showResults && searchQuery && (
              <div className="absolute top-full mt-2 w-full rounded-lg border bg-popover shadow-lg animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="max-h-64 overflow-y-auto p-2">
                  {isLoading && debouncedQuery.length >= 2 ? (
                    <div className="flex items-center justify-center py-8 text-sm text-muted-foreground">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                    </div>
                  ) : filteredCities.length > 0 ? (
                    filteredCities.map((city) => (
                      <button
                        key={city.key}
                        onClick={() => handleCityClick(city.city)}
                        className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left hover-elevate active-elevate-2"
                        data-testid={`search-result-${city.key}`}
                      >
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <div className="font-medium text-sm">{city.city}</div>
                          <div className="text-xs text-muted-foreground">
                            {city.country}
                          </div>
                        </div>
                      </button>
                    ))
                  ) : searchQuery.length < 2 ? (
                    <div className="py-8 text-center text-sm text-muted-foreground">
                      {t.searchCity}
                    </div>
                  ) : (
                    <div className="py-8 text-center text-sm text-muted-foreground">
                      No se encontraron ciudades
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  data-testid="button-user-menu"
                >
                  <User className="h-4 w-4 mr-2" />
                  {user?.nombre || user?.email}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>{user?.email}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => logout()}
                  data-testid="button-logout"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  {t.logout}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              variant="outline"
              onClick={onLoginClick}
              data-testid="button-login"
            >
              {t.login}
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
