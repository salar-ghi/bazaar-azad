import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MapPin, Search, Navigation, Check, Loader2 } from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet default marker icon paths in React / Vite
// Using standard CDN icons for leaflet
const defaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});
L.Marker.prototype.options.icon = defaultIcon;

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

// Subcomponent to handle map clicks & center updates
function MapEventsHandler({
  position,
  setPosition
}: {
  position: [number, number];
  setPosition: (pos: [number, number]) => void;
}) {
  const map = useMap();

  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng]);
    },
  });

  useEffect(() => {
    map.flyTo(position, map.getZoom(), { duration: 1.2 });
  }, [position, map]);

  return null;
}

// Draggable Marker
function DraggableMarker({
  position,
  setPosition,
}: {
  position: [number, number];
  setPosition: (pos: [number, number]) => void;
}) {
  const markerRef = useRef<L.Marker>(null);

  const eventHandlers = useMemo(
    () => ({
      dragend() {
        const marker = markerRef.current;
        if (marker != null) {
          const latLng = marker.getLatLng();
          setPosition([latLng.lat, latLng.lng]);
        }
      },
    }),
    [setPosition]
  );

  return (
    <Marker
      draggable={true}
      eventHandlers={eventHandlers}
      position={position}
      ref={markerRef}
    />
  );
}

export const OpenStreetMapPicker: React.FC<OpenStreetMapPickerProps> = ({
  onAddressSelect,
  initialLat = 35.6892, // Default: Tehran
  initialLng = 51.3890,
  triggerButtonText = 'تعیین دقیق آدرس با نقشه Map',
  triggerClassName = 'w-full'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState<[number, number]>([initialLat, initialLng]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [resolvedAddress, setResolvedAddress] = useState<PinnedAddressData>({
    lat: initialLat,
    lng: initialLng,
    addressText: '',
    city: '',
    province: '',
    postalCode: ''
  });
  const [isResolving, setIsResolving] = useState(false);

  // Reverse Geocoding with OpenStreetMap Nominatim
  const reverseGeocode = async (lat: number, lng: number) => {
    setIsResolving(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=fa,en`
      );
      if (response.ok) {
        const data = await response.json();
        const addr = data.address || {};

        // Clean and smart extraction of province and city
        let province = (addr.state || addr.province || '').replace(/^استان\s+/i, '').trim();
        let city = (addr.city || addr.town || addr.county || addr.district || addr.suburb || '').replace(/^شهرستان\s+|^شهر\s+/i, '').trim();

        if (!province && city) province = city;
        if (!city && province) city = province;

        const roadParts = [
          addr.suburb || addr.neighbourhood || addr.quarter || '',
          addr.road || addr.street || addr.avenue || '',
          addr.house_number ? `پلاک ${addr.house_number}` : ''
        ].filter(Boolean);

        const roadText = roadParts.join('، ');
        const displayParts = [
          province && `استان ${province}`,
          city && city !== province && `شهر ${city}`,
          roadText
        ].filter(Boolean);

        const fullText = displayParts.length > 0 ? displayParts.join('، ') : (data.display_name || '');
        const postcode = (addr.postcode || '').replace(/\D/g, '').slice(0, 10);

        setResolvedAddress({
          lat,
          lng,
          addressText: fullText,
          province,
          city,
          postalCode: postcode
        });
      }
    } catch (err) {
      console.warn('Reverse geocoding error:', err);
    } finally {
      setIsResolving(false);
    }
  };

  // Re-fetch address details when position changes
  useEffect(() => {
    if (isOpen) {
      reverseGeocode(position[0], position[1]);
    }
  }, [position, isOpen]);

  // Search forward address
  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          searchQuery
        )}&countrycodes=ir&accept-language=fa,en&limit=1`
      );
      if (response.ok) {
        const results = await response.json();
        if (results && results.length > 0) {
          const lat = parseFloat(results[0].lat);
          const lon = parseFloat(results[0].lon);
          setPosition([lat, lon]);
        }
      }
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setIsSearching(false);
    }
  };

  // Geolocation
  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      alert('مرورگر شما از قابلیت موقعیت‌یابی پشتیبانی نمی‌کند.');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition([pos.coords.latitude, pos.coords.longitude]);
        setIsLocating(false);
      },
      (err) => {
        console.warn('Geolocation error:', err);
        setIsLocating(false);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  const handleConfirm = () => {
    onAddressSelect(resolvedAddress);
    setIsOpen(false);
  };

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

      <DialogContent className="max-w-3xl w-[95vw] p-4 sm:p-6 rounded-2xl bg-white max-h-[92vh] flex flex-col gap-4 overflow-hidden" dir="rtl">
        <DialogHeader className="pb-2 border-b">
          <DialogTitle className="text-lg font-bold flex items-center gap-2 text-gray-800">
            <MapPin className="w-5 h-5 text-primary" />
            انتخاب دقیق آدرس از روی نقشه
          </DialogTitle>
          <p className="text-xs text-muted-foreground mt-1">
            نشانگر را روی موقعیت مکانی تحویل سفارش حرکت دهید یا روی نقشه کلیک کنید.
          </p>
        </DialogHeader>

        {/* Search & Actions Bar */}
        <div className="flex flex-col sm:flex-row gap-2">
          <form onSubmit={handleSearch} className="flex-1 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-2.5 w-4 h-4 text-gray-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجوی شهر، خیابان، محله یا میدان..."
                className="pr-9 pl-3 text-sm h-10 w-full"
              />
            </div>
            <Button
              type="submit"
              disabled={isSearching}
              className="bg-primary hover:bg-primary/90 text-white px-4 h-10 text-sm shrink-0"
            >
              {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : 'جستجو'}
            </Button>
          </form>

          <Button
            type="button"
            variant="outline"
            onClick={handleLocateMe}
            disabled={isLocating}
            className="flex items-center gap-1.5 h-10 text-xs shrink-0 text-primary border-primary/30 hover:bg-primary/5"
          >
            {isLocating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Navigation className="w-3.5 h-3.5" />}
            <span>موقعیت من</span>
          </Button>
        </div>

        {/* Map Container */}
        <div className="relative w-full h-[320px] sm:h-[400px] rounded-xl overflow-hidden border border-gray-200 shadow-inner z-0">
          <MapContainer
            center={position}
            zoom={14}
            scrollWheelZoom={true}
            className="w-full h-full"
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <DraggableMarker position={position} setPosition={setPosition} />
            <MapEventsHandler position={position} setPosition={setPosition} />
          </MapContainer>

          <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-md text-xs text-gray-600 shadow-sm border border-gray-200 z-[1000] pointer-events-none">
            برای جابجایی، روی نقشه کلیک کنید یا نشانگر را بکشید
          </div>
        </div>

        {/* Resolved Address Preview Box */}
        <div className="bg-gray-50 border border-gray-200 p-3 rounded-xl flex flex-col gap-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-gray-700">
            <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
            <span>آدرس تشخیص داده شده:</span>
            {isResolving && <Loader2 className="w-3 h-3 animate-spin text-primary" />}
            {resolvedAddress.city && (
              <span className="bg-primary/10 text-primary text-[11px] px-2 py-0.5 rounded-full mr-auto">
                {resolvedAddress.city}
              </span>
            )}
            {resolvedAddress.province && resolvedAddress.province !== resolvedAddress.city && (
              <span className="bg-gray-200 text-gray-700 text-[11px] px-2 py-0.5 rounded-full">
                {resolvedAddress.province}
              </span>
            )}
          </div>
          <p className="text-xs text-gray-600 leading-relaxed font-medium">
            {resolvedAddress.addressText || (isResolving ? 'در حال دریافت اطلاعات آدرس...' : 'آدرسی مشخص نشده است. لطفاً روی نقشه کلیک کنید.')}
          </p>
          <p className="text-[11px] text-muted-foreground">
            این آدرس در کادر متنی قرار خواهد گرفت و می‌توانید آزادانه آن را ویرایش کنید.
          </p>
        </div>

        {/* Footer actions */}
        <div className="flex justify-end gap-2 pt-1 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsOpen(false)}
            className="px-4 py-2 text-sm text-gray-600"
          >
            انصراف
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
            className="bg-primary hover:bg-primary/90 text-white px-5 py-2 text-sm font-semibold flex items-center gap-2 shadow-md shadow-primary/20"
          >
            <Check className="w-4 h-4" />
            تأیید موقعیت و درج آدرس
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
