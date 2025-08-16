"use client";

import { useMemo, useCallback } from "react";

import {
  calculateSubscriptionStats,
  SubscriptionStats,
  formatCurrency,
} from "@/lib/cost-calculator";
import {
  calculateUpcomingPayments,
  calculateThisMonthTotal,
  calculateNextMonthTotal,
  groupUpcomingPaymentsByStatus,
  groupUpcomingPaymentsByCategory,
  UpcomingPayment,
  PaymentStatus,
} from "@/lib/payment-scheduler";
import { Currency } from "@/types";

import { usePaymentMethods } from "./usePaymentMethods";
import { useSubscriptions } from "./useSubscriptions";

/**
 * Dashboard için gerekli tüm verileri sağlayan hook
 */
export function useDashboard() {
  const { state: subscriptionState } = useSubscriptions();
  const { state: paymentMethodState } = usePaymentMethods();

  // Abonelik istatistikleri
  const subscriptionStats: SubscriptionStats = useMemo(() => {
    return calculateSubscriptionStats(subscriptionState.subscriptions);
  }, [subscriptionState.subscriptions]);

  // Yaklaşan ödemeler (30 gün)
  const upcomingPayments: UpcomingPayment[] = useMemo(() => {
    return calculateUpcomingPayments(subscriptionState.subscriptions, 30);
  }, [subscriptionState.subscriptions]);

  // Bu ayın toplam ödemesi
  const thisMonthTotal: number = useMemo(() => {
    return calculateThisMonthTotal(subscriptionState.subscriptions);
  }, [subscriptionState.subscriptions]);

  // Gelecek ayın toplam ödemesi
  const nextMonthTotal: number = useMemo(() => {
    return calculateNextMonthTotal(subscriptionState.subscriptions);
  }, [subscriptionState.subscriptions]);

  // Yaklaşan ödemeleri duruma göre grupla
  const upcomingPaymentsByStatus = useMemo(() => {
    return groupUpcomingPaymentsByStatus(upcomingPayments);
  }, [upcomingPayments]);

  // Yaklaşan ödemeleri kategoriye göre grupla
  const upcomingPaymentsByCategory = useMemo(() => {
    return groupUpcomingPaymentsByCategory(upcomingPayments);
  }, [upcomingPayments]);

  // Ödeme yöntemi istatistikleri
  const paymentMethodStats = useMemo(() => {
    const activePaymentMethods = paymentMethodState.paymentMethods.filter(
      pm => pm.isActive
    );

    // Her ödeme yönteminin kaç abonelikte kullanıldığını hesapla
    const usageCount = paymentMethodState.paymentMethods.reduce(
      (acc, pm) => {
        const subscriptionCount = subscriptionState.subscriptions.filter(
          sub => sub.paymentMethodId === pm.id && sub.isActive
        ).length;
        acc[pm.id] = subscriptionCount;
        return acc;
      },
      {} as Record<string, number>
    );

    return {
      total: paymentMethodState.paymentMethods.length,
      active: activePaymentMethods.length,
      inactive:
        paymentMethodState.paymentMethods.length - activePaymentMethods.length,
      usageCount,
    };
  }, [paymentMethodState.paymentMethods, subscriptionState.subscriptions]);

  // Formatlı değerler
  const formattedValues = useMemo(() => {
    return {
      totalMonthlyCost: formatCurrency(
        subscriptionStats.totalMonthlyCost,
        Currency.TRY
      ),
      totalYearlyCost: formatCurrency(
        subscriptionStats.totalYearlyCost,
        Currency.TRY
      ),
      averageMonthlyCost: formatCurrency(
        subscriptionStats.averageMonthlyCost,
        Currency.TRY
      ),
      thisMonthTotal: formatCurrency(thisMonthTotal, Currency.TRY),
      nextMonthTotal: formatCurrency(nextMonthTotal, Currency.TRY),
    };
  }, [
    subscriptionStats.totalMonthlyCost,
    subscriptionStats.totalYearlyCost,
    subscriptionStats.averageMonthlyCost,
    thisMonthTotal,
    nextMonthTotal,
  ]);

  // Grafik verileri
  const chartData = useMemo(() => {
    // Kategori dağılımı için pie chart verisi
    const categoryChartData = Object.entries(
      subscriptionStats.categoryBreakdown
    )
      .filter(([, value]) => value > 0)
      .map(([category, value]) => ({
        name: category,
        value: Math.round(value * 100) / 100,
        formattedValue: formatCurrency(value, Currency.TRY),
      }));

    // Para birimi dağılımı için pie chart verisi
    const currencyChartData = Object.entries(
      subscriptionStats.currencyBreakdown
    )
      .filter(([, data]) => data.inTRY > 0)
      .map(([currency, data]) => ({
        name: currency,
        value: Math.round(data.inTRY * 100) / 100,
        originalValue: Math.round(data.original * 100) / 100,
        formattedValue: formatCurrency(data.inTRY, Currency.TRY),
        originalFormattedValue: formatCurrency(
          data.original,
          currency as Currency
        ),
      }));

    // Fatura döngüsü dağılımı için bar chart verisi
    const billingCycleChartData = Object.entries(
      subscriptionStats.billingCycleBreakdown
    )
      .filter(([, data]) => data.count > 0)
      .map(([cycle, data]) => ({
        name: cycle === "monthly" ? "Aylık" : "Yıllık",
        count: data.count,
        monthlyTotal: Math.round(data.monthlyTotal * 100) / 100,
        formattedTotal: formatCurrency(data.monthlyTotal, Currency.TRY),
      }));

    return {
      categoryChartData,
      currencyChartData,
      billingCycleChartData,
    };
  }, [subscriptionStats]);

  // Dashboard özet kartları için veriler
  const summaryCards = useMemo(() => {
    return [
      {
        title: "Toplam Abonelik",
        value: subscriptionStats.totalCount,
        subtitle: `${subscriptionStats.activeCount} aktif`,
        trend: null,
        color: "blue",
      },
      {
        title: "Aylık Toplam",
        value: formattedValues.totalMonthlyCost,
        subtitle: `Ortalama ${formattedValues.averageMonthlyCost}`,
        trend: null,
        color: "green",
      },
      {
        title: "Yıllık Toplam",
        value: formattedValues.totalYearlyCost,
        subtitle: `12 ay projeksiyon`,
        trend: null,
        color: "purple",
      },
      {
        title: "Bu Ay Ödeme",
        value: formattedValues.thisMonthTotal,
        subtitle: `Gelecek ay ${formattedValues.nextMonthTotal}`,
        trend: null,
        color: "orange",
      },
    ];
  }, [subscriptionStats, formattedValues]);

  // Yaklaşan ödemeler için özet
  const upcomingPaymentsSummary = useMemo(() => {
    const overdue = upcomingPaymentsByStatus[PaymentStatus.OVERDUE] || [];
    const dueToday = upcomingPaymentsByStatus[PaymentStatus.DUE_TODAY] || [];
    const dueSoon = upcomingPaymentsByStatus[PaymentStatus.DUE_SOON] || [];
    const dueThisMonth =
      upcomingPaymentsByStatus[PaymentStatus.DUE_THIS_MONTH] || [];

    return {
      overdue: {
        count: overdue.length,
        total: overdue.reduce((sum, payment) => sum + payment.amountInTRY, 0),
        payments: overdue,
      },
      dueToday: {
        count: dueToday.length,
        total: dueToday.reduce((sum, payment) => sum + payment.amountInTRY, 0),
        payments: dueToday,
      },
      dueSoon: {
        count: dueSoon.length,
        total: dueSoon.reduce((sum, payment) => sum + payment.amountInTRY, 0),
        payments: dueSoon,
      },
      dueThisMonth: {
        count: dueThisMonth.length,
        total: dueThisMonth.reduce(
          (sum, payment) => sum + payment.amountInTRY,
          0
        ),
        payments: dueThisMonth,
      },
    };
  }, [upcomingPaymentsByStatus]);

  // Callback fonksiyonları (performans optimizasyonu için)
  const getUpcomingPaymentsForDays = useCallback(
    (days: number) => {
      return calculateUpcomingPayments(subscriptionState.subscriptions, days);
    },
    [subscriptionState.subscriptions]
  );

  const getPaymentsByCategory = useCallback(
    (category: string) => {
      return upcomingPayments.filter(
        payment => payment.category.toLowerCase() === category.toLowerCase()
      );
    },
    [upcomingPayments]
  );

  const getPaymentsByStatus = useCallback(
    (status: PaymentStatus) => {
      return upcomingPaymentsByStatus[status] || [];
    },
    [upcomingPaymentsByStatus]
  );

  // Refresh fonksiyonu
  const refreshData = useCallback(() => {
    // Context'leri yeniden yüklemek için kullanılabilir
    // Şu an için localStorage'dan otomatik yükleme yapıldığı için boş
  }, []);

  return {
    // Temel istatistikler
    subscriptionStats,
    paymentMethodStats,

    // Yaklaşan ödemeler
    upcomingPayments,
    upcomingPaymentsByStatus,
    upcomingPaymentsByCategory,
    upcomingPaymentsSummary,

    // Aylık projeksiyonlar
    thisMonthTotal,
    nextMonthTotal,

    // Formatlı değerler
    formattedValues,

    // Grafik verileri
    chartData,

    // UI bileşenleri için hazır veriler
    summaryCards,

    // Callback fonksiyonları
    getUpcomingPaymentsForDays,
    getPaymentsByCategory,
    getPaymentsByStatus,
    refreshData,

    // Loading durumları
    isLoading: subscriptionState.loading || paymentMethodState.loading,
    hasError: !!subscriptionState.error || !!paymentMethodState.error,
    error: subscriptionState.error || paymentMethodState.error,
  };
}
