"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  PaymentMethod,
  CreatePaymentMethodInput,
  UpdatePaymentMethodInput,
} from "@/types";

import { PaymentMethodForm } from "./payment-method-form";

interface PaymentMethodDialogProps {
  isOpen: boolean;
  paymentMethod?: PaymentMethod;
  onSubmit: (data: CreatePaymentMethodInput | UpdatePaymentMethodInput) => void;
  onClose: () => void;
  loading?: boolean;
  error?: string | null;
}

export const PaymentMethodDialog = ({
  isOpen,
  paymentMethod,
  onSubmit,
  onClose,
  loading = false,
  error,
}: PaymentMethodDialogProps) => {
  const isEditing = !!paymentMethod;

  const title = isEditing
    ? "Ödeme Yöntemini Düzenle"
    : "Yeni Ödeme Yöntemi Ekle";
  const description = isEditing
    ? "Ödeme yöntemi bilgilerini güncelleyin."
    : "Yeni bir ödeme yöntemi ekleyin.";

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <PaymentMethodForm
          paymentMethod={paymentMethod}
          onSubmit={onSubmit}
          onCancel={onClose}
          loading={loading}
          error={error}
        />
      </DialogContent>
    </Dialog>
  );
};
