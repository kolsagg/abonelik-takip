"use client";

import {
  MoreHorizontal,
  Edit,
  Trash2,
  ToggleLeft,
  Calendar,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SortButton } from "@/components/ui/sort-button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { SortField, SortConfig } from "@/hooks/useFilters";
import {
  Subscription,
  SubscriptionCategory,
  Currency,
  BillingCycle,
} from "@/types";

interface SubscriptionTableProps {
  subscriptions: Subscription[];
  sortConfig?: SortConfig;
  onEdit: (subscription: Subscription) => void;
  onDelete: (subscription: Subscription) => void;
  onToggleActive: (subscription: Subscription) => void;
  onSort?: (field: SortField) => void;
  loading?: boolean;
}

const CATEGORY_LABELS = {
  [SubscriptionCategory.ENTERTAINMENT]: "Eğlence",
  [SubscriptionCategory.BUSINESS]: "İş",
  [SubscriptionCategory.SERVICES]: "Hizmetler",
  [SubscriptionCategory.OTHER]: "Diğer",
} as const;

const CURRENCY_SYMBOLS = {
  [Currency.TRY]: "₺",
  [Currency.USD]: "$",
  [Currency.EUR]: "€",
} as const;

const BILLING_CYCLE_LABELS = {
  [BillingCycle.MONTHLY]: "Aylık",
  [BillingCycle.YEARLY]: "Yıllık",
} as const;

const getCategoryColor = (category: SubscriptionCategory) => {
  switch (category) {
    case SubscriptionCategory.ENTERTAINMENT:
      return "bg-purple-100 text-purple-800";
    case SubscriptionCategory.BUSINESS:
      return "bg-blue-100 text-blue-800";
    case SubscriptionCategory.SERVICES:
      return "bg-green-100 text-green-800";
    case SubscriptionCategory.OTHER:
      return "bg-gray-100 text-gray-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

const formatPrice = (price: number, currency: Currency) => {
  const symbol = CURRENCY_SYMBOLS[currency];
  return `${symbol}${price.toFixed(2)}`;
};

const formatDate = (date: Date) => {
  return new Date(date).toLocaleDateString("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

const getNextPaymentDate = (startDate: Date, billingCycle: BillingCycle) => {
  const start = new Date(startDate);
  const now = new Date();

  if (billingCycle === BillingCycle.MONTHLY) {
    const nextMonth = new Date(start);
    while (nextMonth < now) {
      nextMonth.setMonth(nextMonth.getMonth() + 1);
    }
    return nextMonth;
  } else {
    const nextYear = new Date(start);
    while (nextYear < now) {
      nextYear.setFullYear(nextYear.getFullYear() + 1);
    }
    return nextYear;
  }
};

export const SubscriptionTable = ({
  subscriptions,
  sortConfig,
  onEdit,
  onDelete,
  onToggleActive,
  onSort,
  loading = false,
}: SubscriptionTableProps) => {
  if (subscriptions.length === 0) {
    return (
      <div className="text-muted-foreground py-12 text-center">
        <div className="bg-muted mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
          <Calendar className="h-8 w-8" />
        </div>
        <h3 className="mb-2 text-lg font-medium">Abonelik bulunmuyor</h3>
        <p className="text-sm">
          Yeni abonelik ekleyerek harcamalarınızı takip etmeye başlayın
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Desktop Table */}
      <div className="hidden rounded-md border md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                {onSort ? (
                  <SortButton
                    isActive={sortConfig?.field === "name"}
                    direction={sortConfig?.direction || "asc"}
                    onClick={() => onSort("name")}
                  >
                    Abonelik
                  </SortButton>
                ) : (
                  "Abonelik"
                )}
              </TableHead>
              <TableHead>
                {onSort ? (
                  <SortButton
                    isActive={sortConfig?.field === "price"}
                    direction={sortConfig?.direction || "asc"}
                    onClick={() => onSort("price")}
                  >
                    Fiyat
                  </SortButton>
                ) : (
                  "Fiyat"
                )}
              </TableHead>
              <TableHead>
                {onSort ? (
                  <SortButton
                    isActive={sortConfig?.field === "category"}
                    direction={sortConfig?.direction || "asc"}
                    onClick={() => onSort("category")}
                  >
                    Kategori
                  </SortButton>
                ) : (
                  "Kategori"
                )}
              </TableHead>
              <TableHead>Döngü</TableHead>
              <TableHead>
                {onSort ? (
                  <SortButton
                    isActive={sortConfig?.field === "startDate"}
                    direction={sortConfig?.direction || "asc"}
                    onClick={() => onSort("startDate")}
                  >
                    Sonraki Ödeme
                  </SortButton>
                ) : (
                  "Sonraki Ödeme"
                )}
              </TableHead>
              <TableHead>Durum</TableHead>
              <TableHead className="w-[100px]">İşlemler</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {subscriptions.map(subscription => (
              <TableRow key={subscription.id}>
                <TableCell className="font-medium">
                  {subscription.name}
                </TableCell>
                <TableCell className="font-mono">
                  {formatPrice(subscription.price, subscription.currency)}
                </TableCell>
                <TableCell>
                  <Badge
                    variant="secondary"
                    className={getCategoryColor(subscription.category)}
                  >
                    {CATEGORY_LABELS[subscription.category]}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">
                    {BILLING_CYCLE_LABELS[subscription.billingCycle]}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm">
                  {subscription.isActive
                    ? formatDate(
                        getNextPaymentDate(
                          subscription.startDate,
                          subscription.billingCycle
                        )
                      )
                    : "-"}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={subscription.isActive ? "default" : "secondary"}
                    className={
                      subscription.isActive
                        ? "bg-green-100 text-green-800"
                        : "bg-gray-100 text-gray-600"
                    }
                  >
                    {subscription.isActive ? "Aktif" : "Pasif"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        className="h-8 w-8 p-0"
                        disabled={loading}
                      >
                        <span className="sr-only">Menüyü aç</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => onEdit(subscription)}
                        disabled={loading}
                      >
                        <Edit className="mr-2 h-4 w-4" />
                        Düzenle
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => onToggleActive(subscription)}
                        disabled={loading}
                      >
                        <ToggleLeft className="mr-2 h-4 w-4" />
                        {subscription.isActive ? "Pasif Yap" : "Aktif Yap"}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => onDelete(subscription)}
                        disabled={loading}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Sil
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-4 md:hidden">
        {subscriptions.map(subscription => (
          <div key={subscription.id} className="bg-card rounded-lg border p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="mb-2 leading-none font-medium">
                  {subscription.name}
                </h3>
                <div className="text-muted-foreground space-y-1 text-sm">
                  <div className="flex items-center justify-between">
                    <span>Fiyat:</span>
                    <span className="font-mono font-medium">
                      {formatPrice(subscription.price, subscription.currency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Kategori:</span>
                    <Badge
                      variant="secondary"
                      className={`${getCategoryColor(subscription.category)} text-xs`}
                    >
                      {CATEGORY_LABELS[subscription.category]}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Döngü:</span>
                    <Badge variant="outline" className="text-xs">
                      {BILLING_CYCLE_LABELS[subscription.billingCycle]}
                    </Badge>
                  </div>
                  {subscription.isActive && (
                    <div className="flex items-center justify-between">
                      <span>Sonraki:</span>
                      <span className="text-xs">
                        {formatDate(
                          getNextPaymentDate(
                            subscription.startDate,
                            subscription.billingCycle
                          )
                        )}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span>Durum:</span>
                    <Badge
                      variant={subscription.isActive ? "default" : "secondary"}
                      className={`text-xs ${
                        subscription.isActive
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {subscription.isActive ? "Aktif" : "Pasif"}
                    </Badge>
                  </div>
                </div>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="ml-2 h-8 w-8 p-0"
                    disabled={loading}
                  >
                    <span className="sr-only">Menüyü aç</span>
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onClick={() => onEdit(subscription)}
                    disabled={loading}
                  >
                    <Edit className="mr-2 h-4 w-4" />
                    Düzenle
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => onToggleActive(subscription)}
                    disabled={loading}
                  >
                    <ToggleLeft className="mr-2 h-4 w-4" />
                    {subscription.isActive ? "Pasif Yap" : "Aktif Yap"}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => onDelete(subscription)}
                    disabled={loading}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Sil
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};
