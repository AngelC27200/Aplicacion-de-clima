import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Calendar, MapPin, Trash2, Globe, Gauge, Bell } from "lucide-react";
import { useSettings, type Units, type Language } from "@/contexts/SettingsContext";
import { translations } from "@/lib/translations";
import { useFavorites } from "@/hooks/use-favorites";
import { useAuth } from "@/hooks/use-auth";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { Input } from "@/components/ui/input";

interface SettingsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCitySelect?: (cityName: string, countryCode?: string) => void;
  onHistoricalDateSelect?: (date: string) => void;
}

export function SettingsSheet({ 
  open, 
  onOpenChange,
  onCitySelect,
  onHistoricalDateSelect 
}: SettingsSheetProps) {
  const { units, language, setUnits, setLanguage } = useSettings();
  const { favorites, removeFavorite } = useFavorites();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [historicalDate, setHistoricalDate] = useState("");
  const t = translations[language];

  const updateNotificationsMutation = useMutation({
    mutationFn: async (notificar: boolean) => {
      const response = await apiRequest("PATCH", "/api/user/settings", { notificarAlertas: notificar });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      toast({
        title: language === "es" ? "Preferencias actualizadas" : "Preferences updated",
        description: language === "es" ? "Tus preferencias de notificación se han guardado" : "Your notification preferences have been saved",
      });
    },
    onError: (error: any) => {
      toast({
        title: language === "es" ? "Error" : "Error",
        description: error.message || (language === "es" ? "No se pudo actualizar las preferencias" : "Could not update preferences"),
        variant: "destructive",
      });
    },
  });

  const handleFavoriteClick = (cityName: string, countryCode: string) => {
    if (onCitySelect) {
      onCitySelect(cityName, countryCode);
      onOpenChange(false);
    }
  };

  const handleHistoricalSubmit = () => {
    if (historicalDate && onHistoricalDateSelect) {
      onHistoricalDateSelect(historicalDate);
      onOpenChange(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent 
        className="w-full sm:max-w-md overflow-y-auto"
        data-testid="sheet-settings"
      >
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2" data-testid="title-settings">
            <Globe className="h-5 w-5" />
            {t.settingsTitle}
          </SheetTitle>
          <SheetDescription>
            {t.customizeExperience}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 py-6">
          {/* Units Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Gauge className="h-4 w-4 text-muted-foreground" />
              <Label className="text-base font-semibold">{t.unitsSection}</Label>
            </div>
            <RadioGroup 
              value={units} 
              onValueChange={(value) => setUnits(value as Units)}
              data-testid="radio-units"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="metric" id="metric" data-testid="radio-metric" />
                <Label htmlFor="metric" className="font-normal cursor-pointer">
                  {t.metric}
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="imperial" id="imperial" data-testid="radio-imperial" />
                <Label htmlFor="imperial" className="font-normal cursor-pointer">
                  {t.imperial}
                </Label>
              </div>
            </RadioGroup>
          </div>

          <Separator />

          {/* Language Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-muted-foreground" />
              <Label className="text-base font-semibold">{t.languageSection}</Label>
            </div>
            <RadioGroup 
              value={language} 
              onValueChange={(value) => setLanguage(value as Language)}
              data-testid="radio-language"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="es" id="spanish" data-testid="radio-spanish" />
                <Label htmlFor="spanish" className="font-normal cursor-pointer">
                  {t.spanish}
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="en" id="english" data-testid="radio-english" />
                <Label htmlFor="english" className="font-normal cursor-pointer">
                  {t.english}
                </Label>
              </div>
            </RadioGroup>
          </div>

          <Separator />

          {/* Favorites Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <Label className="text-base font-semibold">{t.favoritesSection}</Label>
            </div>
            {favorites.length === 0 ? (
              <p className="text-sm text-muted-foreground py-4 text-center">
                {t.noFavorites}
              </p>
            ) : (
              <div className="space-y-2">
                {favorites.map((fav) => (
                  <div
                    key={fav.key}
                    className="flex items-center justify-between p-3 rounded-lg border bg-card hover-elevate"
                    data-testid={`favorite-item-${fav.key}`}
                  >
                    <button
                      onClick={() => handleFavoriteClick(fav.city, fav.country)}
                      className="flex-1 text-left"
                      data-testid={`button-favorite-${fav.key}`}
                    >
                      <div className="font-medium">{fav.city}</div>
                      <div className="text-xs text-muted-foreground">{fav.country}</div>
                    </button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFavorite(fav.key)}
                      data-testid={`button-remove-${fav.key}`}
                      title={t.removeFromFavorites}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Weather Alerts Notifications Section - Solo para usuarios autenticados */}
          {isAuthenticated && user && (
            <>
              <Separator />
              
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-muted-foreground" />
                  <Label className="text-base font-semibold">
                    {language === "es" ? "Notificaciones de Alertas" : "Weather Alerts Notifications"}
                  </Label>
                </div>
                <p className="text-sm text-muted-foreground">
                  {language === "es" 
                    ? "Recibe emails cuando haya alertas meteorológicas en tus ubicaciones favoritas" 
                    : "Receive emails when there are weather alerts in your favorite locations"}
                </p>
                <div className="flex items-center justify-between p-3 rounded-lg border bg-card">
                  <Label htmlFor="notifications-switch" className="font-normal cursor-pointer flex-1">
                    {language === "es" ? "Activar notificaciones por email" : "Enable email notifications"}
                  </Label>
                  <Switch
                    id="notifications-switch"
                    checked={user.notificarAlertas}
                    onCheckedChange={(checked) => updateNotificationsMutation.mutate(checked)}
                    disabled={updateNotificationsMutation.isPending}
                    data-testid="switch-notifications"
                  />
                </div>
              </div>
            </>
          )}

          <Separator />

          {/* Historical Data Section */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <Label className="text-base font-semibold">{t.historicalSection}</Label>
            </div>
            <p className="text-sm text-muted-foreground">
              {t.viewHistorical}
            </p>
            <div className="flex gap-2">
              <Input
                type="date"
                value={historicalDate}
                onChange={(e) => setHistoricalDate(e.target.value)}
                max={new Date().toISOString().split('T')[0]}
                data-testid="input-historical-date"
                className="flex-1"
              />
              <Button 
                onClick={handleHistoricalSubmit}
                disabled={!historicalDate}
                data-testid="button-historical-submit"
              >
                {t.view}
              </Button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
