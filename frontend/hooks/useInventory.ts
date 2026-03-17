import React, { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';

type InventoryItem = {
  id: string;
  name: string;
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

type InventoryState = {
  items: InventoryItem[];
  transactions: StockTransaction[];
  addItem: (item: Omit<InventoryItem, 'id'>) => void;
  updateItem: (id: string, patch: Partial<InventoryItem>) => void;
  addStock: (id: string, quantity: number) => void;
  consumeItems: (entries: { id: string; quantity: number }[]) => void;
};

const InventoryContext = createContext<InventoryState | undefined>(undefined);

const STORAGE_KEY = 'lab_inventory_items';
const TX_KEY = 'lab_inventory_transactions';

const seedItems: InventoryItem[] = [
  { id: 'INV01', name: 'EDTA Tube', category: 'Consumables', quantity: 120, unit: 'pcs', minStock: 20, expiryDate: '2026-07-01', supplier: 'BioLab' },
  { id: 'INV02', name: 'CBC Reagent', category: 'Hematology', quantity: 5, unit: 'kit', minStock: 2, expiryDate: '2026-04-10', supplier: 'MedChem' },
  { id: 'INV03', name: 'Alcohol Swabs', category: 'Consumables', quantity: 300, unit: 'pcs', minStock: 50, expiryDate: '2027-01-01', supplier: 'CleanMed' },
  { id: 'INV04', name: 'Glucose Reagent', category: 'Chemistry', quantity: 12, unit: 'kit', minStock: 3, expiryDate: '2026-05-20', supplier: 'MedChem' },
  { id: 'INV05', name: 'Vitamin D Reagent', category: 'Chemistry', quantity: 8, unit: 'kit', minStock: 2, expiryDate: '2026-06-15', supplier: 'BioLab' },
  { id: 'INV06', name: 'Lipid Reagent', category: 'Chemistry', quantity: 10, unit: 'kit', minStock: 2, expiryDate: '2026-06-30', supplier: 'BioLab' },
];

export function InventoryProvider({ children }: PropsWithChildren) {
  const [items, setItems] = useState<InventoryItem[]>(seedItems);
  const [transactions, setTransactions] = useState<StockTransaction[]>([]);

  useEffect(() => {
    if (Platform.OS === 'web') {
      const storedItems = window.localStorage.getItem(STORAGE_KEY);
      const storedTx = window.localStorage.getItem(TX_KEY);
      if (storedItems) {
        try {
          const parsed = JSON.parse(storedItems) as InventoryItem[];
          if (Array.isArray(parsed) && parsed.length > 0) setItems(parsed);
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
    }
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web') {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      window.localStorage.setItem(TX_KEY, JSON.stringify(transactions));
    }
  }, [items, transactions]);

  const addItem: InventoryState['addItem'] = (item) => {
    const id = `INV${(Date.now() % 10000).toString().padStart(2, '0')}`;
    setItems((prev) => [{ id, ...item }, ...prev]);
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

  const value = useMemo(
    () => ({ items, transactions, addItem, updateItem, addStock, consumeItems }),
    [items, transactions]
  );

  return React.createElement(InventoryContext.Provider, { value }, children);
}

export function useInventory() {
  const ctx = useContext(InventoryContext);
  if (!ctx) throw new Error('useInventory must be used within InventoryProvider');
  return ctx;
}

export type { InventoryItem, StockTransaction };
