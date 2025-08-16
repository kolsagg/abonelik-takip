"use client";

import React from "react";

import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/cost-calculator";
import { UpcomingPayment, PaymentStatus } from "@/lib/payment-scheduler";
import { Currency } from "@/types";

interface UpcomingPaymentCardProps {
  payment: UpcomingPayment;
}

const getStatusBadge = (status: PaymentStatus) => {
  switch (status) {
    case PaymentStatus.OVERDUE:
      return (
        <Badge
          variant="destructive"
          className="animate-pulse bg-red-600 font-semibold text-white hover:bg-red-700"
        >
          🔴 Gecikmiş
        </Badge>
      );
    case PaymentStatus.DUE_TODAY:
      return (
        <Badge className="animate-pulse bg-orange-500 font-semibold text-white hover:bg-orange-600">
          ⚡ Bugün
        </Badge>
      );
    case PaymentStatus.DUE_SOON:
      return (
        <Badge className="bg-yellow-500 font-medium text-yellow-900 hover:bg-yellow-600">
          ⏰ Yakında
        </Badge>
      );
    default:
      return (
        <Badge variant="secondary" className="text-gray-600">
          📅 Bu Ay
        </Badge>
      );
  }
};

const getPaymentStatus = (daysUntilDue: number): PaymentStatus => {
  if (daysUntilDue < 0) return PaymentStatus.OVERDUE;
  if (daysUntilDue === 0) return PaymentStatus.DUE_TODAY;
  if (daysUntilDue <= 7) return PaymentStatus.DUE_SOON;
  return PaymentStatus.DUE_THIS_MONTH;
};

export const UpcomingPaymentCard = React.memo<UpcomingPaymentCardProps>(
  ({ payment }) => {
    const status = getPaymentStatus(payment.daysUntilDue);

    const getCardStyles = () => {
      switch (status) {
        case PaymentStatus.OVERDUE:
          return "border-red-200 dark:border-red-800 bg-red-50/50 dark:bg-red-950/30 hover:bg-red-50 dark:hover:bg-red-950/50 hover:shadow-lg hover:shadow-red-100/50 dark:hover:shadow-red-900/20 hover:scale-[1.01] transition-all duration-300 ease-in-out";
        case PaymentStatus.DUE_TODAY:
          return "border-orange-200 dark:border-orange-800 bg-orange-50/50 dark:bg-orange-950/30 hover:bg-orange-50 dark:hover:bg-orange-950/50 hover:shadow-lg hover:shadow-orange-100/50 dark:hover:shadow-orange-900/20 hover:scale-[1.01] transition-all duration-300 ease-in-out";
        case PaymentStatus.DUE_SOON:
          return "border-yellow-200 dark:border-yellow-800 bg-yellow-50/30 dark:bg-yellow-950/20 hover:bg-yellow-50 dark:hover:bg-yellow-950/40 hover:shadow-md hover:shadow-yellow-100/50 dark:hover:shadow-yellow-900/20 hover:scale-[1.005] transition-all duration-300 ease-in-out";
        default:
          return "border-border hover:border-primary/30 bg-card hover:shadow-md hover:shadow-primary/10 hover:scale-[1.005] transition-all duration-300 ease-in-out";
      }
    };

    const getAmountStyles = () => {
      switch (status) {
        case PaymentStatus.OVERDUE:
          return "font-bold text-red-700 dark:text-red-300";
        case PaymentStatus.DUE_TODAY:
          return "font-bold text-orange-700 dark:text-orange-300";
        case PaymentStatus.DUE_SOON:
          return "font-semibold text-yellow-800 dark:text-yellow-200";
        default:
          return "font-semibold text-foreground";
      }
    };

    return (
      <div
        className={`flex items-center justify-between rounded-lg border p-4 ${getCardStyles()}`}
      >
        <div className="flex-1">
          <div className="flex items-center space-x-3">
            <div>
              <p className="text-foreground text-lg leading-tight font-medium">
                {payment.subscriptionName}
              </p>
              <p className="text-muted-foreground mt-1 text-sm">
                {payment.dueDate.toLocaleDateString("tr-TR", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}{" "}
                •{" "}
                <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-xs">
                  {payment.category}
                </span>
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-right">
            <p className={`text-lg ${getAmountStyles()}`}>
              {formatCurrency(payment.amount, payment.currency)}
            </p>
            {payment.currency !== Currency.TRY && (
              <p className="text-muted-foreground text-xs">
                ≈ {formatCurrency(payment.amountInTRY, Currency.TRY)}
              </p>
            )}
          </div>
          {getStatusBadge(status)}
        </div>
      </div>
    );
  }
);

UpcomingPaymentCard.displayName = "UpcomingPaymentCard";
