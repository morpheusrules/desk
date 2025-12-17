"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { useRouter, usePathname } from "next/navigation";
import { useToast } from "../components/ToastContext";
import { api, setAuthToken } from "../lib/api";
import { jwtDecode } from "jwt-decode";

interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: "admin" | "agent";
}

interface DecodedToken {
  sub: string;
  email: string;
  role: string;
  organizationId: string;
  exp: number;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const STORAGE_KEY = "morpheus_auth_token";
const REFRESH_STORAGE_KEY = "morpheus_refresh_token";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();

  const fetchUserProfile = async (userId: string) => {
    try {
      // Fetch user details to get name, etc.
      // Note: We cast the response because we know the structure from api.ts
      const userData = (await api.users.get(userId)) as any;

      const userProfile: User = {
        id: userData._id || userId,
        name: `${userData.firstName} ${userData.lastName}`.trim(),
        email: userData.email,
        avatar: "", // Placeholder or from API if available
        role: userData.role as "admin" | "agent",
      };

      setUser(userProfile);
      return userProfile;
    } catch (error) {
      console.error("Failed to fetch user profile", error);
      return null;
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem(STORAGE_KEY);
      const refreshToken = localStorage.getItem(REFRESH_STORAGE_KEY);

      // Always set refresh token if available so interceptor can use it
      if (refreshToken) {
        // Dynamic import to avoid circular dependency issues if any, though regular import is fine here
        const { setRefreshToken } = await import("../lib/api");
        setRefreshToken(refreshToken);
      }

      if (token) {
        try {
          const decoded = jwtDecode<DecodedToken>(token);

          // Check if token is expired
          if (decoded.exp * 1000 < Date.now()) {
            // Token expired.
            // If we have refresh token, we rely on the interceptor to refresh it on next API call.
            // However, we need to set the expired token to allow the first call (load profile) to fire and trigger the interceptor.
            // OR we can explicitly refresh here.
            // Explicit refresh is safer for init.

            if (refreshToken) {
              try {
                const { api, setAuthToken, setRefreshToken } = await import(
                  "../lib/api"
                );
                // We use axios directly or a special method to avoid using the interceptor on the refresh call itself?
                // No, api.auth.refresh is fine.
                // But api.auth.refresh uses 'client', which has interceptor. The interceptor skips if url is refresh.
                // Wait, interceptor checks 401. Refresh endpoint returning 401 means refresh token invalid.

                // Let's rely on api call to fail and trigger refresh?
                // But we want to set 'user' state.
                // If we set expired token, `fetchUserProfile` will trigger 401 -> Refresh -> Retry.
                // That seems elegant.
                setAuthToken(token);
              } catch (e) {
                throw new Error("Token expired and refresh failed initiation");
              }
            } else {
              throw new Error("Token expired");
            }
          } else {
            setAuthToken(token);
          }

          // Re-decode in case we refreshed? No, we haven't refreshed yet if we just set expired token.
          // But `decoded` is from the (potentially) expired token.
          // That's fine, the `sub` (userId) shouldn't change between refresh.

          // Optimistically set user from token if we don't have profile yet
          if (!user) {
            // Try to fetch full profile
            // This call will trigger interceptor if token is expired
            await fetchUserProfile(decoded.sub);
          }
        } catch (e) {
          console.error("Invalid or expired token", e);
          logout();
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);

    try {
      const response = await api.auth.login({ email, password });
      const { access_token, refresh_token } = response;

      localStorage.setItem(STORAGE_KEY, access_token);
      if (refresh_token) {
        localStorage.setItem(REFRESH_STORAGE_KEY, refresh_token);
        const { setRefreshToken } = await import("../lib/api");
        setRefreshToken(refresh_token);
      }

      setAuthToken(access_token);

      const decoded = jwtDecode<DecodedToken>(access_token);

      // Fetch full profile
      const userProfile = await fetchUserProfile(decoded.sub);

      if (userProfile) {
        toast.success("Welcome back", `Signed in as ${userProfile.name}`);
      } else {
        toast.success("Welcome back", "You have successfully logged in.");
      }

      router.push("/");
    } catch (error: any) {
      console.error("Login error", error);
      const message =
        error.response?.data?.message ||
        "Invalid credentials. Please try again.";
      toast.error("Login Failed", message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(REFRESH_STORAGE_KEY);
    setAuthToken(null);
    const { setRefreshToken } = await import("../lib/api");
    setRefreshToken(null);

    toast.info("Logged out", "You have been logged out securely.");
    router.push("/login");
  };

  // Protect routes
  useEffect(() => {
    if (!isLoading) {
      const publicRoutes = ["/login"];
      const isPublicRoute = publicRoutes.includes(pathname);

      if (!user && !isPublicRoute) {
        // Only redirect if we clearly aren't authenticated
        // Check local storage one last time to avoid race conditions
        if (!localStorage.getItem(STORAGE_KEY)) {
          router.push("/login");
        }
      } else if (user && isPublicRoute) {
        router.push("/");
      }
    }
  }, [user, isLoading, pathname, router]);

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: !!user, isLoading, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
