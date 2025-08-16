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
  PaymentMethod,
  PaymentMethodType,
  CreatePaymentMethodInput,
  UpdatePaymentMethodInput,
} from "@/types";

interface PaymentMethodFormProps {
  paymentMethod?: PaymentMethod;
  onSubmit: (data: CreatePaymentMethodInput | UpdatePaymentMethodInput) => void;
  onCancel: () => void;
  loading?: boolean;
  error?: string | null;
}

const PAYMENT_METHOD_TYPE_LABELS = {
  [PaymentMethodType.CREDIT_CARD]: "Kredi Kartı",
  [PaymentMethodType.DEBIT_CARD]: "Banka Kartı",
  [PaymentMethodType.BANK_ACCOUNT]: "Banka Hesabı",
} as const;

export const PaymentMethodForm = ({
  paymentMethod,
  onSubmit,
  onCancel,
  loading = false,
  error,
}: PaymentMethodFormProps) => {
  const [formData, setFormData] = useState({
    name: paymentMethod?.name || "",
    type: paymentMethod?.type || PaymentMethodType.CREDIT_CARD,
    isActive: paymentMethod?.isActive ?? true,
  });

  const [validationErrors, setValidationErrors] = useState<{
    name?: string;
    type?: string;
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
      errors.name = "Ödeme yöntemi adı gerekli";
    } else {
      const sanitizedName = secureFormInput.text(formData.name, 100);
      if (sanitizedName !== formData.name.trim()) {
        errors.name =
          "Ödeme yöntemi adında güvenli olmayan karakterler tespit edildi";
      } else if (sanitizedName.length < 2) {
        errors.name = "Ödeme yöntemi adı en az 2 karakter olmalı";
      } else if (sanitizedName.length > 100) {
        errors.name = "Ödeme yöntemi adı 100 karakterden uzun olamaz";
      }
      // Güvenli değeri form data'ya geri ata
      formData.name = sanitizedName;
    }

    if (!formData.type) {
      errors.type = "Ödeme yöntemi türü gerekli";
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
      type: formData.type,
      isActive: formData.isActive,
    };

    onSubmit(submitData);
  };

  const handleInputChange = (field: string, value: string | boolean) => {
    let sanitizedValue = value;

    // String değerler için güvenlik kontrolleri
    if (typeof value === "string") {
      // Field-aware hassas veri kontrolü - Ödeme yöntemi için daha sıkı!
      if (!sensitiveDataDetector.isValueSafeForField(value, field)) {
        const sensitiveCheck = sensitiveDataDetector.detectInString(
          value,
          field
        );
        console.error(
          `🚨 SENSITIVE DATA DETECTED in payment method ${field}:`,
          sensitiveCheck.types
        );
        setValidationErrors(prev => ({
          ...prev,
          [field]:
            "HASSAS VERİ TESPİT EDİLDİ! Gerçek kart numarası, CVV, şifre yazmayın! Sadece kart/hesap adı yazın.",
        }));
        return; // Hassas veri girişini engelle
      }

      switch (field) {
        case "name":
          sanitizedValue = secureFormInput.text(value, 100);
          // Ek kontrol: name alanında kart numarası kontrolü
          if (/\d{13,19}/.test(sanitizedValue)) {
            setValidationErrors(prev => ({
              ...prev,
              [field]:
                "Kart numarası yazmayın! Sadece kart/hesap ismini yazın (örn: 'Ana Kredi Kartı')",
            }));
            return;
          }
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

  const isEditing = !!paymentMethod;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* CSRF Token - Gizli input */}
      <input type="hidden" name="csrf_token" value={csrfToken} readOnly />
      <div className="space-y-2">
        <Label htmlFor="name">Ödeme Yöntemi Adı *</Label>
        <Input
          id="name"
          type="text"
          value={formData.name}
          onChange={e => handleInputChange("name", e.target.value)}
          placeholder="Örn: Garanti Kredi Kartı, İş Bankası Hesabı"
          disabled={loading}
          className={validationErrors.name ? "border-red-500" : ""}
        />
        {validationErrors.name && (
          <p className="text-sm text-red-500">{validationErrors.name}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="type">Ödeme Yöntemi Türü *</Label>
        <Select
          value={formData.type}
          onValueChange={value =>
            handleInputChange("type", value as PaymentMethodType)
          }
          disabled={loading}
        >
          <SelectTrigger
            className={validationErrors.type ? "border-red-500" : ""}
          >
            <SelectValue placeholder="Tür seçiniz" />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(PAYMENT_METHOD_TYPE_LABELS).map(
              ([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              )
            )}
          </SelectContent>
        </Select>
        {validationErrors.type && (
          <p className="text-sm text-red-500">{validationErrors.type}</p>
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
