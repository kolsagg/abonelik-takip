import {
  Subscription,
  Currency,
  BillingCycle,
  SubscriptionCategory,
} from "@/types";

/**
 * Para birimi dönüştürme oranları (TRY baz alınarak)
 * Bu değerler gerçek uygulamada API'den alınmalı
 */
const EXCHANGE_RATES: Record<Currency, number> = {
  [Currency.TRY]: 1,
  [Currency.USD]: 40.83, // 1 USD = 40.83 TRY (örnek oran)
  [Currency.EUR]: 47.72, // 1 EUR = 47.72 TRY (örnek oran)
};

/**
 * Abonelik fiyatını TRY cinsine çevirir
 */
export const convertToTRY = (price: number, currency: Currency): number => {
  return price * EXCHANGE_RATES[currency];
};

/**
 * Abonelik fiyatını aylık tutara çevirir
 */
export const convertToMonthly = (
  price: number,
  billingCycle: BillingCycle
): number => {
  return billingCycle === BillingCycle.YEARLY ? price / 12 : price;
};

/**
 * Abonelik fiyatını yıllık tutara çevirir
 */
export const convertToYearly = (
  price: number,
  billingCycle: BillingCycle
): number => {
  return billingCycle === BillingCycle.MONTHLY ? price * 12 : price;
};

/**
 * Aktif aboneliklerin toplam aylık maliyetini hesaplar (TRY cinsinden)
 */
export const calculateTotalMonthlyCost = (
  subscriptions: Subscription[]
): number => {
  return subscriptions
    .filter(sub => sub.isActive)
    .reduce((total, sub) => {
      const priceInTRY = convertToTRY(sub.price, sub.currency);
      const monthlyPrice = convertToMonthly(priceInTRY, sub.billingCycle);
      return total + monthlyPrice;
    }, 0);
};

/**
 * Aktif aboneliklerin toplam yıllık maliyetini hesaplar (TRY cinsinden)
 */
export const calculateTotalYearlyCost = (
  subscriptions: Subscription[]
): number => {
  return subscriptions
    .filter(sub => sub.isActive)
    .reduce((total, sub) => {
      const priceInTRY = convertToTRY(sub.price, sub.currency);
      const yearlyPrice = convertToYearly(priceInTRY, sub.billingCycle);
      return total + yearlyPrice;
    }, 0);
};

/**
 * Kategori bazında aylık harcama dağılımını hesaplar
 */
export const calculateCategoryBreakdown = (
  subscriptions: Subscription[]
): Record<SubscriptionCategory, number> => {
  const breakdown = subscriptions
    .filter(sub => sub.isActive)
    .reduce(
      (acc, sub) => {
        const priceInTRY = convertToTRY(sub.price, sub.currency);
        const monthlyPrice = convertToMonthly(priceInTRY, sub.billingCycle);

        acc[sub.category] = (acc[sub.category] || 0) + monthlyPrice;
        return acc;
      },
      {} as Record<SubscriptionCategory, number>
    );

  // Tüm kategorileri 0 ile başlat
  Object.values(SubscriptionCategory).forEach(category => {
    if (!breakdown[category]) {
      breakdown[category] = 0;
    }
  });

  return breakdown;
};

/**
 * Para birimi bazında harcama dağılımını hesaplar
 */
export const calculateCurrencyBreakdown = (
  subscriptions: Subscription[]
): Record<Currency, { original: number; inTRY: number }> => {
  const breakdown = subscriptions
    .filter(sub => sub.isActive)
    .reduce(
      (acc, sub) => {
        const monthlyPrice = convertToMonthly(sub.price, sub.billingCycle);
        const monthlyPriceInTRY = convertToTRY(monthlyPrice, sub.currency);

        if (!acc[sub.currency]) {
          acc[sub.currency] = { original: 0, inTRY: 0 };
        }

        acc[sub.currency].original += monthlyPrice;
        acc[sub.currency].inTRY += monthlyPriceInTRY;

        return acc;
      },
      {} as Record<Currency, { original: number; inTRY: number }>
    );

  // Tüm para birimlerini 0 ile başlat
  Object.values(Currency).forEach(currency => {
    if (!breakdown[currency]) {
      breakdown[currency] = { original: 0, inTRY: 0 };
    }
  });

  return breakdown;
};

/**
 * Fatura döngüsü bazında harcama dağılımını hesaplar
 */
export const calculateBillingCycleBreakdown = (
  subscriptions: Subscription[]
): Record<BillingCycle, { count: number; monthlyTotal: number }> => {
  const breakdown = subscriptions
    .filter(sub => sub.isActive)
    .reduce(
      (acc, sub) => {
        const priceInTRY = convertToTRY(sub.price, sub.currency);
        const monthlyPrice = convertToMonthly(priceInTRY, sub.billingCycle);

        if (!acc[sub.billingCycle]) {
          acc[sub.billingCycle] = { count: 0, monthlyTotal: 0 };
        }

        acc[sub.billingCycle].count += 1;
        acc[sub.billingCycle].monthlyTotal += monthlyPrice;

        return acc;
      },
      {} as Record<BillingCycle, { count: number; monthlyTotal: number }>
    );

  // Tüm fatura döngülerini 0 ile başlat
  Object.values(BillingCycle).forEach(cycle => {
    if (!breakdown[cycle]) {
      breakdown[cycle] = { count: 0, monthlyTotal: 0 };
    }
  });

  return breakdown;
};

/**
 * Abonelik istatistiklerini hesaplar
 */
export interface SubscriptionStats {
  totalCount: number;
  activeCount: number;
  inactiveCount: number;
  totalMonthlyCost: number;
  totalYearlyCost: number;
  averageMonthlyCost: number;
  categoryBreakdown: Record<SubscriptionCategory, number>;
  currencyBreakdown: Record<Currency, { original: number; inTRY: number }>;
  billingCycleBreakdown: Record<
    BillingCycle,
    { count: number; monthlyTotal: number }
  >;
}

export const calculateSubscriptionStats = (
  subscriptions: Subscription[]
): SubscriptionStats => {
  const activeSubscriptions = subscriptions.filter(sub => sub.isActive);
  const totalMonthlyCost = calculateTotalMonthlyCost(subscriptions);
  const totalYearlyCost = calculateTotalYearlyCost(subscriptions);

  return {
    totalCount: subscriptions.length,
    activeCount: activeSubscriptions.length,
    inactiveCount: subscriptions.length - activeSubscriptions.length,
    totalMonthlyCost,
    totalYearlyCost,
    averageMonthlyCost:
      activeSubscriptions.length > 0
        ? totalMonthlyCost / activeSubscriptions.length
        : 0,
    categoryBreakdown: calculateCategoryBreakdown(subscriptions),
    currencyBreakdown: calculateCurrencyBreakdown(subscriptions),
    billingCycleBreakdown: calculateBillingCycleBreakdown(subscriptions),
  };
};

/**
 * Para birimini formatlar
 */
export const formatCurrency = (
  amount: number,
  currency: Currency = Currency.TRY,
  locale: string = "tr-TR"
): string => {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: currency === Currency.TRY ? "TRY" : currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};
