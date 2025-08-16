"use client";

import { MoreHorizontal, Edit, Trash2, ToggleLeft, Wallet } from "lucide-react";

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
import { PaymentMethod, PaymentMethodType } from "@/types";

interface PaymentMethodTableProps {
  paymentMethods: PaymentMethod[];
  sortConfig?: SortConfig;
  onEdit: (paymentMethod: PaymentMethod) => void;
  onDelete: (paymentMethod: PaymentMethod) => void;
  onToggleActive: (paymentMethod: PaymentMethod) => void;
  onSort?: (field: SortField) => void;
  loading?: boolean;
}

const PAYMENT_METHOD_TYPE_LABELS = {
  [PaymentMethodType.CREDIT_CARD]: "Kredi Kartı",
  [PaymentMethodType.DEBIT_CARD]: "Banka Kartı",
  [PaymentMethodType.BANK_ACCOUNT]: "Banka Hesabı",
} as const;

const getTypeColor = (type: PaymentMethodType) => {
  switch (type) {
    case PaymentMethodType.CREDIT_CARD:
      return "bg-blue-100 text-blue-800";
    case PaymentMethodType.DEBIT_CARD:
      return "bg-green-100 text-green-800";
    case PaymentMethodType.BANK_ACCOUNT:
      return "bg-orange-100 text-orange-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

export const PaymentMethodTable = ({
  paymentMethods,
  sortConfig,
  onEdit,
  onDelete,
  onToggleActive,
  onSort,
  loading = false,
}: PaymentMethodTableProps) => {
  if (paymentMethods.length === 0) {
    return (
      <div className="text-muted-foreground py-12 text-center">
        <div className="bg-muted mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full">
          <Wallet className="h-8 w-8" />
        </div>
        <h3 className="mb-2 text-lg font-medium">Ödeme yöntemi bulunmuyor</h3>
        <p className="text-sm">
          Kart veya hesap bilgilerinizi ekleyerek başlayın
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
                    Ad
                  </SortButton>
                ) : (
                  "Ad"
                )}
              </TableHead>
              <TableHead>
                {onSort ? (
                  <SortButton
                    isActive={sortConfig?.field === "type"}
                    direction={sortConfig?.direction || "asc"}
                    onClick={() => onSort("type")}
                  >
                    Tür
                  </SortButton>
                ) : (
                  "Tür"
                )}
              </TableHead>
              <TableHead>Durum</TableHead>
              <TableHead className="w-[100px]">İşlemler</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paymentMethods.map(paymentMethod => (
              <TableRow key={paymentMethod.id}>
                <TableCell className="font-medium">
                  {paymentMethod.name}
                </TableCell>
                <TableCell>
                  <Badge
                    variant="secondary"
                    className={getTypeColor(paymentMethod.type)}
                  >
                    {PAYMENT_METHOD_TYPE_LABELS[paymentMethod.type]}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge
                    variant={paymentMethod.isActive ? "default" : "secondary"}
                    className={
                      paymentMethod.isActive
                        ? "bg-green-100 text-green-800"
                        : "bg-gray-100 text-gray-600"
                    }
                  >
                    {paymentMethod.isActive ? "Aktif" : "Pasif"}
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
                        onClick={() => onEdit(paymentMethod)}
                        disabled={loading}
                      >
                        <Edit className="mr-2 h-4 w-4" />
                        Düzenle
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => onToggleActive(paymentMethod)}
                        disabled={loading}
                      >
                        <ToggleLeft className="mr-2 h-4 w-4" />
                        {paymentMethod.isActive ? "Pasif Yap" : "Aktif Yap"}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => onDelete(paymentMethod)}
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
        {paymentMethods.map(paymentMethod => (
          <div key={paymentMethod.id} className="bg-card rounded-lg border p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="mb-2 leading-none font-medium">
                  {paymentMethod.name}
                </h3>
                <div className="text-muted-foreground space-y-1 text-sm">
                  <div className="flex items-center justify-between">
                    <span>Tür:</span>
                    <Badge
                      variant="secondary"
                      className={`${getTypeColor(paymentMethod.type)} text-xs`}
                    >
                      {PAYMENT_METHOD_TYPE_LABELS[paymentMethod.type]}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Durum:</span>
                    <Badge
                      variant={paymentMethod.isActive ? "default" : "secondary"}
                      className={`text-xs ${
                        paymentMethod.isActive
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {paymentMethod.isActive ? "Aktif" : "Pasif"}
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
                    onClick={() => onEdit(paymentMethod)}
                    disabled={loading}
                  >
                    <Edit className="mr-2 h-4 w-4" />
                    Düzenle
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => onToggleActive(paymentMethod)}
                    disabled={loading}
                  >
                    <ToggleLeft className="mr-2 h-4 w-4" />
                    {paymentMethod.isActive ? "Pasif Yap" : "Aktif Yap"}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => onDelete(paymentMethod)}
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
