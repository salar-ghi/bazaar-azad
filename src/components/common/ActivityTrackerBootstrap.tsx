import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useUserStore } from "@/store/userStore";
import {
  identifyUser,
  observeLandingVitals,
  registerActivityUserResolver,
  startActivityTracker,
  stopActivityTracker,
  trackActivity,
  trackPageView,
} from "@/lib/activity";

function classifyRoute(pathname: string): { routeGroup: string; categorySlug?: string } {
  if (pathname === "/") return { routeGroup: "home" };
  if (pathname.startsWith("/product/")) return { routeGroup: "product" };
  if (pathname.startsWith("/category/")) {
    return {
      routeGroup: "category",
      categorySlug: decodeURIComponent(pathname.slice("/category/".length).split("/")[0] || ""),
    };
  }
  if (pathname === "/basket") return { routeGroup: "basket" };
  if (pathname === "/checkout") return { routeGroup: "checkout" };
  if (pathname === "/order-complete") return { routeGroup: "order_complete" };
  if (pathname === "/compare") return { routeGroup: "compare" };
  if (pathname === "/wishlist" || pathname === "/user/favorites") return { routeGroup: "wishlist" };
  if (pathname.startsWith("/auth/")) return { routeGroup: "auth" };
  if (pathname.startsWith("/user/")) return { routeGroup: "account" };
  return { routeGroup: "other" };
}

/**
 * Mounted once inside <BrowserRouter> in App.tsx.
 * Handles lifecycle listeners, route page_view/dwell tracking, and anonymous→user stitching
 * without introducing any component re-renders.
 */
const ActivityTrackerBootstrap = () => {
  const location = useLocation();
  const isAuthenticated = useUserStore((s) => s.isAuthenticated);
  const userId = useUserStore((s) => s.user?.id);

  useEffect(() => {
    registerActivityUserResolver(() => {
      const state = useUserStore.getState();
      return state.isAuthenticated && state.user?.id != null
        ? String(state.user.id)
        : null;
    });
    startActivityTracker();
    const stopVitals = observeLandingVitals((report) => {
      trackActivity({
        eventType: "web_vitals",
        entityType: "performance",
        value: report.lcpMs ?? report.domInteractiveMs ?? report.ttfbMs,
        priority: "low",
        dedupeKey: "web_vitals:landing",
        dedupeScope: "session",
        metadata: {
          ttfbMs: report.ttfbMs,
          domInteractiveMs: report.domInteractiveMs,
          loadMs: report.loadMs,
          lcpMs: report.lcpMs,
          cls: report.cls,
          effectiveType: report.effectiveType,
        },
      });
    });
    return () => {
      stopVitals();
      stopActivityTracker();
    };
  }, []);

  useEffect(() => {
    const info = classifyRoute(location.pathname);
    trackPageView(location.pathname, {
      routeGroup: info.routeGroup,
      ...(info.categorySlug ? { categorySlug: info.categorySlug } : {}),
    });
  }, [location.pathname]);

  useEffect(() => {
    if (isAuthenticated && userId != null) {
      identifyUser(userId);
    }
  }, [isAuthenticated, userId]);

  return null;
};

export default ActivityTrackerBootstrap;
