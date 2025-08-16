import { Subscription, BillingCycle, Currency } from "@/types";

import { convertToTRY } from "./cost-calculator";

/**
 * Yaklaşan ödeme bilgisi
 */
export interface UpcomingPayment {
  id: string;
  subscriptionId: string;
  subscriptionName: string;
  amount: number;
  currency: Currency;
  amountInTRY: number;
  dueDate: Date;
  billingCycle: BillingCycle;
  category: string;
  daysUntilDue: number;
  isOverdue: boolean;
}

/**
 * Bir sonraki ödeme tarihini hesaplar
 */
export const calculateNextPaymentDate = (
  startDate: Date,
  billingCycle: BillingCycle,
  currentDate: Date = new Date()
): Date => {
  const start = new Date(startDate);
  const current = new Date(currentDate);

  // Başlangıç tarihi gelecekte ise, o tarihi döndür
  if (start > current) {
    return start;
  }

  const nextPayment = new Date(start);

  // Aylık abonelik
  if (billingCycle === BillingCycle.MONTHLY) {
    while (nextPayment <= current) {
      nextPayment.setMonth(nextPayment.getMonth() + 1);
    }
  }
  // Yıllık abonelik
  else if (billingCycle === BillingCycle.YEARLY) {
    while (nextPayment <= current) {
      nextPayment.setFullYear(nextPayment.getFullYear() + 1);
    }
  }

  return nextPayment;
};

/**
 * İki tarih arasındaki gün sayısını hesaplar
 */
export const calculateDaysBetween = (date1: Date, date2: Date): number => {
  const oneDay = 24 * 60 * 60 * 1000; // milliseconds in a day
  const firstDate = new Date(date1);
  const secondDate = new Date(date2);

  return Math.round((secondDate.getTime() - firstDate.getTime()) / oneDay);
};

/**
 * Yaklaşan ödemeleri hesaplar
 */
export const calculateUpcomingPayments = (
  subscriptions: Subscription[],
  daysAhead: number = 30,
  currentDate: Date = new Date()
): UpcomingPayment[] => {
  const current = new Date(currentDate);
  const futureDate = new Date(current);
  futureDate.setDate(futureDate.getDate() + daysAhead);

  return subscriptions
    .filter(sub => sub.isActive)
    .map(subscription => {
      const nextPaymentDate = calculateNextPaymentDate(
        subscription.startDate,
        subscription.billingCycle,
        current
      );

      const daysUntilDue = calculateDaysBetween(current, nextPaymentDate);
      const isOverdue = daysUntilDue < 0;

      return {
        id: `${subscription.id}-${nextPaymentDate.getTime()}`,
        subscriptionId: subscription.id,
        subscriptionName: subscription.name,
        amount: subscription.price,
        currency: subscription.currency,
        amountInTRY: convertToTRY(subscription.price, subscription.currency),
        dueDate: nextPaymentDate,
        billingCycle: subscription.billingCycle,
        category: subscription.category,
        daysUntilDue,
        isOverdue,
      };
    })
    .filter(
      payment =>
        // Sadece belirtilen gün aralığında olan veya gecikmiş ödemeleri dahil et
        payment.daysUntilDue <= daysAhead || payment.isOverdue
    )
    .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
};

/**
 * Bu ayın toplam ödeme tutarını hesaplar
 */
export const calculateThisMonthTotal = (
  subscriptions: Subscription[],
  currentDate: Date = new Date()
): number => {
  const current = new Date(currentDate);
  const startOfMonth = new Date(current.getFullYear(), current.getMonth(), 1);
  const endOfMonth = new Date(current.getFullYear(), current.getMonth() + 1, 0);

  return subscriptions
    .filter(sub => sub.isActive)
    .reduce((total, subscription) => {
      const nextPaymentDate = calculateNextPaymentDate(
        subscription.startDate,
        subscription.billingCycle,
        startOfMonth
      );

      // Ödeme tarihi bu ay içinde mi?
      if (nextPaymentDate >= startOfMonth && nextPaymentDate <= endOfMonth) {
        const amountInTRY = convertToTRY(
          subscription.price,
          subscription.currency
        );
        return total + amountInTRY;
      }

      return total;
    }, 0);
};

/**
 * Gelecek ayın toplam ödeme tutarını hesaplar
 */
export const calculateNextMonthTotal = (
  subscriptions: Subscription[],
  currentDate: Date = new Date()
): number => {
  const current = new Date(currentDate);
  const nextMonth = new Date(current.getFullYear(), current.getMonth() + 1, 1);
  const endOfNextMonth = new Date(
    current.getFullYear(),
    current.getMonth() + 2,
    0
  );

  return subscriptions
    .filter(sub => sub.isActive)
    .reduce((total, subscription) => {
      const nextPaymentDate = calculateNextPaymentDate(
        subscription.startDate,
        subscription.billingCycle,
        nextMonth
      );

      // Ödeme tarihi gelecek ay içinde mi?
      if (nextPaymentDate >= nextMonth && nextPaymentDate <= endOfNextMonth) {
        const amountInTRY = convertToTRY(
          subscription.price,
          subscription.currency
        );
        return total + amountInTRY;
      }

      return total;
    }, 0);
};

/**
 * Yaklaşan ödemeleri kategorilere göre gruplar
 */
export const groupUpcomingPaymentsByCategory = (
  payments: UpcomingPayment[]
): Record<string, UpcomingPayment[]> => {
  return payments.reduce(
    (acc, payment) => {
      if (!acc[payment.category]) {
        acc[payment.category] = [];
      }
      acc[payment.category].push(payment);
      return acc;
    },
    {} as Record<string, UpcomingPayment[]>
  );
};

/**
 * Yaklaşan ödemeleri tarihlere göre gruplar
 */
export const groupUpcomingPaymentsByDate = (
  payments: UpcomingPayment[]
): Record<string, UpcomingPayment[]> => {
  return payments.reduce(
    (acc, payment) => {
      const dateKey = payment.dueDate.toISOString().split("T")[0]; // YYYY-MM-DD
      if (!acc[dateKey]) {
        acc[dateKey] = [];
      }
      acc[dateKey].push(payment);
      return acc;
    },
    {} as Record<string, UpcomingPayment[]>
  );
};

/**
 * Ödeme durumu kategorileri
 */
export enum PaymentStatus {
  OVERDUE = "overdue", // Gecikmiş (0'dan küçük gün)
  DUE_TODAY = "due_today", // Bugün ödenecek (0 gün)
  DUE_SOON = "due_soon", // Yakında ödenecek (1-7 gün)
  DUE_THIS_MONTH = "due_this_month", // Bu ay ödenecek (8-30 gün)
}

/**
 * Ödeme durumunu belirler
 */
export const getPaymentStatus = (daysUntilDue: number): PaymentStatus => {
  if (daysUntilDue < 0) return PaymentStatus.OVERDUE;
  if (daysUntilDue === 0) return PaymentStatus.DUE_TODAY;
  if (daysUntilDue <= 7) return PaymentStatus.DUE_SOON;
  return PaymentStatus.DUE_THIS_MONTH;
};

/**
 * Yaklaşan ödemeleri duruma göre gruplar
 */
export const groupUpcomingPaymentsByStatus = (
  payments: UpcomingPayment[]
): Record<PaymentStatus, UpcomingPayment[]> => {
  const grouped = payments.reduce(
    (acc, payment) => {
      const status = getPaymentStatus(payment.daysUntilDue);
      if (!acc[status]) {
        acc[status] = [];
      }
      acc[status].push(payment);
      return acc;
    },
    {} as Record<PaymentStatus, UpcomingPayment[]>
  );

  // Tüm durumları boş array ile başlat
  Object.values(PaymentStatus).forEach(status => {
    if (!grouped[status]) {
      grouped[status] = [];
    }
  });

  return grouped;
};
