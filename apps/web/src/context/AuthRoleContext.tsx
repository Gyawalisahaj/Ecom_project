"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { getCurrentUser, becomeSeller as apiBecomeSeller } from "@/lib/api";

export interface UserProfile {
  id: number;
  email: string;
  first_name: string;
  last_name?: string;
  phone_number?: string;
  is_seller: boolean;
}

export type ActiveMode = "buyer" | "seller";

interface AuthRoleContextType {
  user: UserProfile | null;
  isLoggedIn: boolean;
  activeMode: ActiveMode;
  loading: boolean;
  switchMode: (mode: ActiveMode, navigate?: boolean) => void;
  becomeSellerAgreement: () => Promise<void>;
  refreshUser: () => Promise<void>;
  logout: () => void;
}

const AuthRoleContext = createContext<AuthRoleContextType>({
  user: null,
  isLoggedIn: false,
  activeMode: "buyer",
  loading: true,
  switchMode: () => {},
  becomeSellerAgreement: async () => {},
  refreshUser: async () => {},
  logout: () => {},
});

export function AuthRoleProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [activeMode, setActiveModeState] = useState<ActiveMode>("buyer");
  const [loading, setLoading] = useState<boolean>(true);

  const refreshUser = useCallback(async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const data = await getCurrentUser();
      setUser(data);
      // Restore user preference for activeMode if registered as seller
      const savedMode = localStorage.getItem("buyit_active_mode") as ActiveMode | null;
      if (data.is_seller && (savedMode === "seller" || savedMode === "buyer")) {
        setActiveModeState(savedMode);
      } else {
        setActiveModeState("buyer");
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const switchMode = (mode: ActiveMode, navigate = true) => {
    if (mode === "seller" && !user?.is_seller) {
      throw new Error("Must register as seller first with the 5% platform agreement.");
    }
    setActiveModeState(mode);
    localStorage.setItem("buyit_active_mode", mode);

    if (navigate && typeof window !== "undefined") {
      if (mode === "seller") {
        window.location.href = "/seller/dashboard";
      } else {
        window.location.href = "/";
      }
    }
  };

  const becomeSellerAgreement = async () => {
    await apiBecomeSeller(true);
    await refreshUser();
    setActiveModeState("seller");
    localStorage.setItem("buyit_active_mode", "seller");
    if (typeof window !== "undefined") {
      window.location.href = "/seller/dashboard";
    }
  };

  const logout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("buyit_active_mode");
    setUser(null);
    setActiveModeState("buyer");
    window.location.href = "/";
  };

  return (
    <AuthRoleContext.Provider
      value={{
        user,
        isLoggedIn: !!user,
        activeMode,
        loading,
        switchMode,
        becomeSellerAgreement,
        refreshUser,
        logout,
      }}
    >
      {children}
    </AuthRoleContext.Provider>
  );
}

export function useAuthRole() {
  return useContext(AuthRoleContext);
}
