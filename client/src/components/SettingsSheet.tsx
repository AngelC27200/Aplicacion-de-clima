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
import { Calendar, MapPin, Trash2, Globe, Gauge } from "lucide-react";
import { useSettings, type Units, type Language } from "@/contexts/SettingsContext";
import { translations } from "@/lib/translations";
import { useFavorites } from "@/hooks/use-favorites";
import { useState } from "react";
import { Input } from "@/components/ui/input";

interface SettingsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCitySelect?: (cityName: string) => void;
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
  const [historicalDate, setHistoricalDate] = useState("");
  const t = translations[language];

  const handleFavoriteClick = (cityName: string) => {
    if (onCitySelect) {
      onCitySelect(cityName);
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
            {language === "es" 
              ? "Personaliza tu experiencia de iWeather"
              : "Customize your iWeather experience"
            }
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
                      onClick={() => handleFavoriteClick(fav.city)}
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
                {language === "es" ? "Ver" : "View"}
              </Button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
