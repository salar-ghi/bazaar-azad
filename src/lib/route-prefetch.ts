import type { QueryClient } from "@tanstack/react-query";

export const routeLoaders = {
  index: () => import("@/pages/Index"),
  search: () => import("@/pages/SearchPage"),
  productDetails: () => import("@/pages/ProductDetails"),
  category: () => import("@/pages/CategoryPage"),
  perfume: () => import("@/pages/PerfumePage"),
  beauty: () => import("@/pages/BeautyPage"),
  coffee: () => import("@/pages/CoffeePage"),
  sports: () => import("@/pages/SportsPage"),
  electronics: () => import("@/pages/ElectronicsPage"),
  mobile: () => import("@/pages/MobilePage"),
  laptop: () => import("@/pages/LaptopPage"),
  basket: () => import("@/pages/BasketPage"),
  checkout: () => import("@/pages/CheckoutPage"),
  orderComplete: () => import("@/pages/OrderCompletePage"),
  compare: () => import("@/pages/ProductsComparePage"),
  wishlist: () => import("@/pages/WishlistPage"),
  login: () => import("@/pages/auth/LoginPage"),
  register: () => import("@/pages/auth/RegisterPage"),
  profile: () => import("@/pages/user/ProfilePage"),
  orders: () => import("@/pages/user/OrdersPage"),
  orderDetails: () => import("@/pages/user/OrderDetailsPage"),
  favorites: () => import("@/pages/user/FavoritesPage"),
  about: () => import("@/pages/info/AboutPage"),
  terms: () => import("@/pages/info/TermsPage"),
  privacy: () => import("@/pages/info/PrivacyPage"),
  faq: () => import("@/pages/info/FaqPage"),
  contact: () => import("@/pages/info/ContactPage"),
  notFound: () => import("@/pages/NotFound"),
} as const;

type RouteKey = keyof typeof routeLoaders;

const prefetchedRoutes = new Set<RouteKey>();

function resolveRouteKey(path: string): RouteKey | null {
  const clean = path.split("?")[0].split("#")[0];
  if (clean === "/") return "index";
  if (clean === "/search") return "search";
  if (clean === "/offers") return "category";
  if (clean.startsWith("/product/")) return "productDetails";
  if (clean === "/category/perfume") return "perfume";
  if (clean === "/category/beauty") return "beauty";
  if (clean === "/category/coffee") return "coffee";
  if (clean === "/category/sports") return "sports";
  if (clean === "/category/electronics") return "electronics";
  if (clean === "/category/mobile") return "mobile";
  if (clean === "/category/laptop") return "laptop";
  if (clean.startsWith("/category/")) return "category";
  if (clean === "/basket") return "basket";
  if (clean === "/checkout") return "checkout";
  if (clean === "/order-complete") return "orderComplete";
  if (clean === "/compare") return "compare";
  if (clean === "/wishlist") return "wishlist";
  if (clean === "/auth/login") return "login";
  if (clean === "/auth/register") return "register";
  if (clean === "/user/profile") return "profile";
  if (clean === "/user/orders") return "orders";
  if (clean.startsWith("/user/orders/")) return "orderDetails";
  if (clean === "/user/favorites") return "favorites";
  if (clean === "/about") return "about";
  if (clean === "/terms") return "terms";
  if (clean === "/privacy") return "privacy";
  if (clean === "/faq") return "faq";
  if (clean === "/contact") return "contact";
  return null;
}

/** Preloads a route's JS chunk once (safe to call on hover/focus). */
export function prefetchRoute(path: string): void {
  const key = resolveRouteKey(path);
  if (!key || key === "index" || prefetchedRoutes.has(key)) return;
  prefetchedRoutes.add(key);
  void routeLoaders[key]().catch(() => {
    prefetchedRoutes.delete(key);
  });
}

/** Preloads both the ProductDetails chunk and the product detail API payload. */
export function prefetchProduct(
  queryClient: QueryClient,
  productId: number | string,
): void {
  prefetchRoute(`/product/${productId}`);
  const idKey = String(productId);
  void import("@/lib/services/productService").then(({ fetchFullProduct }) =>
    queryClient.prefetchQuery({
      queryKey: ["product-full", idKey],
      queryFn: ({ signal }) => fetchFullProduct(productId, signal),
      staleTime: 2 * 60 * 1000,
    }),
  );
}
