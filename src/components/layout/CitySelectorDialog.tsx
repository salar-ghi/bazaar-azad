import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin, Search, Check } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { IRAN_PROVINCES, POPULAR_CITIES } from '@/data/iranCities';
import { useLocationStore } from '@/store/locationStore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface CitySelectorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const CitySelectorDialog: React.FC<CitySelectorDialogProps> = ({ open, onOpenChange }) => {
  const { province: currentProvince, city: currentCity, setLocation } = useLocationStore();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProvinceName, setSelectedProvinceName] = useState<string | null>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const selectedProvince = useMemo(
    () => IRAN_PROVINCES.find((p) => p.name === selectedProvinceName) ?? null,
    [selectedProvinceName],
  );

  const searchResults = useMemo(() => {
    if (!normalizedQuery) return [];
    const matches: Array<{ province: string; city: string }> = [];
    for (const province of IRAN_PROVINCES) {
      const provinceMatches = province.name.toLowerCase().includes(normalizedQuery);
      for (const city of province.cities) {
        if (provinceMatches || city.toLowerCase().includes(normalizedQuery)) {
          matches.push({ province: province.name, city });
        }
      }
    }
    return matches.slice(0, 60);
  }, [normalizedQuery]);

  const handleSelectCity = (province: string, city: string) => {
    setLocation(province, city);
    onOpenChange(false);
    setSearchQuery('');
    setSelectedProvinceName(null);
    toast({
      title: `شهر انتخابی شما: ${city}`,
      description: `استان ${province}`,
    });
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setSearchQuery('');
      setSelectedProvinceName(null);
    }
    onOpenChange(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent dir="rtl" className="sm:max-w-md max-h-[85vh] p-0 overflow-hidden">
        <DialogHeader className="px-4 pt-4 pb-3 border-b text-right">
          <DialogTitle className="flex items-center gap-2 text-base font-bold">
            <MapPin className="h-4 w-4 text-primary" />
            انتخاب شهر و استان
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            برای محاسبه دقیق زمان و شرایط ارسال، شهر محل تحویل سفارش را انتخاب کنید.
          </DialogDescription>
        </DialogHeader>

        <div className="px-4 pt-3 space-y-3">
          {/* Search Input */}
          <div className="relative">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="جستجوی نام شهر یا استان..."
              className="h-9 pr-9 text-xs sm:text-sm"
            />
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          </div>

          {/* Popular Cities Quick Select */}
          {!normalizedQuery && !selectedProvince && (
            <div className="space-y-2">
              <div className="text-xs font-semibold text-muted-foreground">شهرهای پرتکرار</div>
              <div className="flex flex-wrap gap-1.5">
                {POPULAR_CITIES.map((item) => {
                  const isActive =
                    item.city === currentCity && item.province === currentProvince;
                  return (
                    <button
                      key={`${item.province}-${item.city}`}
                      type="button"
                      onClick={() => handleSelectCity(item.province, item.city)}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                        isActive
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-muted/40 text-foreground hover:border-primary/50 hover:bg-primary/5',
                      )}
                    >
                      {isActive && <Check className="h-3 w-3" />}
                      {item.city}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Back button when viewing a province's cities */}
          {!normalizedQuery && selectedProvince && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 px-2 text-xs gap-1"
              onClick={() => setSelectedProvinceName(null)}
            >
              <ChevronRight className="h-4 w-4" />
              بازگشت به لیست استان‌ها ({selectedProvince.name})
            </Button>
          )}
        </div>

        <ScrollArea className="h-[300px] px-4 pb-4 mt-2">
          {normalizedQuery ? (
            searchResults.length > 0 ? (
              <div className="divide-y divide-border">
                {searchResults.map((item) => {
                  const isActive =
                    item.city === currentCity && item.province === currentProvince;
                  return (
                    <button
                      key={`${item.province}-${item.city}`}
                      type="button"
                      onClick={() => handleSelectCity(item.province, item.city)}
                      className="w-full flex items-center justify-between py-2.5 px-2 text-right text-xs sm:text-sm rounded-md hover:bg-muted transition-colors"
                    >
                      <span>
                        <span className="font-medium text-foreground">{item.city}</span>
                        <span className="text-[11px] text-muted-foreground mr-2">
                          استان {item.province}
                        </span>
                      </span>
                      {isActive && <Check className="h-4 w-4 text-primary shrink-0" />}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="py-12 text-center text-xs text-muted-foreground">
                شهری با عبارت «{searchQuery}» یافت نشد.
              </div>
            )
          ) : selectedProvince ? (
            <div className="divide-y divide-border">
              {selectedProvince.cities.map((city) => {
                const isActive =
                  city === currentCity && selectedProvince.name === currentProvince;
                return (
                  <button
                    key={city}
                    type="button"
                    onClick={() => handleSelectCity(selectedProvince.name, city)}
                    className="w-full flex items-center justify-between py-2.5 px-2 text-right text-xs sm:text-sm rounded-md hover:bg-muted transition-colors"
                  >
                    <span className={cn('font-medium', isActive && 'text-primary')}>
                      {city}
                    </span>
                    {isActive && <Check className="h-4 w-4 text-primary shrink-0" />}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="divide-y divide-border">
              {IRAN_PROVINCES.map((province) => (
                <button
                  key={province.name}
                  type="button"
                  onClick={() => setSelectedProvinceName(province.name)}
                  className="w-full flex items-center justify-between py-2.5 px-2 text-right text-xs sm:text-sm rounded-md hover:bg-muted transition-colors"
                >
                  <span className="font-medium text-foreground">
                    استان {province.name}
                    {province.name === currentProvince && (
                      <span className="mr-2 text-[10px] text-primary bg-primary/10 px-1.5 py-0.5 rounded-full">
                        {currentCity}
                      </span>
                    )}
                  </span>
                  <ChevronLeft className="h-4 w-4 text-muted-foreground shrink-0" />
                </button>
              ))}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default CitySelectorDialog;
