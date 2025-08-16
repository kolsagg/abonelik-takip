"use client";

import { CreditCard, Plus } from "lucide-react";
import { useState } from "react";

import { SubscriptionFilters } from "@/components/filters";
import {
  SubscriptionTable,
  SubscriptionDialog,
  DeleteSubscriptionDialog,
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
import { useSubscriptionFilters } from "@/hooks/useFilters";
import { usePaymentMethods } from "@/hooks/usePaymentMethods";
import { useSubscriptions } from "@/hooks/useSubscriptions";
import {
  Subscription,
  CreateSubscriptionInput,
  UpdateSubscriptionInput,
} from "@/types";

type DialogMode = "add" | "edit" | null;

export default function AboneliklerPage() {
  const {
    state: { subscriptions, loading, error },
    addSubscription,
    updateSubscription,
    deleteSubscription,
    toggleSubscriptionActive,
  } = useSubscriptions();

  const {
    state: { paymentMethods },
  } = usePaymentMethods();

  // Filtreleme ve sıralama
  const {
    searchQuery,
    filters,
    sortConfig,
    filteredAndSortedSubscriptions,
    setSearchQuery,
    updateFilter,
    clearFilters,
    updateSort,
  } = useSubscriptionFilters(subscriptions);

  const [dialogMode, setDialogMode] = useState<DialogMode>(null);
  const [selectedSubscription, setSelectedSubscription] =
    useState<Subscription | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Subscription | null>(null);
  const [submitLoading, setSubmitLoading] = useState(false);

  const handleAddClick = () => {
    setSelectedSubscription(null);
    setDialogMode("add");
  };

  const handleEditClick = (subscription: Subscription) => {
    setSelectedSubscription(subscription);
    setDialogMode("edit");
  };

  const handleDeleteClick = (subscription: Subscription) => {
    setDeleteTarget(subscription);
  };

  const handleToggleActive = async (subscription: Subscription) => {
    try {
      await toggleSubscriptionActive(subscription.id);
    } catch (err) {
      console.error("Toggle aktif durumu hatası:", err);
    }
  };

  const handleDialogSubmit = async (
    data: CreateSubscriptionInput | UpdateSubscriptionInput
  ) => {
    setSubmitLoading(true);

    try {
      if (dialogMode === "add") {
        await addSubscription(data as CreateSubscriptionInput);
      } else if (dialogMode === "edit" && selectedSubscription) {
        await updateSubscription(data as UpdateSubscriptionInput);
      }

      setDialogMode(null);
      setSelectedSubscription(null);
    } catch (err) {
      console.error("Form submit hatası:", err);
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDialogClose = () => {
    if (!submitLoading) {
      setDialogMode(null);
      setSelectedSubscription(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;

    try {
      await deleteSubscription(deleteTarget.id);
      setDeleteTarget(null);
    } catch (err) {
      console.error("Silme hatası:", err);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteTarget(null);
  };

  // İstatistikleri filtrelenmiş veriler üzerinden hesapla
  const activeSubscriptions = filteredAndSortedSubscriptions.filter(
    sub => sub.isActive
  );
  const totalCount = filteredAndSortedSubscriptions.length;
  const allActiveSubscriptions = subscriptions.filter(sub => sub.isActive);

  // Calculate total monthly cost (tüm aktif abonelikler için)
  const totalMonthlyCost = allActiveSubscriptions.reduce((total, sub) => {
    const monthlyCost =
      sub.billingCycle === "yearly" ? sub.price / 12 : sub.price;

    // Convert to TRY for calculation (simple approximation)
    const multiplier =
      sub.currency === "USD" ? 40.83 : sub.currency === "EUR" ? 47.72 : 1;
    return total + monthlyCost * multiplier;
  }, 0);

  // Filtrelenmiş aktif abonelik sayısı
  const filteredActiveMonthlyCost = activeSubscriptions.reduce((total, sub) => {
    const monthlyCost =
      sub.billingCycle === "yearly" ? sub.price / 12 : sub.price;

    // Convert to TRY for calculation (simple approximation)
    const multiplier =
      sub.currency === "USD" ? 40.83 : sub.currency === "EUR" ? 47.72 : 1;
    return total + monthlyCost * multiplier;
  }, 0);

  return (
    <Container>
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <CreditCard className="text-primary h-8 w-8" />
            <div>
              <h1 className="text-3xl font-bold">Abonelik Yönetimi</h1>
              <p className="text-muted-foreground">
                Aboneliklerinizi burada yönetebilirsiniz.
              </p>
            </div>
          </div>
          <Button onClick={handleAddClick} disabled={loading}>
            <Plus className="mr-2 h-4 w-4" />
            Yeni Abonelik
          </Button>
        </div>
      </div>

      {/* Filtreler */}
      <SubscriptionFilters
        searchQuery={searchQuery}
        filters={filters}
        paymentMethods={paymentMethods}
        onSearchChange={setSearchQuery}
        onFilterChange={updateFilter}
        onClearFilters={clearFilters}
        disabled={loading}
      />

      {/* Stats Cards */}
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              {searchQuery || Object.values(filters).some(f => f)
                ? "Filtrelenmiş"
                : "Toplam"}{" "}
              Abonelik
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCount}</div>
            {(searchQuery || Object.values(filters).some(f => f)) && (
              <p className="text-muted-foreground text-xs">
                Toplam: {subscriptions.length}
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
              {activeSubscriptions.length}
            </div>
            {(searchQuery || Object.values(filters).some(f => f)) && (
              <p className="text-muted-foreground text-xs">
                Toplam: {allActiveSubscriptions.length}
              </p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">
              Aylık Toplam Maliyet
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              ₺{totalMonthlyCost.toFixed(2)}
            </div>
            {(searchQuery || Object.values(filters).some(f => f)) &&
              filteredActiveMonthlyCost !== totalMonthlyCost && (
                <p className="text-muted-foreground text-xs">
                  Filtrelenmiş: ₺{filteredActiveMonthlyCost.toFixed(2)}
                </p>
              )}
          </CardContent>
        </Card>
      </div>

      {/* Subscriptions Table */}
      <Card>
        <CardHeader>
          <CardTitle>Kayıtlı Abonelikler</CardTitle>
          <CardDescription>
            {subscriptions.length === 0
              ? "Henüz abonelik eklenmemiş. Yeni abonelik eklemek için yukarıdaki butonu kullanın."
              : totalCount === 0 &&
                  (searchQuery || Object.values(filters).some(f => f))
                ? "Arama kriterlerinize uygun abonelik bulunamadı. Filtreleri temizleyip tekrar deneyin."
                : `${searchQuery || Object.values(filters).some(f => f) ? "Filtrelenmiş: " : ""}${totalCount} abonelik${totalCount !== subscriptions.length ? ` (Toplam: ${subscriptions.length})` : ""}, ${activeSubscriptions.length} tanesi aktif.`}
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
            <SubscriptionTable
              subscriptions={filteredAndSortedSubscriptions}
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
      <SubscriptionDialog
        isOpen={dialogMode !== null}
        subscription={selectedSubscription || undefined}
        paymentMethods={paymentMethods}
        onSubmit={handleDialogSubmit}
        onClose={handleDialogClose}
        loading={submitLoading}
        error={error}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteSubscriptionDialog
        isOpen={!!deleteTarget}
        subscription={deleteTarget}
        onConfirm={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        loading={loading}
      />
    </Container>
  );
}
