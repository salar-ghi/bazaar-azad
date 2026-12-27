import { useEffect, useMemo, useState } from "react";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchHomeData, HomeApiResponse } from "@/lib/api";
import { buildCategoryTree } from "@/hooks/useCategoryTree";
import type { BannerDevice } from "@/lib/home-banners";

const MOBILE_BREAKPOINT_QUERY = "(max-width: 767px)";
const HOME_SNAPSHOT_MAX_AGE_MS = 15 * 60 * 1000;

interface HomeSnapshot {
  data: HomeApiResponse;
  updatedAt: number;
}

function getSnapshotKey(device: BannerDevice): string {
  return `bazarazad_home_snapshot_v2_${device}`;
}

function readHomeSnapshot(device: BannerDevice): HomeSnapshot | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = window.localStorage.getItem(getSnapshotKey(device));
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as HomeSnapshot;
    if (
      !parsed ||
      typeof parsed !== "object" ||
      !parsed.data ||
      typeof parsed.updatedAt !== "number"
    ) {
      return undefined;
    }
    if (Date.now() - parsed.updatedAt > HOME_SNAPSHOT_MAX_AGE_MS) {
      window.localStorage.removeItem(getSnapshotKey(device));
      return undefined;
    }
    return parsed;
  } catch {
    return undefined;
  }
}

function writeHomeSnapshot(device: BannerDevice, data: HomeApiResponse): void {
  if (typeof window === "undefined") return;
  try {
    const payload: HomeSnapshot = { data, updatedAt: Date.now() };
    window.localStorage.setItem(getSnapshotKey(device), JSON.stringify(payload));
  } catch {
    // Ignore quota or private-browsing storage errors.
  }
}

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
 * from the backend, consuming the early HTML prefetch and hydrating stale-first from localStorage.
 */
export function useHomeData(explicitDevice?: BannerDevice) {
  const detectedDevice = useBannerDevice();
  const device = explicitDevice ?? detectedDevice;
  const queryClient = useQueryClient();

  const snapshot = useMemo(() => readHomeSnapshot(device), [device]);

  useEffect(() => {
    const rawTree = snapshot?.data?.categoryTree;
    if (Array.isArray(rawTree) && rawTree.length > 0 && !queryClient.getQueryData(["category-tree"])) {
      const built = buildCategoryTree(rawTree);
      if (built.length > 0) {
        queryClient.setQueryData(["category-tree"], built);
      }
    }
  }, [snapshot, queryClient]);

  return useQuery<HomeApiResponse>({
    queryKey: ["home-data", device],
    queryFn: async ({ signal }) => {
      const fresh = await fetchHomeData(device, signal);
      writeHomeSnapshot(device, fresh);
      if (Array.isArray(fresh.categoryTree) && fresh.categoryTree.length > 0) {
        const built = buildCategoryTree(fresh.categoryTree);
        if (built.length > 0) {
          queryClient.setQueryData(["category-tree"], built);
        }
      }
      return fresh;
    },
    initialData: snapshot?.data,
    initialDataUpdatedAt: snapshot?.updatedAt,
    staleTime: 2 * 60 * 1000,
    gcTime: 15 * 60 * 1000,
    refetchOnWindowFocus: false,
    placeholderData: keepPreviousData,
    retry: 1,
  });
}
