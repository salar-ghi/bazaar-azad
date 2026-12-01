import { useEffect, useRef } from "react";

interface ObserverEntry {
  dwellMs: number;
  timer: ReturnType<typeof setTimeout> | null;
  fired: boolean;
  onImpression: () => void;
}

/**
 * Single shared IntersectionObserver for the entire storefront.
 * Tracking 100+ ProductCards or Banners allocates ONE observer instead of 100+,
 * keeping scroll FPS smooth and memory overhead near zero.
 */
let sharedObserver: IntersectionObserver | null = null;
const entryMap = new WeakMap<Element, ObserverEntry>();

function getSharedObserver(): IntersectionObserver | null {
  if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") {
    return null;
  }
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const ioEntry of entries) {
          const record = entryMap.get(ioEntry.target);
          if (!record || record.fired) continue;

          if (ioEntry.isIntersecting && ioEntry.intersectionRatio >= 0.5) {
            if (!record.timer) {
              record.timer = setTimeout(() => {
                record.timer = null;
                if (record.fired) return;
                record.fired = true;
                sharedObserver?.unobserve(ioEntry.target);
                record.onImpression();
              }, record.dwellMs);
            }
          } else if (record.timer) {
            clearTimeout(record.timer);
            record.timer = null;
          }
        }
      },
      { threshold: [0.5] },
    );
  }
  return sharedObserver;
}

/**
 * Fires `onImpression` once after the element stays >= 50% visible for `dwellMs`
 * (default 500ms), then automatically unobserves it.
 */
export function useImpression<T extends HTMLElement = HTMLElement>(
  onImpression: () => void,
  options?: { enabled?: boolean; dwellMs?: number; key?: string | number },
) {
  const ref = useRef<T | null>(null);
  const callbackRef = useRef(onImpression);
  callbackRef.current = onImpression;

  const enabled = options?.enabled ?? true;
  const dwellMs = options?.dwellMs ?? 500;
  const key = options?.key;

  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el) return;
    const observer = getSharedObserver();
    if (!observer) return;

    const record: ObserverEntry = {
      dwellMs,
      timer: null,
      fired: false,
      onImpression: () => callbackRef.current(),
    };
    entryMap.set(el, record);
    observer.observe(el);

    return () => {
      if (record.timer) clearTimeout(record.timer);
      observer.unobserve(el);
      entryMap.delete(el);
    };
  }, [enabled, dwellMs, key]);

  return ref;
}
