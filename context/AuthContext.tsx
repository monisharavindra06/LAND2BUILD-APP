import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

type User = {
  id: string;
  name: string;
  phone: string;
  city: string;
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  signIn: (phone: string) => Promise<void>;
  createProfile: (name: string, phone: string, city: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (name: string, phone: string, city: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const stored = await AsyncStorage.getItem("user");

      if (stored) {
        setUser(JSON.parse(stored));
      }
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (phone: string) => {
    const stored = await AsyncStorage.getItem("user");

    if (!stored) return;

    const userData = JSON.parse(stored);

    if (userData.phone === phone) {
      setUser(userData);
    }
  };

  const createProfile = async (name: string, phone: string, city: string) => {
    if (!name.trim() || !phone.trim()) {
      return;
    }

    const userData: User = {
      id: Date.now().toString(),
      name: name.trim(),
      phone: phone.trim(),
      city: city.trim(),
    };

    await AsyncStorage.setItem("user", JSON.stringify(userData));

    setUser(userData);
  };

  const signOut = async () => {
    await AsyncStorage.removeItem("user");
    setUser(null);
  };

  const updateProfile = async (name: string, phone: string, city: string) => {
    if (!user) return;

    const updated = {
      ...user,
      name,
      phone,
      city,
    };

    await AsyncStorage.setItem("user", JSON.stringify(updated));

    setUser(updated);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signIn,
        createProfile,
        signOut,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error("useAuth must be inside AuthProvider");
  }

  return ctx;
}
