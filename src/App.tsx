import { lazy, Suspense, useEffect, useState } from "react";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import RouteFallback from "./components/common/RouteFallback";
import ActivityTrackerBootstrap from "./components/common/ActivityTrackerBootstrap";
import { routeLoaders } from "./lib/route-prefetch";
import { useBannerDevice } from "./hooks/useHomeData";
import { peekGuestBasketId } from "./lib/services/basketService";
import { isTokenValid } from "./lib/auth";
import { useBasketStore } from "./store/basketStore";
import { useUserStore } from "./store/userStore";
import { useWishlistStore } from "./store/wishlistStore";
import Index from "./pages/Index";

// Route-level code splitting: home `/` is eager to avoid a 4-hop waterfall; other routes load on demand.
const NotFound = lazy(routeLoaders.notFound);
const SearchPage = lazy(routeLoaders.search);
const ProductDetails = lazy(routeLoaders.productDetails);
const CategoryPage = lazy(routeLoaders.category);
const BasketPage = lazy(routeLoaders.basket);
const CheckoutPage = lazy(routeLoaders.checkout);
const OrderCompletePage = lazy(routeLoaders.orderComplete);
const LoginPage = lazy(routeLoaders.login);
const RegisterPage = lazy(routeLoaders.register);
const ProfilePage = lazy(routeLoaders.profile);
const OrdersPage = lazy(routeLoaders.orders);
const OrderDetailsPage = lazy(routeLoaders.orderDetails);
const FavoritesPage = lazy(routeLoaders.favorites);
const ProductsComparePage = lazy(routeLoaders.compare);
const PerfumePage = lazy(routeLoaders.perfume);
const BeautyPage = lazy(routeLoaders.beauty);
const CoffeePage = lazy(routeLoaders.coffee);
const SportsPage = lazy(routeLoaders.sports);
const ElectronicsPage = lazy(routeLoaders.electronics);
const MobilePage = lazy(routeLoaders.mobile);
const LaptopPage = lazy(routeLoaders.laptop);
const WishlistPage = lazy(routeLoaders.wishlist);
const AboutPage = lazy(routeLoaders.about);
const TermsPage = lazy(routeLoaders.terms);
const PrivacyPage = lazy(routeLoaders.privacy);
const FaqPage = lazy(routeLoaders.faq);
const ContactPage = lazy(routeLoaders.contact);

const WishlistFloatingButton = lazy(
  () => import("./components/wishlist/WishlistFloatingButton"),
);
const BottomNav = lazy(() => import("./components/layout/BottomNav"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      retry: 1,
    },
  },
});

const BasketBootstrap = () => {
  const hydrateBasket = useBasketStore((state) => state.hydrateBasket);
  const isMerging = useBasketStore((state) => state.isMerging);
  const hydrateProfile = useUserStore((state) => state.hydrateProfile);
  const userId = useUserStore((state) => state.user?.id);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const isHydratingProfile = useUserStore((state) => state.isHydratingProfile);
  const profileHydratedForUserId = useUserStore(
    (state) => state.profileHydratedForUserId,
  );
  const [authReady, setAuthReady] = useState(() =>
    useUserStore.persist.hasHydrated(),
  );
  const [basketReady, setBasketReady] = useState(() =>
    useBasketStore.persist.hasHydrated(),
  );

  useEffect(() => {
    if (authReady) return;
    const unsub = useUserStore.persist.onFinishHydration(() => {
      setAuthReady(true);
    });
    if (useUserStore.persist.hasHydrated()) {
      setAuthReady(true);
    }
    return unsub;
  }, [authReady]);

  useEffect(() => {
    if (basketReady) return;
    const unsub = useBasketStore.persist.onFinishHydration(() => {
      setBasketReady(true);
    });
    if (useBasketStore.persist.hasHydrated()) {
      setBasketReady(true);
    }
    return unsub;
  }, [basketReady]);

  useEffect(() => {
    if (!authReady || !basketReady || isMerging) return;

    const normalizedUserId =
      userId !== undefined &&
      userId !== null &&
      String(userId).trim() !== "" &&
      String(userId) !== "0"
        ? String(userId)
        : null;

    if (isAuthenticated && normalizedUserId) {
      if (!isTokenValid()) {
        useUserStore.getState().logout();
        return;
      }
      if (isHydratingProfile) return;
      if (profileHydratedForUserId !== normalizedUserId) {
        void hydrateProfile();
        return;
      }
      void hydrateBasket(normalizedUserId);
      return;
    }

    // Skip guest basket fetch for first-time anonymous visitors without any persisted cart/guest ID.
    const hasGuestBasket =
      Boolean(peekGuestBasketId()) || useBasketStore.getState().items.length > 0;
    if (hasGuestBasket) {
      void hydrateBasket(null);
    }
  }, [
    authReady,
    basketReady,
    isMerging,
    isAuthenticated,
    userId,
    isHydratingProfile,
    profileHydratedForUserId,
    hydrateProfile,
    hydrateBasket,
  ]);

  return null;
};

/** Only load the floating wishlist widget (and its share modal) once the user has saved items. */
const WishlistFloatingGate = () => {
  const hasWishlistItems = useWishlistStore((state) => state.items.length > 0);
  if (!hasWishlistItems) return null;
  return (
    <Suspense fallback={null}>
      <WishlistFloatingButton />
    </Suspense>
  );
};

/** Only load the mobile bottom bar (and its Sheet drawer) on mobile viewports (<768px). */
const MobileBottomNavGate = () => {
  const device = useBannerDevice();
  if (device !== "mobile") return null;
  return (
    <Suspense fallback={null}>
      <BottomNav />
    </Suspense>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <Sonner />
    <BrowserRouter>
      <BasketBootstrap />
      <ActivityTrackerBootstrap />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/offers" element={<CategoryPage categoryOverride="offers" />} />
          <Route path="/category/:category" element={<CategoryPage />} />
          <Route path="/category/perfume" element={<PerfumePage />} />
          <Route path="/category/beauty" element={<BeautyPage />} />
          <Route path="/category/coffee" element={<CoffeePage />} />
          <Route path="/category/sports" element={<SportsPage />} />
          <Route path="/category/electronics" element={<ElectronicsPage />} />
          <Route path="/category/mobile" element={<MobilePage />} />
          <Route path="/category/laptop" element={<LaptopPage />} />
          <Route path="/basket" element={<BasketPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/order-complete" element={<OrderCompletePage />} />
          <Route path="/compare" element={<ProductsComparePage />} />
          <Route path="/wishlist" element={<WishlistPage />} />

          {/* Authentication Routes */}
          <Route path="/auth/login" element={<LoginPage />} />
          <Route path="/auth/register" element={<RegisterPage />} />

          {/* User Profile Routes */}
          <Route path="/user/profile" element={<ProfilePage />} />
          <Route path="/user/orders" element={<OrdersPage />} />
          <Route path="/user/orders/:orderId" element={<OrderDetailsPage />} />
          <Route path="/user/favorites" element={<FavoritesPage />} />

          {/* Informational Pages */}
          <Route path="/about" element={<AboutPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/contact" element={<ContactPage />} />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <WishlistFloatingGate />
      <MobileBottomNavGate />
    </BrowserRouter>
  </QueryClientProvider>
);

export default App;
