import React, { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';

type InventoryItem = {
  id: string;
  name: string;
  description?: string;
  category: string;
  quantity: number;
  unit: string;
  minStock: number;
  expiryDate: string;
  supplier: string;
};

type TransactionType = 'Added' | 'Used' | 'Expired' | 'Adjusted';

type StockTransaction = {
  id: string;
  itemId: string;
  itemName: string;
  type: TransactionType;
  quantity: number;
  date: string;
  performedBy: string;
};

type InventoryDropdownField = 'categories' | 'units' | 'suppliers';

type InventoryDropdownSettings = {
  categories: string[];
  units: string[];
  suppliers: string[];
};

type InventoryState = {
  items: InventoryItem[];
  transactions: StockTransaction[];
  dropdownSettings: InventoryDropdownSettings;
  addItem: (item: Omit<InventoryItem, 'id'>) => void;
  updateItem: (id: string, patch: Partial<InventoryItem>) => void;
  addStock: (id: string, quantity: number) => void;
  consumeItems: (entries: { id: string; quantity: number }[]) => void;
  addDropdownOption: (field: InventoryDropdownField, value: string) => void;
  removeDropdownOption: (field: InventoryDropdownField, value: string) => void;
};

const InventoryContext = createContext<InventoryState | undefined>(undefined);

const STORAGE_KEY = 'lab_inventory_items';
const TX_KEY = 'lab_inventory_transactions';
const SETTINGS_KEY = 'lab_inventory_dropdown_settings';

const seedItems: InventoryItem[] = [
  { id: 'INV01', name: 'EDTA Tube', category: 'Consumables', quantity: 120, unit: 'pcs', minStock: 20, expiryDate: '2026-07-01', supplier: 'BioLab' },
  { id: 'INV02', name: 'CBC Reagent', category: 'Hematology', quantity: 5, unit: 'kit', minStock: 2, expiryDate: '2026-04-10', supplier: 'MedChem' },
  { id: 'INV03', name: 'Alcohol Swabs', category: 'Consumables', quantity: 300, unit: 'pcs', minStock: 50, expiryDate: '2027-01-01', supplier: 'CleanMed' },
  { id: 'INV04', name: 'Glucose Reagent', category: 'Chemistry', quantity: 12, unit: 'kit', minStock: 3, expiryDate: '2026-05-20', supplier: 'MedChem' },
  { id: 'INV05', name: 'Vitamin D Reagent', category: 'Chemistry', quantity: 8, unit: 'kit', minStock: 2, expiryDate: '2026-06-15', supplier: 'BioLab' },
  { id: 'INV06', name: 'Lipid Reagent', category: 'Chemistry', quantity: 10, unit: 'kit', minStock: 2, expiryDate: '2026-06-30', supplier: 'BioLab' },
];

const defaultDropdownSettings: InventoryDropdownSettings = {
  categories: ['Consumables', 'Hematology', 'Chemistry', 'General'],
  units: ['pcs', 'kit', 'box', 'ml', 'bottle'],
  suppliers: ['BioLab', 'MedChem', 'CleanMed', 'Unknown'],
};

function normalizeOptions(options: string[]) {
  const unique = Array.from(new Set(options.map((option) => option.trim()).filter(Boolean)));
  return unique.sort((a, b) => a.localeCompare(b));
}

function mergeSettings(
  base: InventoryDropdownSettings,
  incoming: Partial<InventoryDropdownSettings>
): InventoryDropdownSettings {
  return {
    categories: normalizeOptions([...(base.categories ?? []), ...(incoming.categories ?? [])]),
    units: normalizeOptions([...(base.units ?? []), ...(incoming.units ?? [])]),
    suppliers: normalizeOptions([...(base.suppliers ?? []), ...(incoming.suppliers ?? [])]),
  };
}

function buildSettingsFromItems(items: InventoryItem[]): InventoryDropdownSettings {
  return {
    categories: normalizeOptions(items.map((item) => item.category)),
    units: normalizeOptions(items.map((item) => item.unit)),
    suppliers: normalizeOptions(items.map((item) => item.supplier)),
  };
}

export function InventoryProvider({ children }: PropsWithChildren) {
  const [items, setItems] = useState<InventoryItem[]>(seedItems);
  const [transactions, setTransactions] = useState<StockTransaction[]>([]);
  const [dropdownSettings, setDropdownSettings] = useState<InventoryDropdownSettings>(
    mergeSettings(defaultDropdownSettings, buildSettingsFromItems(seedItems))
  );

  useEffect(() => {
    if (Platform.OS === 'web') {
      const storedItems = window.localStorage.getItem(STORAGE_KEY);
      const storedTx = window.localStorage.getItem(TX_KEY);
      const storedSettings = window.localStorage.getItem(SETTINGS_KEY);
      let resolvedItems = seedItems;
      if (storedItems) {
        try {
          const parsed = JSON.parse(storedItems) as InventoryItem[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setItems(parsed);
            resolvedItems = parsed;
          }
        } catch {
          // ignore
        }
      }
      if (storedTx) {
        try {
          const parsed = JSON.parse(storedTx) as StockTransaction[];
          if (Array.isArray(parsed)) setTransactions(parsed);
        } catch {
          // ignore
        }
      }
      const baseSettings = mergeSettings(defaultDropdownSettings, buildSettingsFromItems(resolvedItems));
      if (storedSettings) {
        try {
          const parsed = JSON.parse(storedSettings) as Partial<InventoryDropdownSettings>;
          setDropdownSettings(mergeSettings(baseSettings, parsed));
        } catch {
          setDropdownSettings(baseSettings);
        }
      } else {
        setDropdownSettings(baseSettings);
      }
    }
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web') {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      window.localStorage.setItem(TX_KEY, JSON.stringify(transactions));
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(dropdownSettings));
    }
  }, [items, transactions, dropdownSettings]);

  const addItem: InventoryState['addItem'] = (item) => {
    const id = `INV${(Date.now() % 10000).toString().padStart(2, '0')}`;
    setItems((prev) => [{ id, ...item }, ...prev]);
    setDropdownSettings((prev) => mergeSettings(prev, {
      categories: [item.category],
      units: [item.unit],
      suppliers: [item.supplier],
    }));
  };

  const updateItem: InventoryState['updateItem'] = (id, patch) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const addStock: InventoryState['addStock'] = (id, quantity) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, quantity: item.quantity + quantity } : item)));
    const item = items.find((i) => i.id === id);
    if (item) {
      setTransactions((prev) => [
        {
          id: `TX-${Date.now()}`,
          itemId: item.id,
          itemName: item.name,
          type: 'Added',
          quantity,
          date: new Date().toISOString(),
          performedBy: 'Lab Tech',
        },
        ...prev,
      ]);
    }
  };

  const consumeItems: InventoryState['consumeItems'] = (entries) => {
    setItems((prev) => prev.map((item) => {
      const entry = entries.find((e) => e.id === item.id);
      if (!entry) return item;
      const nextQty = Math.max(0, item.quantity - entry.quantity);
      return { ...item, quantity: nextQty };
    }));

    const now = new Date().toISOString();
    const nextTx = entries
      .map((entry) => {
        const item = items.find((i) => i.id === entry.id);
        if (!item) return null;
        return {
          id: `TX-${Date.now()}-${entry.id}`,
          itemId: item.id,
          itemName: item.name,
          type: 'Used' as const,
          quantity: -Math.abs(entry.quantity),
          date: now,
          performedBy: 'Lab Tech',
        };
      })
      .filter(Boolean) as StockTransaction[];

    if (nextTx.length > 0) {
      setTransactions((prev) => [...nextTx, ...prev]);
    }
  };

  const addDropdownOption: InventoryState['addDropdownOption'] = (field, value) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    setDropdownSettings((prev) => {
      const exists = prev[field].some((option) => option.toLowerCase() === trimmed.toLowerCase());
      if (exists) return prev;
      return {
        ...prev,
        [field]: normalizeOptions([...prev[field], trimmed]),
      };
    });
  };

  const removeDropdownOption: InventoryState['removeDropdownOption'] = (field, value) => {
    setDropdownSettings((prev) => ({
      ...prev,
      [field]: prev[field].filter((option) => option !== value),
    }));
  };

  const value = useMemo(
    () => ({
      items,
      transactions,
      dropdownSettings,
      addItem,
      updateItem,
      addStock,
      consumeItems,
      addDropdownOption,
      removeDropdownOption,
    }),
    [items, transactions, dropdownSettings]
  );

  return React.createElement(InventoryContext.Provider, { value }, children);
}

export function useInventory() {
  const ctx = useContext(InventoryContext);
  if (!ctx) throw new Error('useInventory must be used within InventoryProvider');
  return ctx;
}

export type { InventoryItem, StockTransaction, InventoryDropdownField, InventoryDropdownSettings };
