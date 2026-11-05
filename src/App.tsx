
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import ProductDetails from "./pages/ProductDetails";
import CategoryPage from "./pages/CategoryPage";
import BasketPage from "./pages/BasketPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrderCompletePage from "./pages/OrderCompletePage";
import LoginPage from "./pages/auth/LoginPage";
import RegisterPage from "./pages/auth/RegisterPage";
import ProfilePage from "./pages/user/ProfilePage";
import OrdersPage from "./pages/user/OrdersPage";
import OrderDetailsPage from "./pages/user/OrderDetailsPage";
import FavoritesPage from "./pages/user/FavoritesPage";
import ProductsComparePage from "./pages/ProductsComparePage";
// import SupermarketPage from "./pages/SupermarketPage";
// import VegetablesPage from "./pages/VegetablesPage";
import PerfumePage from "./pages/PerfumePage";
import BeautyPage from "./pages/BeautyPage";
import CoffeePage from "./pages/CoffeePage";
import SportsPage from "./pages/SportsPage";
// import BooksPage from "./pages/BooksPage";
// import ToysPage from "./pages/ToysPage";
import ElectronicsPage from "./pages/ElectronicsPage";
import MobilePage from "./pages/MobilePage";
import LaptopPage from "./pages/LaptopPage";
import WishlistFloatingButton from "./components/wishlist/WishlistFloatingButton";
import BottomNav from "./components/layout/BottomNav";
import WishlistPage from "./pages/WishlistPage";
import { useBasketStore } from "./store/basketStore";
import { useUserStore } from "./store/userStore";

const queryClient = new QueryClient();

const BasketBootstrap = () => {
  const hydrateBasket = useBasketStore((state) => state.hydrateBasket);
  const userId = useUserStore((state) => state.user?.id);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);

  useEffect(() => {
    void hydrateBasket(isAuthenticated ? userId : null);
  }, [hydrateBasket, isAuthenticated, userId]);

  return null;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <BasketBootstrap />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/category/:category" element={<CategoryPage />} />
          {/* <Route path="/category/vegetables" element={<VegetablesPage />} /> */}
          <Route path="/category/perfume" element={<PerfumePage />} />
          <Route path="/category/beauty" element={<BeautyPage />} />
          <Route path="/category/coffee" element={<CoffeePage />} />
          <Route path="/category/sports" element={<SportsPage />} />
          {/* <Route path="/category/books" element={<BooksPage />} /> */}
          {/* <Route path="/category/toys" element={<ToysPage />} /> */}
          <Route path="/category/electronics" element={<ElectronicsPage />} />
          <Route path="/category/mobile" element={<MobilePage />} />
          <Route path="/category/laptop" element={<LaptopPage />} />
          <Route path="/basket" element={<BasketPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/order-complete" element={<OrderCompletePage />} />
          <Route path="/compare" element={<ProductsComparePage />} />
          {/* <Route path="/supermarket" element={<SupermarketPage />} /> */}
          <Route path="/wishlist" element={<WishlistPage />} />
          
          {/* Authentication Routes */}
          <Route path="/auth/login" element={<LoginPage />} />
          <Route path="/auth/register" element={<RegisterPage />} />
          
          {/* User Profile Routes */}
          <Route path="/user/profile" element={<ProfilePage />} />
          <Route path="/user/orders" element={<OrdersPage />} />
          <Route path="/user/orders/:orderId" element={<OrderDetailsPage />} />
          <Route path="/user/favorites" element={<FavoritesPage />} />
          
          <Route path="*" element={<NotFound />} />
        </Routes>
        <WishlistFloatingButton />
        <BottomNav />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
