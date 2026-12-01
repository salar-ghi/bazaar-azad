/**
 * Zero-dependency Real User Monitoring (RUM) for landing page speed.
 * Uses native browser PerformanceObserver / Navigation Timing, fires ONCE per
 * page load, and disconnects immediately so runtime overhead is effectively 0.
 */

export interface LandingVitalsReport {
  ttfbMs?: number;
  domInteractiveMs?: number;
  loadMs?: number;
  lcpMs?: number;
  cls?: number;
  effectiveType?: string;
}

export function observeLandingVitals(
  onReport: (report: LandingVitalsReport) => void,
): () => void {
  if (typeof window === "undefined" || typeof performance === "undefined") {
    return () => {};
  }

  let lcpMs: number | undefined;
  let clsValue = 0;
  let reported = false;
  const observers: PerformanceObserver[] = [];

  try {
    if (typeof PerformanceObserver !== "undefined") {
      const supported = PerformanceObserver.supportedEntryTypes ?? [];

      if (supported.includes("largest-contentful-paint")) {
        const lcpObs = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const last = entries[entries.length - 1];
          if (last) lcpMs = Math.round(last.startTime);
        });
        lcpObs.observe({ type: "largest-contentful-paint", buffered: true });
        observers.push(lcpObs);
      }

      if (supported.includes("layout-shift")) {
        const clsObs = new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as Array<
            PerformanceEntry & { value?: number; hadRecentInput?: boolean }
          >) {
            if (!entry.hadRecentInput && typeof entry.value === "number") {
              clsValue += entry.value;
            }
          }
        });
        clsObs.observe({ type: "layout-shift", buffered: true });
        observers.push(clsObs);
      }
    }
  } catch {
    // Browser does not support one of the entry types
  }

  const cleanupObservers = () => {
    for (const obs of observers) {
      try {
        obs.disconnect();
      } catch {
        // ignored
      }
    }
    observers.length = 0;
  };

  const emitOnce = () => {
    if (reported) return;
    reported = true;
    cleanupObservers();

    const report: LandingVitalsReport = {};
    try {
      const nav = performance.getEntriesByType("navigation")[0] as
        | PerformanceNavigationTiming
        | undefined;
      if (nav) {
        if (nav.responseStart > 0) report.ttfbMs = Math.round(nav.responseStart);
        if (nav.domInteractive > 0) report.domInteractiveMs = Math.round(nav.domInteractive);
        if (nav.loadEventEnd > 0) report.loadMs = Math.round(nav.loadEventEnd);
      }
    } catch {
      // ignored
    }

    if (lcpMs !== undefined && lcpMs > 0) report.lcpMs = lcpMs;
    if (clsValue > 0) report.cls = Math.round(clsValue * 1000) / 1000;

    const conn = (navigator as { connection?: { effectiveType?: string } }).connection;
    if (conn?.effectiveType) report.effectiveType = conn.effectiveType;

    if (report.ttfbMs !== undefined || report.lcpMs !== undefined || report.domInteractiveMs !== undefined) {
      onReport(report);
    }
  };

  const onVisibility = () => {
    if (document.visibilityState === "hidden") emitOnce();
  };

  // Report either when user leaves/hides tab (captures final LCP/CLS) or after 12s settle
  document.addEventListener("visibilitychange", onVisibility, { passive: true });
  const settleTimer = setTimeout(emitOnce, 12_000);

  return () => {
    clearTimeout(settleTimer);
    document.removeEventListener("visibilitychange", onVisibility);
    cleanupObservers();
  };
}
