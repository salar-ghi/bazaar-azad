import React, { lazy, Suspense, useState } from 'react';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { MapPin, Loader2 } from 'lucide-react';

const OpenStreetMapDialog = lazy(() => import('./OpenStreetMapDialog'));

export interface PinnedAddressData {
  lat: number;
  lng: number;
  addressText: string;
  city?: string;
  province?: string;
  postalCode?: string;
}

interface OpenStreetMapPickerProps {
  onAddressSelect: (data: PinnedAddressData) => void;
  initialLat?: number;
  initialLng?: number;
  triggerButtonText?: string;
  triggerClassName?: string;
}

/**
 * Lazy-loaded OpenStreetMap address picker.
 * Keeps `leaflet`, `react-leaflet`, and `leaflet.css` completely out of the
 * initial bundle until the user clicks the trigger button.
 */
export const OpenStreetMapPicker: React.FC<OpenStreetMapPickerProps> = ({
  onAddressSelect,
  initialLat = 35.6892, // Default: Tehran
  initialLng = 51.389,
  triggerButtonText = 'تعیین دقیق آدرس با نقشه Map',
  triggerClassName = 'w-full',
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className={`flex items-center justify-center gap-2 border-primary/40 hover:bg-primary/5 text-primary py-2.5 font-medium ${triggerClassName}`}
        >
          <MapPin className="w-4 h-4 text-primary" />
          <span>{triggerButtonText}</span>
        </Button>
      </DialogTrigger>

      {isOpen && (
        <Suspense
          fallback={
            <DialogContent
              className="max-w-md w-[90vw] p-8 rounded-2xl bg-white flex flex-col items-center justify-center gap-3"
              dir="rtl"
            >
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">در حال بارگذاری نقشه...</p>
            </DialogContent>
          }
        >
          <OpenStreetMapDialog
            initialLat={initialLat}
            initialLng={initialLng}
            onAddressSelect={onAddressSelect}
            onClose={() => setIsOpen(false)}
          />
        </Suspense>
      )}
    </Dialog>
  );
};
