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
import { PaymentMethod } from "@/types";

interface DeletePaymentMethodDialogProps {
  isOpen: boolean;
  paymentMethod: PaymentMethod | null;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}

export const DeletePaymentMethodDialog = ({
  isOpen,
  paymentMethod,
  onConfirm,
  onCancel,
  loading = false,
}: DeletePaymentMethodDialogProps) => {
  if (!paymentMethod) {
    return null;
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={onCancel}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Ödeme Yöntemini Sil</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-2">
              <p>
                <strong>{paymentMethod.name}</strong> adlı ödeme yöntemini
                silmek istediğinizden emin misiniz?
              </p>
              <p className="text-muted-foreground text-sm">
                Bu işlem geri alınamaz. Ödeme yöntemi kalıcı olarak
                silinecektir.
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
            className="bg-red-600 text-white hover:bg-red-700"
          >
            {loading ? "Siliniyor..." : "Evet, Sil"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
