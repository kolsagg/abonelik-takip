"use client";

import { useState, useEffect, useCallback } from "react";

import { secureStorage, sanitizeInput } from "@/lib/security";

// localStorage anahtarları
export const STORAGE_KEYS = {
  SUBSCRIPTIONS: "abonelik-takip-subscriptions",
  PAYMENT_METHODS: "abonelik-takip-payment-methods",
  SETTINGS: "abonelik-takip-settings",
} as const;

// Error types
export class LocalStorageError extends Error {
  constructor(
    message: string,
    public key: string
  ) {
    super(`LocalStorage Error [${key}]: ${message}`);
    this.name = "LocalStorageError";
  }
}

// Utility fonksiyonları
export const localStorageUtils = {
  // Güvenli JSON parsing (güvenlik kontrolleri ile)
  safeParse: <T>(value: string | null, defaultValue: T): T => {
    if (!value) return defaultValue;

    try {
      // Güvenli JSON parse
      const parsed = JSON.parse(value);

      // Type kontrolü
      if (typeof parsed === typeof defaultValue) {
        return parsed ?? defaultValue;
      }

      console.warn("Type mismatch in localStorage data");
      return defaultValue;
    } catch (error) {
      console.error("JSON parse error:", error);
      return defaultValue;
    }
  },

  // Güvenli JSON stringify (sanitizasyon ile)
  safeStringify: <T>(value: T): string => {
    try {
      // String değerleri sanitize et
      const sanitized =
        typeof value === "string" ? sanitizeInput(value) : value;
      return JSON.stringify(sanitized);
    } catch (error) {
      console.error("JSON stringify error:", error);
      return "{}";
    }
  },

  // localStorage desteği kontrol et
  isSupported: (): boolean => {
    try {
      if (typeof window === "undefined") return false;

      const testKey = "__localStorage_test__";
      localStorage.setItem(testKey, "test");
      localStorage.removeItem(testKey);
      return true;
    } catch {
      return false;
    }
  },

  // Veri boyutu kontrol et (MB cinsinden)
  getDataSize: (data: unknown): number => {
    try {
      const jsonString = JSON.stringify(data);
      return new Blob([jsonString]).size / (1024 * 1024); // MB
    } catch {
      return 0;
    }
  },

  // localStorage temizle
  clearAll: (): void => {
    if (!localStorageUtils.isSupported()) return;

    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  },

  // Belirli pattern'e uyan anahtarları temizle
  clearByPattern: (pattern: string): void => {
    if (!localStorageUtils.isSupported()) return;

    const keys = Object.keys(localStorage).filter(key => key.includes(pattern));

    keys.forEach(key => localStorage.removeItem(key));
  },

  // localStorage boyutunu hesapla
  getTotalSize: (): number => {
    if (!localStorageUtils.isSupported()) return 0;

    let totalSize = 0;
    Object.values(STORAGE_KEYS).forEach(key => {
      const value = localStorage.getItem(key);
      if (value) {
        totalSize += new Blob([value]).size;
      }
    });

    return totalSize / (1024 * 1024); // MB
  },
};

// Generic localStorage hook
export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  options: {
    serialize?: (value: T) => string;
    deserialize?: (value: string) => T;
    validator?: (value: unknown) => value is T;
    maxSize?: number; // MB cinsinden
  } = {}
) {
  const {
    validator,
    maxSize = 5, // Default 5MB limit
  } = options;

  // Client-side hydration için state
  const [isClient, setIsClient] = useState(false);

  // SSR-safe initialization - Her zaman initial value ile başla
  const [storedValue, setStoredValue] = useState<T>(initialValue);

  // Client-side hydration effect
  useEffect(() => {
    setIsClient(true);

    if (!localStorageUtils.isSupported()) {
      console.warn(`localStorage not supported for key "${key}"`);
      return;
    }

    try {
      // localStorage'dan değeri oku
      const parsed = secureStorage.getItem(key, initialValue);

      // Validator varsa kontrol et
      if (validator && !validator(parsed)) {
        console.warn(`Invalid data in localStorage for key "${key}"`);
        secureStorage.removeItem(key); // Bozuk veriyi temizle
        return; // initialValue'da kal
      }

      // Okunan değer initial value'dan farklıysa state'i güncelle
      if (JSON.stringify(parsed) !== JSON.stringify(initialValue)) {
        if (process.env.NODE_ENV === "development") {
          console.warn(
            `💾 [useLocalStorage] Loading from localStorage for key "${key}"`
          );
        }
        setStoredValue(parsed);
      }
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      // Hata durumunda initial value'da kal
    }
  }, [key, initialValue, validator]);

  // setValue fonksiyonu (güvenlik kontrolleri ile)
  const setValue = useCallback(
    (value: T | ((val: T) => T)) => {
      try {
        const valueToStore =
          value instanceof Function ? value(storedValue) : value;

        // Client-side kontrolü
        if (!isClient) {
          console.warn(
            `Trying to set localStorage on server-side for key "${key}"`
          );
          return;
        }

        // Quota kontrolü
        if (!secureStorage.checkQuota()) {
          throw new LocalStorageError(
            "localStorage quota exceeded. Please clear some data.",
            key
          );
        }

        // Veri boyutu kontrol et
        const dataSize = localStorageUtils.getDataSize(valueToStore);
        if (dataSize > maxSize) {
          throw new LocalStorageError(
            `Data size (${dataSize.toFixed(2)}MB) exceeds limit (${maxSize}MB)`,
            key
          );
        }

        // Validator varsa kontrol et
        if (validator && !validator(valueToStore)) {
          throw new LocalStorageError("Data validation failed", key);
        }

        if (process.env.NODE_ENV === "development") {
          console.warn(
            `💾 [useLocalStorage] Saving to localStorage for key "${key}"`
          );
        }
        setStoredValue(valueToStore);

        // Güvenli localStorage yazma
        if (localStorageUtils.isSupported()) {
          const success = secureStorage.setItem(key, valueToStore);
          if (!success) {
            throw new LocalStorageError("Failed to save data securely", key);
          }
        }
      } catch (error) {
        console.error(`Error setting localStorage key "${key}":`, error);
        throw error;
      }
    },
    [key, validator, maxSize, storedValue, isClient]
  );

  // removeValue fonksiyonu (güvenli silme)
  const removeValue = useCallback(() => {
    if (!isClient) {
      console.warn(
        `Trying to remove localStorage on server-side for key "${key}"`
      );
      return;
    }

    setStoredValue(initialValue);
    if (localStorageUtils.isSupported()) {
      secureStorage.removeItem(key);
    }
  }, [key, initialValue, isClient]);

  return [storedValue, setValue, removeValue, { isClient }] as const;
}

// Specialized hooks

// Subscription data hook
export function useSubscriptionStorage() {
  const [value, setValue, removeValue, meta] = useLocalStorage(
    STORAGE_KEYS.SUBSCRIPTIONS,
    [],
    {
      validator: (value): value is unknown[] => Array.isArray(value),
      maxSize: 10, // 10MB limit for subscriptions
    }
  );

  return [value, setValue, removeValue, meta] as const;
}

// Payment method data hook
export function usePaymentMethodStorage() {
  const [value, setValue, removeValue, meta] = useLocalStorage(
    STORAGE_KEYS.PAYMENT_METHODS,
    [],
    {
      validator: (value): value is unknown[] => Array.isArray(value),
      maxSize: 5, // 5MB limit for payment methods
    }
  );

  return [value, setValue, removeValue, meta] as const;
}

// Settings hook
export function useSettingsStorage() {
  const [value, setValue, removeValue, meta] = useLocalStorage(
    STORAGE_KEYS.SETTINGS,
    {},
    {
      validator: (value): value is Record<string, unknown> =>
        typeof value === "object" && value !== null,
      maxSize: 1, // 1MB limit for settings
    }
  );

  return [value, setValue, removeValue, meta] as const;
}

// Storage event listener hook
export function useStorageListener(
  callback: (key: string, newValue: unknown, oldValue: unknown) => void
) {
  useEffect(() => {
    if (!localStorageUtils.isSupported()) return;

    const handleStorageChange = (e: StorageEvent) => {
      if (
        e.key &&
        Object.values(STORAGE_KEYS).includes(
          e.key as (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS]
        )
      ) {
        const newValue = e.newValue
          ? localStorageUtils.safeParse(e.newValue, null)
          : null;
        const oldValue = e.oldValue
          ? localStorageUtils.safeParse(e.oldValue, null)
          : null;
        callback(e.key, newValue, oldValue);
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [callback]);
}
