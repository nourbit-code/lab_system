import React, { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from 'react';

import { apiRequest } from '@/utils/api';

type InsuranceSettings = {
  providers: string[];
  discounts: Record<string, number>;
};

type InsuranceSettingsState = InsuranceSettings & {
  addProvider: (provider: string) => void;
  setDiscount: (provider: string, percent: number) => void;
  getDiscountForProvider: (provider?: string) => number;
};

type ApiInsuranceProvider = {
  id: number;
  name: string;
  discount_percent: string;
  is_active: boolean;
};

const InsuranceSettingsContext = createContext<InsuranceSettingsState | undefined>(undefined);

function sanitizeProvider(input: string) {
  return input.trim();
}

function clampPercent(value: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, value));
}

function parseDiscount(value: string | number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function InsuranceSettingsProvider({ children }: PropsWithChildren) {
  const [providerRows, setProviderRows] = useState<ApiInsuranceProvider[]>([]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const rows = await apiRequest<ApiInsuranceProvider[]>('/api/v1/insurance-providers/');
        if (!cancelled) {
          setProviderRows(rows.filter((row) => row.is_active !== false));
        }
      } catch {
        if (!cancelled) {
          setProviderRows([]);
        }
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const providers = useMemo(
    () => providerRows.map((row) => row.name).sort((a, b) => a.localeCompare(b)),
    [providerRows]
  );

  const discounts = useMemo(() => {
    const next: Record<string, number> = {};
    providerRows.forEach((row) => {
      next[row.name] = parseDiscount(row.discount_percent);
    });
    return next;
  }, [providerRows]);

  const addProvider = (provider: string) => {
    const cleaned = sanitizeProvider(provider);
    if (!cleaned) return;
    const exists = providerRows.some((row) => row.name.toLowerCase() === cleaned.toLowerCase());
    if (exists) return;

    const tempId = -(Date.now());
    setProviderRows((prev) => [
      ...prev,
      { id: tempId, name: cleaned, discount_percent: '0.00', is_active: true },
    ]);

    void (async () => {
      try {
        const created = await apiRequest<ApiInsuranceProvider>('/api/v1/insurance-providers/', {
          method: 'POST',
          body: {
            name: cleaned,
            discount_percent: '0.00',
            is_active: true,
          },
        });
        setProviderRows((prev) => prev.map((row) => (row.id === tempId ? created : row)));
      } catch {
        setProviderRows((prev) => prev.filter((row) => row.id !== tempId));
      }
    })();
  };

  const setDiscount = (provider: string, percent: number) => {
    const cleaned = sanitizeProvider(provider);
    if (!cleaned) return;
    const clamped = clampPercent(percent);
    const matched = providerRows.find((row) => row.name.toLowerCase() === cleaned.toLowerCase());
    if (!matched) return;

    setProviderRows((prev) =>
      prev.map((row) =>
        row.id === matched.id ? { ...row, discount_percent: clamped.toFixed(2) } : row
      )
    );

    void apiRequest(`/api/v1/insurance-providers/${matched.id}/`, {
      method: 'PATCH',
      body: {
        discount_percent: clamped.toFixed(2),
      },
    }).catch(() => {
      // optimistic update retained
    });
  };

  const getDiscountForProvider = (provider?: string) => {
    if (!provider) return 0;
    const normalized = provider.toLowerCase();
    const match = providerRows.find((row) => row.name.toLowerCase() === normalized);
    if (!match) return 0;
    return parseDiscount(match.discount_percent);
  };

  const value = useMemo(
    () => ({ providers, discounts, addProvider, setDiscount, getDiscountForProvider }),
    [providers, discounts, providerRows]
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

