import { createContext, useContext, useEffect, useState } from "react";
import type { User } from "@shared/schema";

interface AuthContextType {
  user: User | null;
  credentials: { email: string; password: string } | null;
  login: (user: User, email: string, password: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem("user");
    if (!stored) return null;
    try {
      return JSON.parse(stored);
    } catch (error) {
      console.error("Failed to parse user data from localStorage:", error);
      localStorage.removeItem("user"); // Clear invalid data
      return null;
    }
  });

  const [credentials, setCredentials] = useState<{ email: string; password: string } | null>(() => {
    const storedCredentials = localStorage.getItem("credentials");
    if (!storedCredentials) return null;
    try {
      return JSON.parse(storedCredentials);
    } catch (error) {
      console.error("Failed to parse credentials from localStorage:", error);
      localStorage.removeItem("credentials");
      return null;
    }
  });

  const login = (userData: User, email: string, password: string) => {
    console.log("🔐 Login called with user:", userData.email);
    setUser(userData);
    setCredentials({ email, password });
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("credentials", JSON.stringify({ email, password }));
    console.log("✅ Auth state updated, isAuthenticated should be true");
  };

  const logout = () => {
    setUser(null);
    setCredentials(null);
    localStorage.removeItem("user");
    localStorage.removeItem("credentials");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        credentials,
        login,
        logout,
        isAuthenticated: !!user && !!credentials,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
