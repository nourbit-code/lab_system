import React, { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';

type InsuranceSettings = {
  providers: string[];
  discounts: Record<string, number>;
};

type InsuranceSettingsState = InsuranceSettings & {
  addProvider: (provider: string) => void;
  setDiscount: (provider: string, percent: number) => void;
  getDiscountForProvider: (provider?: string) => number;
};

const InsuranceSettingsContext = createContext<InsuranceSettingsState | undefined>(undefined);

const SETTINGS_KEY = 'clinic_insurance_settings';
const LEGACY_PROVIDERS_KEY = 'clinic_insurance_providers';

const defaultProviders = ['AXA', 'MetLife', 'Allianz', 'Bupa', 'Misr'];

function sanitizeProvider(input: string) {
  return input.trim();
}

function clampPercent(value: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, value));
}

function mergeDiscounts(providers: string[], discounts: Record<string, number>) {
  const next: Record<string, number> = { ...discounts };
  providers.forEach((provider) => {
    if (next[provider] === undefined) {
      next[provider] = 0;
    }
  });
  return next;
}

export function InsuranceSettingsProvider({ children }: PropsWithChildren) {
  const [providers, setProviders] = useState<string[]>(defaultProviders);
  const [discounts, setDiscounts] = useState<Record<string, number>>(
    mergeDiscounts(defaultProviders, {}),
  );
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'web') return;

    const stored = window.localStorage.getItem(SETTINGS_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as InsuranceSettings;
        if (parsed?.providers?.length) {
          const merged = mergeDiscounts(parsed.providers, parsed.discounts ?? {});
          setProviders(parsed.providers);
          setDiscounts(merged);
          setHydrated(true);
          return;
        }
      } catch {
        // ignore
      }
    }

    const legacy = window.localStorage.getItem(LEGACY_PROVIDERS_KEY);
    if (legacy) {
      try {
        const parsed = JSON.parse(legacy) as string[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          const merged = mergeDiscounts(parsed, {});
          setProviders(parsed);
          setDiscounts(merged);
          setHydrated(true);
        }
      } catch {
        // ignore
      }
    }

    setHydrated(true);
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web' && hydrated) {
      window.localStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify({ providers, discounts }),
      );
    }
  }, [providers, discounts, hydrated]);

  const addProvider = (provider: string) => {
    const cleaned = sanitizeProvider(provider);
    if (!cleaned) return;
    setProviders((prev) => {
      const exists = prev.some((item) => item.toLowerCase() === cleaned.toLowerCase());
      if (exists) return prev;
      return [...prev, cleaned];
    });
    setDiscounts((prev) => {
      if (prev[cleaned] !== undefined) return prev;
      return { ...prev, [cleaned]: 0 };
    });
  };

  const setDiscount = (provider: string, percent: number) => {
    const cleaned = sanitizeProvider(provider);
    if (!cleaned) return;
    setDiscounts((prev) => ({
      ...prev,
      [cleaned]: clampPercent(percent),
    }));
  };

  const getDiscountForProvider = (provider?: string) => {
    if (!provider) return 0;
    const normalized = provider.toLowerCase();
    const match = Object.keys(discounts).find((key) => key.toLowerCase() === normalized);
    if (!match) return 0;
    return discounts[match] ?? 0;
  };

  const value = useMemo(
    () => ({ providers, discounts, addProvider, setDiscount, getDiscountForProvider }),
    [providers, discounts],
  );

  return React.createElement(InsuranceSettingsContext.Provider, { value }, children);
}

export function useInsuranceSettings() {
  const ctx = useContext(InsuranceSettingsContext);
  if (!ctx) {
    throw new Error('useInsuranceSettings must be used within InsuranceSettingsProvider');
  }
  return ctx;
}
