"use client";

import { useState, useEffect } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { sensitiveDataDetector } from "@/lib/privacy";
import { secureFormInput, csrfProtection } from "@/lib/security";
import {
  Subscription,
  CreateSubscriptionInput,
  UpdateSubscriptionInput,
  SubscriptionCategory,
  Currency,
  BillingCycle,
  PaymentMethod,
} from "@/types";

interface SubscriptionFormProps {
  subscription?: Subscription;
  paymentMethods: PaymentMethod[];
  onSubmit: (data: CreateSubscriptionInput | UpdateSubscriptionInput) => void;
  onCancel: () => void;
  loading?: boolean;
  error?: string | null;
}

const CATEGORY_LABELS = {
  [SubscriptionCategory.ENTERTAINMENT]: "Eğlence",
  [SubscriptionCategory.BUSINESS]: "İş",
  [SubscriptionCategory.SERVICES]: "Hizmetler",
  [SubscriptionCategory.OTHER]: "Diğer",
} as const;

const CURRENCY_LABELS = {
  [Currency.TRY]: "TRY (₺)",
  [Currency.USD]: "USD ($)",
  [Currency.EUR]: "EUR (€)",
} as const;

const BILLING_CYCLE_LABELS = {
  [BillingCycle.MONTHLY]: "Aylık",
  [BillingCycle.YEARLY]: "Yıllık",
} as const;

export const SubscriptionForm = ({
  subscription,
  paymentMethods,
  onSubmit,
  onCancel,
  loading = false,
  error,
}: SubscriptionFormProps) => {
  const [formData, setFormData] = useState({
    name: subscription?.name || "",
    price: subscription?.price?.toString() || "",
    currency: subscription?.currency || Currency.TRY,
    billingCycle: subscription?.billingCycle || BillingCycle.MONTHLY,
    startDate: subscription?.startDate
      ? new Date(subscription.startDate).toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0],
    category: subscription?.category || SubscriptionCategory.OTHER,
    paymentMethodId: subscription?.paymentMethodId || "",
    isActive: subscription?.isActive ?? true,
  });

  const [validationErrors, setValidationErrors] = useState<{
    name?: string;
    price?: string;
    paymentMethodId?: string;
    startDate?: string;
  }>({});

  // CSRF koruması için token state
  const [csrfToken, setCsrfToken] = useState<string>("");

  // CSRF token'ı form yüklendiğinde oluştur
  useEffect(() => {
    const token = csrfProtection.generateToken();
    csrfProtection.setToken(token);
    setCsrfToken(token);
  }, []);

  const validateForm = () => {
    const errors: typeof validationErrors = {};

    // CSRF token doğrulama
    if (!csrfProtection.validateToken(csrfToken)) {
      console.error("CSRF token validation failed");
      errors.name = "Güvenlik hatası. Sayfayı yenileyip tekrar deneyin.";
      return false;
    }

    // Name validation (güvenlik kontrolleri ile)
    if (!formData.name.trim()) {
      errors.name = "Abonelik adı gerekli";
    } else {
      const sanitizedName = secureFormInput.text(formData.name, 100);
      if (sanitizedName !== formData.name.trim()) {
        errors.name =
          "Abonelik adında güvenli olmayan karakterler tespit edildi";
      } else if (sanitizedName.length < 2) {
        errors.name = "Abonelik adı en az 2 karakter olmalı";
      } else if (sanitizedName.length > 100) {
        errors.name = "Abonelik adı 100 karakterden uzun olamaz";
      }
      // Güvenli değeri form data'ya geri ata
      formData.name = sanitizedName;
    }

    // Price validation (güvenlik kontrolleri ile)
    if (!formData.price.trim()) {
      errors.price = "Fiyat gerekli";
    } else {
      // Güvenli number parsing
      const priceNum = secureFormInput.number(formData.price, 0, 10000);
      if (priceNum === 0 && formData.price.trim() !== "0") {
        errors.price = "Geçersiz fiyat formatı";
      } else if (priceNum <= 0) {
        errors.price = "Fiyat pozitif bir sayı olmalı";
      } else if (priceNum > 10000) {
        errors.price = "Fiyat çok yüksek (maksimum 10,000)";
      }
      // Güvenli değeri form data'ya geri ata
      formData.price = priceNum.toString();
    }

    // Payment method validation
    if (!formData.paymentMethodId) {
      errors.paymentMethodId = "Ödeme yöntemi seçimi gerekli";
    }

    // Date validation
    if (!formData.startDate) {
      errors.startDate = "Başlangıç tarihi gerekli";
    } else {
      const selectedDate = new Date(formData.startDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (selectedDate < new Date("2020-01-01")) {
        errors.startDate = "Geçersiz tarih";
      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const submitData = {
      name: formData.name.trim(),
      price: parseFloat(formData.price),
      currency: formData.currency,
      billingCycle: formData.billingCycle,
      startDate: new Date(formData.startDate),
      category: formData.category,
      paymentMethodId: formData.paymentMethodId,
      isActive: formData.isActive,
    };

    onSubmit(submitData);
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    let sanitizedValue = value;

    // String değerler için güvenlik kontrolleri
    if (typeof value === "string") {
      // Field-aware hassas veri kontrolü
      if (!sensitiveDataDetector.isValueSafeForField(value, field)) {
        const sensitiveCheck = sensitiveDataDetector.detectInString(
          value,
          field
        );
        console.error(
          `🚨 SENSITIVE DATA DETECTED in ${field}:`,
          sensitiveCheck.types
        );
        setValidationErrors(prev => ({
          ...prev,
          [field]:
            "Hassas veri giremezsiniz. Gerçek kart numarası, şifre vb. yazmayın!",
        }));
        return; // Hassas veri girişini engelle
      }

      switch (field) {
        case "name":
          sanitizedValue = secureFormInput.text(value, 100);
          break;
        case "price":
          // Number input için özel kontrol
          sanitizedValue = value.replace(/[^0-9.,]/g, ""); // Sadece sayı ve noktalı virgül
          break;
        default:
          sanitizedValue = secureFormInput.text(value, 200);
      }

      // Eğer sanitizasyon değiştirdiyse kullanıcıya bildir
      if (sanitizedValue !== value && value.length > 0) {
        console.warn(`Input sanitized for field ${field}`);
      }
    }

    setFormData(prev => ({ ...prev, [field]: sanitizedValue }));

    // Clear validation error for this field
    if (validationErrors[field as keyof typeof validationErrors]) {
      setValidationErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const isEditing = !!subscription;
  const activePaymentMethods = paymentMethods.filter(pm => pm.isActive);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* CSRF Token - Gizli input */}
      <input type="hidden" name="csrf_token" value={csrfToken} readOnly />
      <div className="space-y-2">
        <Label htmlFor="name">Abonelik Adı *</Label>
        <Input
          id="name"
          type="text"
          value={formData.name}
          onChange={e => handleInputChange("name", e.target.value)}
          placeholder="Örn: Netflix, Spotify, Office 365"
          disabled={loading}
          className={validationErrors.name ? "border-red-500" : ""}
        />
        {validationErrors.name && (
          <p className="text-sm text-red-500">{validationErrors.name}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="price">Fiyat *</Label>
          <Input
            id="price"
            type="number"
            step="0.01"
            min="0"
            value={formData.price}
            onChange={e => handleInputChange("price", e.target.value)}
            placeholder="0.00"
            disabled={loading}
            className={validationErrors.price ? "border-red-500" : ""}
          />
          {validationErrors.price && (
            <p className="text-sm text-red-500">{validationErrors.price}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="currency">Para Birimi *</Label>
          <Select
            value={formData.currency}
            onValueChange={value =>
              handleInputChange("currency", value as Currency)
            }
            disabled={loading}
          >
            <SelectTrigger>
              <SelectValue placeholder="Para birimi seçiniz" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(CURRENCY_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="billingCycle">Fatura Döngüsü *</Label>
          <Select
            value={formData.billingCycle}
            onValueChange={value =>
              handleInputChange("billingCycle", value as BillingCycle)
            }
            disabled={loading}
          >
            <SelectTrigger>
              <SelectValue placeholder="Döngü seçiniz" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(BILLING_CYCLE_LABELS).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="startDate">Başlangıç Tarihi *</Label>
          <Input
            id="startDate"
            type="date"
            value={formData.startDate}
            onChange={e => handleInputChange("startDate", e.target.value)}
            disabled={loading}
            className={validationErrors.startDate ? "border-red-500" : ""}
          />
          {validationErrors.startDate && (
            <p className="text-sm text-red-500">{validationErrors.startDate}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="category">Kategori *</Label>
        <Select
          value={formData.category}
          onValueChange={value =>
            handleInputChange("category", value as SubscriptionCategory)
          }
          disabled={loading}
        >
          <SelectTrigger>
            <SelectValue placeholder="Kategori seçiniz" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="paymentMethodId">Ödeme Yöntemi *</Label>
        <Select
          value={formData.paymentMethodId}
          onValueChange={value => handleInputChange("paymentMethodId", value)}
          disabled={loading || activePaymentMethods.length === 0}
        >
          <SelectTrigger
            className={validationErrors.paymentMethodId ? "border-red-500" : ""}
          >
            <SelectValue placeholder="Ödeme yöntemi seçiniz" />
          </SelectTrigger>
          <SelectContent>
            {activePaymentMethods.map(pm => (
              <SelectItem key={pm.id} value={pm.id}>
                {pm.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {validationErrors.paymentMethodId && (
          <p className="text-sm text-red-500">
            {validationErrors.paymentMethodId}
          </p>
        )}
        {activePaymentMethods.length === 0 && (
          <p className="text-sm text-yellow-600">
            Önce aktif bir ödeme yöntemi eklemelisiniz.
          </p>
        )}
      </div>

      <div className="flex items-center space-x-2">
        <input
          id="isActive"
          type="checkbox"
          checked={formData.isActive}
          onChange={e => handleInputChange("isActive", e.target.checked)}
          disabled={loading}
          className="text-primary focus:ring-primary h-4 w-4 rounded border-gray-300"
        />
        <Label htmlFor="isActive" className="text-sm font-medium">
          Aktif
        </Label>
      </div>

      {error && (
        <div className="rounded-md border border-red-300 bg-red-100 p-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="flex justify-end space-x-2 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={loading}
        >
          İptal
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? "Kaydediliyor..." : isEditing ? "Güncelle" : "Ekle"}
        </Button>
      </div>
    </form>
  );
};
