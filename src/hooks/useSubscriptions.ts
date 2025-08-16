"use client";

import { useEffect, useRef, useCallback } from "react";

import { useSubscriptions as useSubscriptionContext } from "@/context/SubscriptionContext";
import { Subscription } from "@/types";

import { useSubscriptionStorage } from "./useLocalStorage";

/**
 * Subscription management hook
 * Context ile localStorage arasında senkronizasyon sağlar
 */
export function useSubscriptions() {
  const context = useSubscriptionContext();
  const [storedSubscriptions, setStoredSubscriptions, , storageMeta] =
    useSubscriptionStorage();

  // Senkronizasyon durumunu track etmek için
  const isInitialLoadRef = useRef(true);
  const isContextLoadingRef = useRef(false);
  const hasLoadedFromStorageRef = useRef(false);

  // Debug logging
  const logSync = useCallback(
    (action: string, data?: unknown) => {
      if (process.env.NODE_ENV === "development") {
        console.warn(`🔄 [useSubscriptions] ${action}`, {
          isInitialLoad: isInitialLoadRef.current,
          isContextLoading: isContextLoadingRef.current,
          hasLoadedFromStorage: hasLoadedFromStorageRef.current,
          contextCount: context.state.subscriptions.length,
          storageCount: storedSubscriptions.length,
          data,
        });
      }
    },
    [context.state.subscriptions.length, storedSubscriptions.length]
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
      storedSubscriptions.length > 0 &&
      !hasLoadedFromStorageRef.current
    ) {
      logSync("Loading from localStorage", storedSubscriptions);
      isContextLoadingRef.current = true;
      context.loadSubscriptions(storedSubscriptions as Subscription[]);
      hasLoadedFromStorageRef.current = true;
      isContextLoadingRef.current = false;
      isInitialLoadRef.current = false;
    } else if (isInitialLoadRef.current && storedSubscriptions.length === 0) {
      // localStorage boş ise ilk yükleme tamamlandı sayıyoruz
      logSync("localStorage empty, marking as loaded");
      hasLoadedFromStorageRef.current = true;
      isInitialLoadRef.current = false;
    }
  }, [storedSubscriptions, context, storageMeta.isClient, logSync]);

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
      logSync("Saving to localStorage", context.state.subscriptions);
      setStoredSubscriptions(context.state.subscriptions);
    }
  }, [
    context.state.subscriptions,
    setStoredSubscriptions,
    storageMeta.isClient,
    logSync,
  ]);

  // Enhanced methods with localStorage sync
  const addSubscriptionWithStorage = async (
    subscriptionData: Parameters<typeof context.addSubscription>[0]
  ) => {
    await context.addSubscription(subscriptionData);
  };

  const updateSubscriptionWithStorage = async (
    subscriptionData: Parameters<typeof context.updateSubscription>[0]
  ) => {
    await context.updateSubscription(subscriptionData);
  };

  const deleteSubscriptionWithStorage = async (id: string) => {
    await context.deleteSubscription(id);
  };

  const toggleSubscriptionWithStorage = (id: string) => {
    context.toggleSubscriptionActive(id);
  };

  // Bulk operations
  const importSubscriptions = (subscriptions: Subscription[]) => {
    context.loadSubscriptions(subscriptions);
  };

  const exportSubscriptions = (): Subscription[] => {
    return context.state.subscriptions;
  };

  const clearAllSubscriptions = () => {
    context.loadSubscriptions([]);
  };

  // Filtering and searching
  const getSubscriptionsByCategory = (category: string) => {
    return context.state.subscriptions.filter(
      sub => sub.category.toLowerCase() === category.toLowerCase()
    );
  };

  const getSubscriptionsByPaymentMethod = (paymentMethodId: string) => {
    return context.state.subscriptions.filter(
      sub => sub.paymentMethodId === paymentMethodId
    );
  };

  const searchSubscriptions = (query: string) => {
    const lowerQuery = query.toLowerCase();
    return context.state.subscriptions.filter(
      sub =>
        sub.name.toLowerCase().includes(lowerQuery) ||
        sub.category.toLowerCase().includes(lowerQuery)
    );
  };

  // Stats and analytics
  const getSubscriptionStats = () => {
    const subscriptions = context.state.subscriptions;
    const active = subscriptions.filter(sub => sub.isActive);
    const inactive = subscriptions.filter(sub => !sub.isActive);

    const monthlyByCategory = active.reduce(
      (acc, sub) => {
        const monthly =
          sub.billingCycle === "monthly" ? sub.price : sub.price / 12;
        acc[sub.category] = (acc[sub.category] || 0) + monthly;
        return acc;
      },
      {} as Record<string, number>
    );

    return {
      total: subscriptions.length,
      active: active.length,
      inactive: inactive.length,
      totalMonthly: context.totalMonthlyAmount,
      totalYearly: context.totalYearlyAmount,
      byCategory: monthlyByCategory,
      averageMonthly:
        active.length > 0 ? context.totalMonthlyAmount / active.length : 0,
    };
  };

  return {
    // Context state
    ...context,

    // Enhanced methods
    addSubscription: addSubscriptionWithStorage,
    updateSubscription: updateSubscriptionWithStorage,
    deleteSubscription: deleteSubscriptionWithStorage,
    toggleSubscriptionActive: toggleSubscriptionWithStorage,

    // Bulk operations
    importSubscriptions,
    exportSubscriptions,
    clearAllSubscriptions,

    // Filtering and searching
    getSubscriptionsByCategory,
    getSubscriptionsByPaymentMethod,
    searchSubscriptions,

    // Stats
    getSubscriptionStats,

    // Storage info
    isDataLoaded:
      context.state.subscriptions.length > 0 ||
      storedSubscriptions.length === 0,
  };
}
