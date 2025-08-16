"use client";

import { Filter, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  SubscriptionFilters as SubscriptionFiltersType,
  PaymentMethod,
} from "@/types";

import { SearchInput } from "./SearchInput";

interface SubscriptionFiltersProps {
  searchQuery: string;
  filters: SubscriptionFiltersType;
  paymentMethods: PaymentMethod[];
  onSearchChange: (value: string) => void;
  onFilterChange: (
    key: keyof SubscriptionFiltersType,
    value: string | boolean | undefined
  ) => void;
  onClearFilters: () => void;
  disabled?: boolean;
}

// Kategori seçenekleri
const CATEGORY_OPTIONS = [
  { value: "Entertainment", label: "Eğlence" },
  { value: "Business", label: "İş" },
  { value: "Services", label: "Hizmetler" },
  { value: "Other", label: "Diğer" },
] as const;

// Para birimi seçenekleri
const CURRENCY_OPTIONS = [
  { value: "TRY", label: "₺ Türk Lirası" },
  { value: "USD", label: "$ Amerikan Doları" },
  { value: "EUR", label: "€ Euro" },
] as const;

// Fatura döngüsü seçenekleri
const BILLING_CYCLE_OPTIONS = [
  { value: "monthly", label: "Aylık" },
  { value: "yearly", label: "Yıllık" },
] as const;

// Aktiflik durumu seçenekleri
const ACTIVE_STATUS_OPTIONS = [
  { value: "true", label: "Aktif" },
  { value: "false", label: "Pasif" },
] as const;

export const SubscriptionFilters = ({
  searchQuery,
  filters,
  paymentMethods,
  onSearchChange,
  onFilterChange,
  onClearFilters,
  disabled = false,
}: SubscriptionFiltersProps) => {
  const hasActiveFilters =
    searchQuery ||
    Object.values(filters).some(value => value !== undefined && value !== null);

  const activePaymentMethods = paymentMethods.filter(pm => pm.isActive);

  return (
    <Card className="mb-6">
      <CardContent className="pt-6">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
          <div className="flex items-center gap-3">
            <Filter className="text-muted-foreground h-4 w-4" />
            <h3 className="text-sm font-medium">Filtreler ve Arama</h3>
          </div>
          {hasActiveFilters && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClearFilters}
              disabled={disabled}
              className="self-start sm:ml-auto"
            >
              <RotateCcw className="mr-2 h-3 w-3" />
              Temizle
            </Button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {/* Arama - Mobilde tam genişlik, diğerlerinde 2 sütun */}
          <div className="sm:col-span-2">
            <SearchInput
              value={searchQuery}
              onChange={onSearchChange}
              placeholder="Abonelik adı ara..."
              disabled={disabled}
            />
          </div>

          {/* Kategori */}
          <div>
            <Select
              value={filters.category || "all"}
              onValueChange={value =>
                onFilterChange("category", value === "all" ? undefined : value)
              }
              disabled={disabled}
            >
              <SelectTrigger>
                <SelectValue placeholder="Kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tümü</SelectItem>
                {CATEGORY_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Para Birimi */}
          <div>
            <Select
              value={filters.currency || "all"}
              onValueChange={value =>
                onFilterChange("currency", value === "all" ? undefined : value)
              }
              disabled={disabled}
            >
              <SelectTrigger>
                <SelectValue placeholder="Para Birimi" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tümü</SelectItem>
                {CURRENCY_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Fatura Döngüsü */}
          <div>
            <Select
              value={filters.billingCycle || "all"}
              onValueChange={value =>
                onFilterChange(
                  "billingCycle",
                  value === "all" ? undefined : value
                )
              }
              disabled={disabled}
            >
              <SelectTrigger>
                <SelectValue placeholder="Fatura Döngüsü" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tümü</SelectItem>
                {BILLING_CYCLE_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Aktiflik Durumu */}
          <div>
            <Select
              value={
                filters.isActive !== undefined
                  ? filters.isActive.toString()
                  : "all"
              }
              onValueChange={value =>
                onFilterChange(
                  "isActive",
                  value === "all" ? undefined : value === "true"
                )
              }
              disabled={disabled}
            >
              <SelectTrigger>
                <SelectValue placeholder="Durum" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tümü</SelectItem>
                {ACTIVE_STATUS_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Ödeme Yöntemi (İkinci satır) - Mobilde responsive */}
        {activePaymentMethods.length > 0 && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="sm:col-span-1">
              <Select
                value={filters.paymentMethodId || "all"}
                onValueChange={value =>
                  onFilterChange(
                    "paymentMethodId",
                    value === "all" ? undefined : value
                  )
                }
                disabled={disabled}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Ödeme Yöntemi" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tümü</SelectItem>
                  {activePaymentMethods.map(pm => (
                    <SelectItem key={pm.id} value={pm.id}>
                      {pm.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
