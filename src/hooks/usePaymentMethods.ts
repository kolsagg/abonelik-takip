"use client";

import { useEffect, useRef, useCallback } from "react";

import { usePaymentMethodsContext } from "@/context/PaymentMethodContext";
import { PaymentMethod, Subscription } from "@/types";

import { usePaymentMethodStorage } from "./useLocalStorage";

/**
 * Payment method management hook
 * Context ile localStorage arasında senkronizasyon sağlar
 */
export function usePaymentMethods() {
  const context = usePaymentMethodsContext();
  const [storedPaymentMethods, setStoredPaymentMethods, , storageMeta] =
    usePaymentMethodStorage();

  // Senkronizasyon durumunu track etmek için
  const isInitialLoadRef = useRef(true);
  const isContextLoadingRef = useRef(false);
  const hasLoadedFromStorageRef = useRef(false);

  // Debug logging
  const logSync = useCallback(
    (action: string, data?: unknown) => {
      if (process.env.NODE_ENV === "development") {
        console.warn(`🔄 [usePaymentMethods] ${action}`, {
          isInitialLoad: isInitialLoadRef.current,
          isContextLoading: isContextLoadingRef.current,
          hasLoadedFromStorage: hasLoadedFromStorageRef.current,
          contextCount: context.state.paymentMethods.length,
          storageCount: storedPaymentMethods.length,
          data,
        });
      }
    },
    [context.state.paymentMethods.length, storedPaymentMethods.length]
  );

  // İlk mount'ta localStorage'dan veri yükle
  useEffect(() => {
    // Client-side check
    if (!storageMeta.isClient) {
      logSync("Skipping on server-side");
      return;
    }

    logSync("Initial mount check");

    if (
      isInitialLoadRef.current &&
      storedPaymentMethods.length > 0 &&
      !hasLoadedFromStorageRef.current
    ) {
      logSync("Loading from localStorage", storedPaymentMethods);
      isContextLoadingRef.current = true;
      context.loadPaymentMethods(storedPaymentMethods as PaymentMethod[]);
      hasLoadedFromStorageRef.current = true;
      isContextLoadingRef.current = false;
      isInitialLoadRef.current = false;
    } else if (isInitialLoadRef.current && storedPaymentMethods.length === 0) {
      // localStorage boş ise ilk yükleme tamamlandı sayıyoruz
      logSync("localStorage empty, marking as loaded");
      hasLoadedFromStorageRef.current = true;
      isInitialLoadRef.current = false;
    }
  }, [storedPaymentMethods, context, storageMeta.isClient, logSync]);

  // Context state değiştiğinde localStorage'ı güncelle
  useEffect(() => {
    // Client-side check
    if (!storageMeta.isClient) {
      return;
    }

    logSync("Context state changed");

    // Sadece gerçek kullanıcı aksiyonları sonrası localStorage'ı güncelle
    if (
      !isInitialLoadRef.current &&
      !isContextLoadingRef.current &&
      hasLoadedFromStorageRef.current
    ) {
      logSync("Saving to localStorage", context.state.paymentMethods);
      setStoredPaymentMethods(context.state.paymentMethods);
    }
  }, [
    context.state.paymentMethods,
    setStoredPaymentMethods,
    storageMeta.isClient,
    logSync,
  ]);

  // Enhanced methods with localStorage sync
  const addPaymentMethodWithStorage = async (
    paymentMethodData: Parameters<typeof context.addPaymentMethod>[0]
  ) => {
    await context.addPaymentMethod(paymentMethodData);
  };

  const updatePaymentMethodWithStorage = async (
    paymentMethodData: Parameters<typeof context.updatePaymentMethod>[0]
  ) => {
    await context.updatePaymentMethod(paymentMethodData);
  };

  const deletePaymentMethodWithStorage = async (id: string) => {
    await context.deletePaymentMethod(id);
  };

  const togglePaymentMethodWithStorage = (id: string) => {
    context.togglePaymentMethodActive(id);
  };

  // Bulk operations
  const importPaymentMethods = (paymentMethods: PaymentMethod[]) => {
    context.loadPaymentMethods(paymentMethods);
  };

  const exportPaymentMethods = (): PaymentMethod[] => {
    return context.state.paymentMethods;
  };

  const clearAllPaymentMethods = () => {
    context.loadPaymentMethods([]);
  };

  // Filtering and searching
  const getPaymentMethodsByType = (type: string) => {
    return context.state.paymentMethods.filter(
      pm => pm.type.toLowerCase() === type.toLowerCase()
    );
  };

  const searchPaymentMethods = (query: string) => {
    const lowerQuery = query.toLowerCase();
    return context.state.paymentMethods.filter(
      pm =>
        pm.name.toLowerCase().includes(lowerQuery) ||
        pm.type.toLowerCase().includes(lowerQuery)
    );
  };

  // Validation
  const validatePaymentMethodInUse = (
    paymentMethodId: string,
    subscriptions: Subscription[] = []
  ) => {
    const inUse = subscriptions.some(
      sub => sub.paymentMethodId === paymentMethodId
    );
    return {
      isInUse: inUse,
      usageCount: subscriptions.filter(
        sub => sub.paymentMethodId === paymentMethodId
      ).length,
    };
  };

  // Stats
  const getPaymentMethodStats = () => {
    const paymentMethods = context.state.paymentMethods;
    const active = paymentMethods.filter(pm => pm.isActive);
    const inactive = paymentMethods.filter(pm => !pm.isActive);

    const byType = paymentMethods.reduce(
      (acc, pm) => {
        acc[pm.type] = (acc[pm.type] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    return {
      total: paymentMethods.length,
      active: active.length,
      inactive: inactive.length,
      byType,
    };
  };

  // Helper methods
  const getDefaultPaymentMethod = (): PaymentMethod | null => {
    const activeMethods = context.getActivePaymentMethods();
    return activeMethods.length > 0 ? activeMethods[0] : null;
  };

  const hasActivePaymentMethods = (): boolean => {
    return context.activePaymentMethodsCount > 0;
  };

  return {
    // Context state
    ...context,

    // Enhanced methods
    addPaymentMethod: addPaymentMethodWithStorage,
    updatePaymentMethod: updatePaymentMethodWithStorage,
    deletePaymentMethod: deletePaymentMethodWithStorage,
    togglePaymentMethodActive: togglePaymentMethodWithStorage,

    // Bulk operations
    importPaymentMethods,
    exportPaymentMethods,
    clearAllPaymentMethods,

    // Filtering and searching
    getPaymentMethodsByType,
    searchPaymentMethods,

    // Validation
    validatePaymentMethodInUse,

    // Stats
    getPaymentMethodStats,

    // Helper methods
    getDefaultPaymentMethod,
    hasActivePaymentMethods,

    // Storage info
    isDataLoaded:
      context.state.paymentMethods.length > 0 ||
      storedPaymentMethods.length === 0,
  };
}
