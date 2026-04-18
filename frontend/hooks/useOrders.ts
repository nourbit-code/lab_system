import React, { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';

type OrderTest = {
  id: string;
  name: string;
  price: number;
  sample: string;
  result?: string;
  unit?: string;
  reference?: string;
  min?: number;
  max?: number;
};

type PaymentStatus = 'Paid' | 'Partial' | 'Unpaid';

type Order = {
  id: string;
  invoiceId: string;
  patientId: string;
  patientName: string;
  date: string;
  completedAt?: string;
  status: 'Waiting for Sample' | 'In Progress' | 'Completed' | 'Cancelled';
  priority?: 'Routine' | 'Urgent' | 'STAT';
  tests: OrderTest[];
  subtotal: number;
  discount: number;
  discountPercent?: number;
  total: number;
  amountPaid: number;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  insurance?: string;
  notes?: string;
};

type OrdersState = {
  orders: Order[];
  addOrder: (order: Order) => void;
  updateOrderStatus: (id: string, status: Order['status']) => void;
};

const OrdersContext = createContext<OrdersState | undefined>(undefined);

const STORAGE_KEY = 'clinic_orders';

export function OrdersProvider({ children }: PropsWithChildren) {
  const seedOrders: Order[] = [];

  const [orders, setOrders] = useState<Order[]>(seedOrders);

  useEffect(() => {
    if (Platform.OS === 'web') {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          const parsed = JSON.parse(stored) as Order[];
          if (Array.isArray(parsed)) {
            setOrders(parsed);
          }
        } catch {
          // ignore
        }
      }
    }
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web') {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    }
  }, [orders]);

  const addOrder = (order: Order) => {
    setOrders((prev) => [order, ...prev]);
  };

  const getLocalDateString = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const updateOrderStatus = (id: string, status: Order['status']) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== id) return o;
        if (status === 'Completed') {
          return { ...o, status, completedAt: o.completedAt ?? getLocalDateString() };
        }
        return { ...o, status, completedAt: undefined };
      }),
    );
  };

  const value = useMemo(() => ({ orders, addOrder, updateOrderStatus }), [orders]);

  return React.createElement(OrdersContext.Provider, { value }, children);
}

export function useOrders() {
  const ctx = useContext(OrdersContext);
  if (!ctx) {
    throw new Error('useOrders must be used within OrdersProvider');
  }
  return ctx;
}

export type { Order, OrderTest, PaymentStatus };

