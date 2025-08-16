"use client";

import type { Subscription, PaymentMethod } from "@/types";

/**
 * localStorage senkronizasyon durumu kontrol fonksiyonu
 *
 * @param expectedData - Beklenen veri
 * @returns Senkronizasyon durumu ve detayları
 */
export function checkLocalStorageSync(expectedData: {
  subscriptions: Subscription[];
  paymentMethods: PaymentMethod[];
}): {
  isInSync: boolean;
  details: {
    subscriptions: { expected: number; actual: number; inSync: boolean };
    paymentMethods: { expected: number; actual: number; inSync: boolean };
  };
} {
  try {
    // localStorage'dan verileri al
    const storedSubscriptions = localStorage.getItem("subscriptions");
    const storedPaymentMethods = localStorage.getItem("paymentMethods");

    // Parse et ve say
    const actualSubCount = storedSubscriptions
      ? JSON.parse(storedSubscriptions).length
      : 0;
    const actualPmCount = storedPaymentMethods
      ? JSON.parse(storedPaymentMethods).length
      : 0;

    const expectedSubCount = expectedData.subscriptions.length;
    const expectedPmCount = expectedData.paymentMethods.length;

    const subscriptionsInSync = actualSubCount === expectedSubCount;
    const paymentMethodsInSync = actualPmCount === expectedPmCount;

    return {
      isInSync: subscriptionsInSync && paymentMethodsInSync,
      details: {
        subscriptions: {
          expected: expectedSubCount,
          actual: actualSubCount,
          inSync: subscriptionsInSync,
        },
        paymentMethods: {
          expected: expectedPmCount,
          actual: actualPmCount,
          inSync: paymentMethodsInSync,
        },
      },
    };
  } catch (error) {
    console.error("localStorage senkronizasyon kontrolü hatası:", error);
    return {
      isInSync: false,
      details: {
        subscriptions: { expected: 0, actual: 0, inSync: false },
        paymentMethods: { expected: 0, actual: 0, inSync: false },
      },
    };
  }
}

/**
 * localStorage'ı zorla senkronize etme fonksiyonu
 * Hook'lar başarısız olursa kullanılabilir
 *
 * @param data - Senkronize edilecek veri
 */
export function forceLocalStorageSync(data: {
  subscriptions: Subscription[];
  paymentMethods: PaymentMethod[];
}): void {
  try {
    localStorage.setItem("subscriptions", JSON.stringify(data.subscriptions));
    localStorage.setItem("paymentMethods", JSON.stringify(data.paymentMethods));

    console.warn("🔄 localStorage zorla senkronize edildi");
  } catch (error) {
    console.error("localStorage zorla senkronizasyon hatası:", error);
    throw new Error("localStorage senkronizasyonu başarısız");
  }
}

/**
 * localStorage temizleme fonksiyonu
 */
export function clearLocalStorage(): void {
  try {
    localStorage.removeItem("subscriptions");
    localStorage.removeItem("paymentMethods");

    console.warn("🗑️ localStorage temizlendi");
  } catch (error) {
    console.error("localStorage temizleme hatası:", error);
  }
}

/**
 * localStorage boyut kontrolü
 *
 * @returns localStorage kullanım bilgileri
 */
export function getLocalStorageInfo(): {
  subscriptionsSize: number;
  paymentMethodsSize: number;
  totalSize: number;
  isAvailable: boolean;
} {
  try {
    const subscriptionsData = localStorage.getItem("subscriptions") || "";
    const paymentMethodsData = localStorage.getItem("paymentMethods") || "";

    const subscriptionsSize = new Blob([subscriptionsData]).size;
    const paymentMethodsSize = new Blob([paymentMethodsData]).size;

    return {
      subscriptionsSize,
      paymentMethodsSize,
      totalSize: subscriptionsSize + paymentMethodsSize,
      isAvailable: true,
    };
  } catch (error) {
    console.error("localStorage bilgi alma hatası:", error);
    return {
      subscriptionsSize: 0,
      paymentMethodsSize: 0,
      totalSize: 0,
      isAvailable: false,
    };
  }
}
