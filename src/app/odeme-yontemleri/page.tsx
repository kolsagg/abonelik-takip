"use client";

import { Wallet, Plus } from "lucide-react";
import { useState } from "react";

import { PaymentMethodFilters } from "@/components/filters";
import {
  PaymentMethodTable,
  PaymentMethodDialog,
  DeletePaymentMethodDialog,
} from "@/components/forms";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { usePaymentMethodFilters } from "@/hooks/useFilters";
import { usePaymentMethods } from "@/hooks/usePaymentMethods";
import {
  PaymentMethod,
  CreatePaymentMethodInput,
  UpdatePaymentMethodInput,
} from "@/types";

type DialogMode = "add" | "edit" | null;

export default function OdemeYontemleriPage() {
  const {
    state: { paymentMethods, loading, error },
    addPaymentMethod,
    updatePaymentMethod,
    deletePaymentMethod,
    togglePaymentMethodActive,
  } = usePaymentMethods();

  // Filtreleme ve sıralama
  const {
    searchQuery,
    filters,
    sortConfig,
    filteredAndSortedPaymentMethods,
    setSearchQuery,
    updateFilter,
    clearFilters,
    updateSort,
  } = usePaymentMethodFilters(paymentMethods);

  const [dialogMode, setDialogMode] = useState<DialogMode>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] =
    useState<PaymentMethod | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PaymentMethod | null>(null);
  const [submitLoading, setSubmitLoading] = useState(false);

  const handleAddClick = () => {
    setSelectedPaymentMethod(null);
    setDialogMode("add");
  };

  const handleEditClick = (paymentMethod: PaymentMethod) => {
    setSelectedPaymentMethod(paymentMethod);
    setDialogMode("edit");
  };

  const handleDeleteClick = (paymentMethod: PaymentMethod) => {
    setDeleteTarget(paymentMethod);
  };

  const handleToggleActive = async (paymentMethod: PaymentMethod) => {
    try {
      await togglePaymentMethodActive(paymentMethod.id);
    } catch (err) {
      console.error("Toggle aktif durumu hatası:", err);
    }
  };

  const handleDialogSubmit = async (
    data: CreatePaymentMethodInput | UpdatePaymentMethodInput
  ) => {
    setSubmitLoading(true);

    try {
      if (dialogMode === "add") {
        await addPaymentMethod(data as CreatePaymentMethodInput);
      } else if (dialogMode === "edit" && selectedPaymentMethod) {
        await updatePaymentMethod(data as UpdatePaymentMethodInput);
      }

      setDialogMode(null);
      setSelectedPaymentMethod(null);
    } catch (err) {
      console.error("Form submit hatası:", err);
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDialogClose = () => {
    if (!submitLoading) {
      setDialogMode(null);
      setSelectedPaymentMethod(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;

    try {
      await deletePaymentMethod(deleteTarget.id);
      setDeleteTarget(null);
    } catch (err) {
      console.error("Silme hatası:", err);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteTarget(null);
  };

  // İstatistikleri filtrelenmiş veriler üzerinden hesapla
  const activePaymentMethods = filteredAndSortedPaymentMethods.filter(
    (pm: PaymentMethod) => pm.isActive
  );
  const totalCount = filteredAndSortedPaymentMethods.length;
  const allActivePaymentMethods = paymentMethods.filter(
    (pm: PaymentMethod) => pm.isActive
  );

  return (
    <Container>
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Wallet className="text-primary h-8 w-8" />
            <div>
              <h1 className="text-3xl font-bold">Ödeme Yöntemleri</h1>
              <p className="text-muted-foreground">
                Ödeme yöntemlerinizi burada yönetebilirsiniz.
              </p>
            </div>
          </div>
          <Button onClick={handleAddClick} disabled={loading}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Ödeme Yöntemi
          </Button>
        </div>
      </div>

      {/* Filtreler */}
      <PaymentMethodFilters
        searchQuery={searchQuery}
        filters={filters}
        onSearchChange={setSearchQuery}
        onFilterChange={updateFilter}
        onClearFilters={clearFilters}
        disabled={loading}
      />

      {/* Stats Card */}
      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              {searchQuery || Object.values(filters).some(f => f)
                ? "Filtrelenmiş"
                : "Toplam"}{" "}
              Ödeme Yöntemi
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCount}</div>
            {(searchQuery || Object.values(filters).some(f => f)) && (
              <p className="text-muted-foreground text-xs">
                Toplam: {paymentMethods.length}
              </p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              {searchQuery || Object.values(filters).some(f => f)
                ? "Filtrelenmiş"
                : "Toplam"}{" "}
              Aktif
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {activePaymentMethods.length}
            </div>
            {(searchQuery || Object.values(filters).some(f => f)) && (
              <p className="text-muted-foreground text-xs">
                Toplam: {allActivePaymentMethods.length}
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Payment Methods Table */}
      <Card>
        <CardHeader>
          <CardTitle>Kayıtlı Ödeme Yöntemleri</CardTitle>
          <CardDescription>
            {paymentMethods.length === 0
              ? "Henüz ödeme yöntemi eklenmemiş. Yeni ödeme yöntemi eklemek için yukarıdaki butonu kullanın."
              : totalCount === 0 &&
                  (searchQuery || Object.values(filters).some(f => f))
                ? "Arama kriterlerinize uygun ödeme yöntemi bulunamadı. Filtreleri temizleyip tekrar deneyin."
                : `${searchQuery || Object.values(filters).some(f => f) ? "Filtrelenmiş: " : ""}${totalCount} ödeme yöntemi${totalCount !== paymentMethods.length ? ` (Toplam: ${paymentMethods.length})` : ""}, ${activePaymentMethods.length} tanesi aktif.`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-muted-foreground py-12 text-center">
              <div className="border-primary mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-t-transparent"></div>
              <p>Yükleniyor...</p>
            </div>
          ) : error ? (
            <div className="py-12 text-center text-red-600">
              <p>Hata: {error}</p>
            </div>
          ) : (
            <PaymentMethodTable
              paymentMethods={filteredAndSortedPaymentMethods}
              sortConfig={sortConfig}
              onEdit={handleEditClick}
              onDelete={handleDeleteClick}
              onToggleActive={handleToggleActive}
              onSort={updateSort}
              loading={loading}
            />
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <PaymentMethodDialog
        isOpen={dialogMode !== null}
        paymentMethod={selectedPaymentMethod || undefined}
        onSubmit={handleDialogSubmit}
        onClose={handleDialogClose}
        loading={submitLoading}
        error={error}
      />

      {/* Delete Confirmation Dialog */}
      <DeletePaymentMethodDialog
        isOpen={!!deleteTarget}
        paymentMethod={deleteTarget}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        loading={loading}
      />
    </Container>
  );
}
