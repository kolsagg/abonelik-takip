"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Subscription, Currency } from "@/types";

interface DeleteSubscriptionDialogProps {
  isOpen: boolean;
  subscription: Subscription | null;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}

const CURRENCY_SYMBOLS = {
  [Currency.TRY]: "₺",
  [Currency.USD]: "$",
  [Currency.EUR]: "€",
} as const;

const formatPrice = (price: number, currency: Currency) => {
  const symbol = CURRENCY_SYMBOLS[currency];
  return `${symbol}${price.toFixed(2)}`;
};

export const DeleteSubscriptionDialog = ({
  isOpen,
  subscription,
  onConfirm,
  onCancel,
  loading = false,
}: DeleteSubscriptionDialogProps) => {
  if (!subscription) return null;

  return (
    <AlertDialog open={isOpen} onOpenChange={onCancel}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Aboneliği Sil</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div>
              <p className="mb-2">
                <strong>&quot;{subscription.name}&quot;</strong> aboneliğini
                silmek istediğinizden emin misiniz?
              </p>
              <div className="rounded-md bg-gray-50 p-3 text-sm">
                <div className="grid grid-cols-2 gap-2">
                  <span className="text-gray-600">Fiyat:</span>
                  <span className="font-medium">
                    {formatPrice(subscription.price, subscription.currency)}
                  </span>
                  <span className="text-gray-600">Döngü:</span>
                  <span className="font-medium">
                    {subscription.billingCycle === "monthly"
                      ? "Aylık"
                      : "Yıllık"}
                  </span>
                  <span className="text-gray-600">Durum:</span>
                  <span className="font-medium">
                    {subscription.isActive ? "Aktif" : "Pasif"}
                  </span>
                </div>
              </div>
              <p className="mt-2 text-sm text-red-600">
                Bu işlem geri alınamaz.
              </p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel} disabled={loading}>
            İptal
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={loading}
            className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
          >
            {loading ? "Siliniyor..." : "Sil"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
