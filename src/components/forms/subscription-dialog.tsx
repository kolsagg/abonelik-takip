"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Subscription,
  CreateSubscriptionInput,
  UpdateSubscriptionInput,
  PaymentMethod,
} from "@/types";

import { SubscriptionForm } from "./subscription-form";

interface SubscriptionDialogProps {
  isOpen: boolean;
  subscription?: Subscription;
  paymentMethods: PaymentMethod[];
  onSubmit: (data: CreateSubscriptionInput | UpdateSubscriptionInput) => void;
  onClose: () => void;
  loading?: boolean;
  error?: string | null;
}

export const SubscriptionDialog = ({
  isOpen,
  subscription,
  paymentMethods,
  onSubmit,
  onClose,
  loading = false,
  error,
}: SubscriptionDialogProps) => {
  const isEditing = !!subscription;

  const title = isEditing ? "Aboneliği Düzenle" : "Yeni Abonelik Ekle";
  const description = isEditing
    ? "Abonelik bilgilerini güncelleyin."
    : "Yeni bir abonelik ekleyin.";

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <SubscriptionForm
          subscription={subscription}
          paymentMethods={paymentMethods}
          onSubmit={onSubmit}
          onCancel={onClose}
          loading={loading}
          error={error}
        />
      </DialogContent>
    </Dialog>
  );
};
