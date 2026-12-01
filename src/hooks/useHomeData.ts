import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchHomeData, HomeApiResponse } from "@/lib/api";
import type { BannerDevice } from "@/lib/home-banners";

const MOBILE_BREAKPOINT_QUERY = "(max-width: 767px)";

function getInitialBannerDevice(): BannerDevice {
  if (typeof window === "undefined") return "desktop";
  if (typeof window.matchMedia === "function") {
    return window.matchMedia(MOBILE_BREAKPOINT_QUERY).matches ? "mobile" : "desktop";
  }
  return window.innerWidth < 768 ? "mobile" : "desktop";
}

/**
 * Tracks the 768px responsive breakpoint so mobile never initially requests
 * desktop-only banners, and desktop/mobile home caches stay separate.
 */
export function useBannerDevice(): BannerDevice {
  const [device, setDevice] = useState<BannerDevice>(getInitialBannerDevice);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia(MOBILE_BREAKPOINT_QUERY);
    const update = () => setDevice(mq.matches ? "mobile" : "desktop");
    update();

    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", update);
      return () => mq.removeEventListener("change", update);
    }
    mq.addListener(update);
    return () => mq.removeListener(update);
  }, []);

  return device;
}

/**
 * Fetches home page data (device-aware banners, categories, promos, product carousels)
 * from the backend, cached separately per 768px breakpoint device.
 */
export function useHomeData(explicitDevice?: BannerDevice) {
  const detectedDevice = useBannerDevice();
  const device = explicitDevice ?? detectedDevice;

  return useQuery<HomeApiResponse>({
    queryKey: ["home-data", device],
    queryFn: ({ signal }) => fetchHomeData(device, signal),
    staleTime: 30 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: true,
    placeholderData: keepPreviousData,
    retry: 1,
  });
}
