import { useEffect, useState } from 'react';
import type { BannerDevice } from '@/lib/home-banners';

export function useBannerDevice(): BannerDevice {
  const [device, setDevice] = useState<BannerDevice>(() =>
    window.matchMedia('(max-width: 767px)').matches ? 'mobile' : 'desktop',
  );
  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)');
    const update = () => setDevice(media.matches ? 'mobile' : 'desktop');
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return device;
}