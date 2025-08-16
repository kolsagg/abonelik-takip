"use client";

import { ReactNode } from "react";

import { PaymentMethodProvider } from "./PaymentMethodContext";
import { SubscriptionProvider } from "./SubscriptionContext";

interface AppProviderProps {
  children: ReactNode;
}

/**
 * Ana uygulama Context Provider'ı
 * Tüm Context Provider'ları tek bir yerde toplar
 */
export function AppProvider({ children }: AppProviderProps) {
  return (
    <SubscriptionProvider>
      <PaymentMethodProvider>{children}</PaymentMethodProvider>
    </SubscriptionProvider>
  );
}
