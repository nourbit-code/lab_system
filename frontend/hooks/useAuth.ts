import React, { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';

type Role = 'receptionist' | 'lab-tech';

type AuthState = {
  role: Role | null;
  login: (nextRole: Role) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthState | undefined>(undefined);

const STORAGE_KEY = 'clinic_role';

export function AuthProvider({ children }: PropsWithChildren) {
  const [role, setRole] = useState<Role | null>(null);

  useEffect(() => {
    if (Platform.OS === 'web') {
      const stored = window.localStorage.getItem(STORAGE_KEY) as Role | null;
      if (stored) setRole(stored);
    }
  }, []);

  const login = (nextRole: Role) => {
    setRole(nextRole);
    if (Platform.OS === 'web') {
      window.localStorage.setItem(STORAGE_KEY, nextRole);
    }
  };

  const logout = () => {
    setRole(null);
    if (Platform.OS === 'web') {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  };

  const value = useMemo(() => ({ role, login, logout }), [role]);

  return React.createElement(AuthContext.Provider, { value }, children);
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}

export type { Role };
