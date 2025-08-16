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
import type { PaymentMethodFilters as PaymentMethodFiltersType } from "@/types";

import { SearchInput } from "./SearchInput";

interface PaymentMethodFiltersProps {
  searchQuery: string;
  filters: PaymentMethodFiltersType;
  onSearchChange: (value: string) => void;
  onFilterChange: (
    key: keyof PaymentMethodFiltersType,
    value: string | boolean | undefined
  ) => void;
  onClearFilters: () => void;
  disabled?: boolean;
}

// Ödeme yöntemi türü seçenekleri
const PAYMENT_METHOD_TYPE_OPTIONS = [
  { value: "credit_card", label: "Kredi Kartı" },
  { value: "debit_card", label: "Banka Kartı" },
  { value: "bank_account", label: "Banka Hesabı" },
] as const;

// Aktiflik durumu seçenekleri
const ACTIVE_STATUS_OPTIONS = [
  { value: "true", label: "Aktif" },
  { value: "false", label: "Pasif" },
] as const;

export const PaymentMethodFilters = ({
  searchQuery,
  filters,
  onSearchChange,
  onFilterChange,
  onClearFilters,
  disabled = false,
}: PaymentMethodFiltersProps) => {
  const hasActiveFilters =
    searchQuery ||
    Object.values(filters).some(value => value !== undefined && value !== null);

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

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Arama - Mobilde tam genişlik */}
          <div className="sm:col-span-2">
            <SearchInput
              value={searchQuery}
              onChange={onSearchChange}
              placeholder="Ödeme yöntemi adı ara..."
              disabled={disabled}
            />
          </div>

          {/* Tür */}
          <div>
            <Select
              value={filters.type || "all"}
              onValueChange={value =>
                onFilterChange("type", value === "all" ? undefined : value)
              }
              disabled={disabled}
            >
              <SelectTrigger>
                <SelectValue placeholder="Tür" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tümü</SelectItem>
                {PAYMENT_METHOD_TYPE_OPTIONS.map(option => (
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
      </CardContent>
    </Card>
  );
};
