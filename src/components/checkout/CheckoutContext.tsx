import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { BillingInterval } from '@/lib/api/types';

export interface CheckoutSelection {
  slug: string;
  interval: BillingInterval;
}

interface CheckoutContextValue {
  isOpen: boolean;
  selection: CheckoutSelection | null;
  openCheckout: (selection: CheckoutSelection) => void;
  closeCheckout: () => void;
  setInterval: (interval: BillingInterval) => void;
}

const CheckoutContext = createContext<CheckoutContextValue | undefined>(undefined);

export function CheckoutProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [selection, setSelection] = useState<CheckoutSelection | null>(null);

  const openCheckout = useCallback((next: CheckoutSelection) => {
    setSelection(next);
    setIsOpen(true);
  }, []);

  const closeCheckout = useCallback(() => setIsOpen(false), []);

  const setInterval = useCallback((interval: BillingInterval) => {
    setSelection((prev) => (prev ? { ...prev, interval } : prev));
  }, []);

  const value = useMemo(
    () => ({ isOpen, selection, openCheckout, closeCheckout, setInterval }),
    [isOpen, selection, openCheckout, closeCheckout, setInterval],
  );

  return <CheckoutContext.Provider value={value}>{children}</CheckoutContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCheckoutContext(): CheckoutContextValue {
  const context = useContext(CheckoutContext);
  if (!context) throw new Error('useCheckoutContext must be used within a CheckoutProvider');
  return context;
}
