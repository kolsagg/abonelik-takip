import { useState, useMemo, useCallback } from "react";

import type {
  Subscription,
  PaymentMethod,
  SubscriptionFilters,
  PaymentMethodFilters,
  SubscriptionCategory,
  Currency,
  BillingCycle,
  PaymentMethodType,
} from "@/types";

// Sıralama seçenekleri
export type SortField =
  | "name"
  | "price"
  | "startDate"
  | "category"
  | "type"
  | "createdAt";
export type SortDirection = "asc" | "desc";

export interface SortConfig {
  field: SortField | null;
  direction: SortDirection;
}

// Abonelik filtreleme ve sıralama hook'u
export const useSubscriptionFilters = (subscriptions: Subscription[]) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<SubscriptionFilters>({});
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    field: null,
    direction: "asc",
  });

  // Arama fonksiyonu
  const filterBySearch = useCallback(
    (subscription: Subscription, query: string) => {
      if (!query) return true;
      const lowerQuery = query.toLowerCase();
      return subscription.name.toLowerCase().includes(lowerQuery);
    },
    []
  );

  // Kategori filtresi
  const filterByCategory = useCallback(
    (subscription: Subscription, category?: SubscriptionCategory) => {
      if (!category) return true;
      return subscription.category === category;
    },
    []
  );

  // Para birimi filtresi
  const filterByCurrency = useCallback(
    (subscription: Subscription, currency?: Currency) => {
      if (!currency) return true;
      return subscription.currency === currency;
    },
    []
  );

  // Fatura döngüsü filtresi
  const filterByBillingCycle = useCallback(
    (subscription: Subscription, billingCycle?: BillingCycle) => {
      if (!billingCycle) return true;
      return subscription.billingCycle === billingCycle;
    },
    []
  );

  // Aktiflik filtresi
  const filterByActive = useCallback(
    (subscription: Subscription, isActive?: boolean) => {
      if (isActive === undefined) return true;
      return subscription.isActive === isActive;
    },
    []
  );

  // Ödeme yöntemi filtresi
  const filterByPaymentMethod = useCallback(
    (subscription: Subscription, paymentMethodId?: string) => {
      if (!paymentMethodId) return true;
      return subscription.paymentMethodId === paymentMethodId;
    },
    []
  );

  // Sıralama fonksiyonu
  const sortSubscriptions = useCallback(
    (
      a: Subscription,
      b: Subscription,
      field: SortField,
      direction: SortDirection
    ) => {
      let comparison = 0;

      switch (field) {
        case "name":
          comparison = a.name.localeCompare(b.name, "tr");
          break;
        case "price":
          // Aylık maliyete çevirip karşılaştır
          const aMonthlyCost =
            a.billingCycle === "yearly" ? a.price / 12 : a.price;
          const bMonthlyCost =
            b.billingCycle === "yearly" ? b.price / 12 : b.price;
          comparison = aMonthlyCost - bMonthlyCost;
          break;
        case "startDate":
          comparison =
            new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
          break;
        case "category":
          comparison = a.category.localeCompare(b.category, "tr");
          break;
        default:
          return 0;
      }

      return direction === "asc" ? comparison : -comparison;
    },
    []
  );

  // Filtrelenmiş ve sıralanmış abonelikler
  const filteredAndSortedSubscriptions = useMemo(() => {
    const result = subscriptions.filter(subscription => {
      return (
        filterBySearch(subscription, searchQuery) &&
        filterByCategory(subscription, filters.category) &&
        filterByCurrency(subscription, filters.currency) &&
        filterByBillingCycle(subscription, filters.billingCycle) &&
        filterByActive(subscription, filters.isActive) &&
        filterByPaymentMethod(subscription, filters.paymentMethodId)
      );
    });

    // Sıralama
    if (sortConfig.field) {
      result.sort((a, b) =>
        sortSubscriptions(a, b, sortConfig.field!, sortConfig.direction)
      );
    }

    return result;
  }, [
    subscriptions,
    searchQuery,
    filters,
    sortConfig,
    filterBySearch,
    filterByCategory,
    filterByCurrency,
    filterByBillingCycle,
    filterByActive,
    filterByPaymentMethod,
    sortSubscriptions,
  ]);

  // Filtre ve arama fonksiyonları
  const updateFilter = useCallback(
    (key: keyof SubscriptionFilters, value: string | boolean | undefined) => {
      setFilters(prev => ({ ...prev, [key]: value }));
    },
    []
  );

  const clearFilters = useCallback(() => {
    setFilters({});
    setSearchQuery("");
    setSortConfig({ field: null, direction: "asc" });
  }, []);

  const updateSort = useCallback((field: SortField) => {
    setSortConfig(prev => ({
      field,
      direction:
        prev.field === field && prev.direction === "asc" ? "desc" : "asc",
    }));
  }, []);

  return {
    searchQuery,
    filters,
    sortConfig,
    filteredAndSortedSubscriptions,
    setSearchQuery,
    updateFilter,
    clearFilters,
    updateSort,
  };
};

// Ödeme yöntemi filtreleme ve sıralama hook'u
export const usePaymentMethodFilters = (paymentMethods: PaymentMethod[]) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<PaymentMethodFilters>({});
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    field: null,
    direction: "asc",
  });

  // Arama fonksiyonu
  const filterBySearch = useCallback(
    (paymentMethod: PaymentMethod, query: string) => {
      if (!query) return true;
      const lowerQuery = query.toLowerCase();
      return paymentMethod.name.toLowerCase().includes(lowerQuery);
    },
    []
  );

  // Tür filtresi
  const filterByType = useCallback(
    (paymentMethod: PaymentMethod, type?: PaymentMethodType) => {
      if (!type) return true;
      return paymentMethod.type === type;
    },
    []
  );

  // Aktiflik filtresi
  const filterByActive = useCallback(
    (paymentMethod: PaymentMethod, isActive?: boolean) => {
      if (isActive === undefined) return true;
      return paymentMethod.isActive === isActive;
    },
    []
  );

  // Sıralama fonksiyonu
  const sortPaymentMethods = useCallback(
    (
      a: PaymentMethod,
      b: PaymentMethod,
      field: SortField,
      direction: SortDirection
    ) => {
      let comparison = 0;

      switch (field) {
        case "name":
          comparison = a.name.localeCompare(b.name, "tr");
          break;
        case "type":
          comparison = a.type.localeCompare(b.type, "tr");
          break;
        default:
          return 0;
      }

      return direction === "asc" ? comparison : -comparison;
    },
    []
  );

  // Filtrelenmiş ve sıralanmış ödeme yöntemleri
  const filteredAndSortedPaymentMethods = useMemo(() => {
    const result = paymentMethods.filter(paymentMethod => {
      return (
        filterBySearch(paymentMethod, searchQuery) &&
        filterByType(paymentMethod, filters.type) &&
        filterByActive(paymentMethod, filters.isActive)
      );
    });

    // Sıralama
    if (sortConfig.field) {
      result.sort((a, b) =>
        sortPaymentMethods(a, b, sortConfig.field!, sortConfig.direction)
      );
    }

    return result;
  }, [
    paymentMethods,
    searchQuery,
    filters,
    sortConfig,
    filterBySearch,
    filterByType,
    filterByActive,
    sortPaymentMethods,
  ]);

  // Filtre ve arama fonksiyonları
  const updateFilter = useCallback(
    (key: keyof PaymentMethodFilters, value: string | boolean | undefined) => {
      setFilters(prev => ({ ...prev, [key]: value }));
    },
    []
  );

  const clearFilters = useCallback(() => {
    setFilters({});
    setSearchQuery("");
    setSortConfig({ field: null, direction: "asc" });
  }, []);

  const updateSort = useCallback((field: SortField) => {
    setSortConfig(prev => ({
      field,
      direction:
        prev.field === field && prev.direction === "asc" ? "desc" : "asc",
    }));
  }, []);

  return {
    searchQuery,
    filters,
    sortConfig,
    filteredAndSortedPaymentMethods,
    setSearchQuery,
    updateFilter,
    clearFilters,
    updateSort,
  };
};
