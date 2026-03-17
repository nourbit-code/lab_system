import React, { createContext, PropsWithChildren, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';

type OrderTest = {
  id: string;
  name: string;
  price: number;
  sample: string;
};

type PaymentStatus = 'Paid' | 'Partial' | 'Unpaid';

type Order = {
  id: string;
  invoiceId: string;
  patientId: string;
  patientName: string;
  date: string;
  status: 'Pending' | 'In Progress' | 'Completed' | 'Cancelled' | 'Pending Sample Collection' | 'Ready for Testing';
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
  const seedOrders: Order[] = [
    {
      id: '3481',
      invoiceId: 'INV-3481',
      patientId: '2844',
      patientName: 'Amina Hassan',
      date: '2026-03-16',
      status: 'Pending',
      tests: [
        { id: 'cbc', name: 'CBC – Complete Blood Count', price: 200, sample: 'Blood' },
        { id: 'glucose', name: 'Blood Glucose', price: 90, sample: 'Blood' },
      ],
      subtotal: 290,
      discount: 29,
      discountPercent: 10,
      total: 261,
      amountPaid: 0,
      paymentStatus: 'Unpaid',
      paymentMethod: 'Cash',
      insurance: 'AXA',
    },
    {
      id: '3482',
      invoiceId: 'INV-3482',
      patientId: '2841',
      patientName: 'Omar Ali',
      date: '2026-03-16',
      status: 'In Progress',
      tests: [
        { id: 'vitamin-d', name: 'Vitamin D', price: 200, sample: 'Blood' },
      ],
      subtotal: 200,
      discount: 0,
      total: 200,
      amountPaid: 0,
      paymentStatus: 'Unpaid',
      paymentMethod: 'Visa',
    },
    {
      id: '3483',
      invoiceId: 'INV-3483',
      patientId: '2812',
      patientName: 'Lamia Said',
      date: '2026-03-15',
      status: 'Completed',
      tests: [
        { id: 'xray', name: 'X-Ray Chest', price: 350, sample: 'Imaging' },
      ],
      subtotal: 350,
      discount: 0,
      total: 350,
      amountPaid: 0,
      paymentStatus: 'Unpaid',
      paymentMethod: 'Cash',
    },
    {
      id: '3484',
      invoiceId: 'INV-3484',
      patientId: '2804',
      patientName: 'Nour Samir',
      date: '2026-03-14',
      status: 'Cancelled',
      tests: [
        { id: 'lipid', name: 'Lipid Profile', price: 260, sample: 'Blood' },
      ],
      subtotal: 260,
      discount: 0,
      total: 260,
      amountPaid: 0,
      paymentStatus: 'Unpaid',
      paymentMethod: 'Cash',
    },
    {
      id: '3485',
      invoiceId: 'INV-3485',
      patientId: '2844',
      patientName: 'Amina Hassan',
      date: '2026-03-16',
      status: 'Pending',
      tests: [
        { id: 'cbc', name: 'CBC – Complete Blood Count', price: 200, sample: 'Blood' },
        { id: 'lipid', name: 'Lipid Profile', price: 260, sample: 'Blood' },
      ],
      subtotal: 460,
      discount: 0,
      total: 460,
      amountPaid: 0,
      paymentStatus: 'Unpaid',
      paymentMethod: 'Cash',
    },
    {
      id: '3486',
      invoiceId: 'INV-3486',
      patientId: '2812',
      patientName: 'Lamia Said',
      date: '2026-03-15',
      status: 'In Progress',
      tests: [
        { id: 'glucose', name: 'Blood Glucose', price: 90, sample: 'Blood' },
        { id: 'vitamin-d', name: 'Vitamin D', price: 200, sample: 'Blood' },
      ],
      subtotal: 290,
      discount: 0,
      total: 290,
      amountPaid: 0,
      paymentStatus: 'Unpaid',
      paymentMethod: 'Visa',
    },
    {
      id: '3487',
      invoiceId: 'INV-3487',
      patientId: '2804',
      patientName: 'Nour Samir',
      date: '2026-03-13',
      status: 'Completed',
      tests: [
        { id: 'mri', name: 'MRI Brain', price: 900, sample: 'Imaging' },
      ],
      subtotal: 900,
      discount: 0,
      total: 900,
      amountPaid: 0,
      paymentStatus: 'Unpaid',
      paymentMethod: 'Cash',
    },
    {
      id: '3488',
      invoiceId: 'INV-3488',
      patientId: '2841',
      patientName: 'Omar Ali',
      date: '2026-03-16',
      status: 'Pending',
      tests: [
        { id: 'cbc', name: 'CBC – Complete Blood Count', price: 200, sample: 'Blood' },
      ],
      subtotal: 200,
      discount: 0,
      total: 200,
      amountPaid: 0,
      paymentStatus: 'Unpaid',
      paymentMethod: 'Cash',
    },
    {
      id: '3489',
      invoiceId: 'INV-3489',
      patientId: '2844',
      patientName: 'Amina Hassan',
      date: '2026-03-12',
      status: 'Cancelled',
      tests: [
        { id: 'xray', name: 'X-Ray Chest', price: 350, sample: 'Imaging' },
      ],
      subtotal: 350,
      discount: 0,
      total: 350,
      amountPaid: 0,
      paymentStatus: 'Unpaid',
      paymentMethod: 'Cash',
    },
  ];

  const [orders, setOrders] = useState<Order[]>(seedOrders);

  useEffect(() => {
    if (Platform.OS === 'web') {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          const parsed = JSON.parse(stored) as Order[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            const byId = new Map<string, Order>();
            parsed.forEach((order) => byId.set(order.id, order));
            seedOrders.forEach((order) => {
              if (!byId.has(order.id)) byId.set(order.id, order);
            });
            setOrders(Array.from(byId.values()));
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

  const updateOrderStatus = (id: string, status: Order['status']) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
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
