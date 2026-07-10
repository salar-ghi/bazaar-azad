import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getTokenExpiry, isTokenValid, clearAuthTokens } from "@/lib/auth";
import { useUserStore } from "@/store/userStore";
import { useToast } from "@/hooks/use-toast";

/**
 * Watches the auth token expiry. When it lapses (5h), clears storage,
 * logs the user out and redirects to /auth/login.
 */
export function useAuthGuard() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const logout = useUserStore((s) => s.logout);
  const isAuthenticated = useUserStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated) return;

    const handleExpiry = () => {
      clearAuthTokens();
      logout();
      toast({
        title: "نشست شما به پایان رسید",
        description: "لطفاً دوباره وارد شوید.",
        variant: "destructive",
      });
      navigate("/auth/login");
    };

    if (!isTokenValid()) {
      handleExpiry();
      return;
    }

    const expiresAt = getTokenExpiry();
    const timeout = Math.max(0, expiresAt - Date.now());
    const timer = window.setTimeout(handleExpiry, timeout);
    return () => window.clearTimeout(timer);
  }, [isAuthenticated, logout, navigate, toast]);
}
