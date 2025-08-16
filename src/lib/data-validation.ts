"use client";

import {
  SubscriptionCategory,
  Currency,
  BillingCycle,
  PaymentMethodType,
} from "@/types";

/**
 * Validation result levels
 */
export enum ValidationLevel {
  ERROR = "error",
  WARNING = "warning",
  INFO = "info",
}

/**
 * Validation issue interface
 */
export interface ValidationIssue {
  level: ValidationLevel;
  field?: string;
  message: string;
  code?: string;
  itemIndex?: number;
  itemType?: "subscription" | "paymentMethod";
}

/**
 * Validation result interface
 */
export interface ValidationResult {
  isValid: boolean;
  issues: ValidationIssue[];
  summary: {
    errorCount: number;
    warningCount: number;
    infoCount: number;
  };
}

/**
 * Enum değerlerini validation yapmak için utility fonksiyonları
 */
const isValidEnum = <T extends Record<string, string>>(
  enumObject: T,
  value: string
): boolean => {
  return Object.values(enumObject).includes(value);
};

/**
 * PaymentMethod validation fonksiyonu
 *
 * @param paymentMethod - Validate edilecek payment method
 * @param index - Array içindeki index (hata mesajları için)
 * @returns Validation issues dizisi
 */
export function validatePaymentMethod(
  paymentMethod: unknown,
  index: number
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const itemPrefix = `Ödeme Yöntemi ${index + 1}`;

  // Type guard - object olup olmadığını kontrol et
  if (!paymentMethod || typeof paymentMethod !== "object") {
    issues.push({
      level: ValidationLevel.ERROR,
      field: "object",
      message: `${itemPrefix}: Geçersiz veri formatı`,
    });
    return issues;
  }

  const pm = paymentMethod as Record<string, unknown>;

  // Zorunlu alanları kontrol et
  if (!pm.id || typeof pm.id !== "string" || pm.id.trim() === "") {
    issues.push({
      level: ValidationLevel.ERROR,
      field: "id",
      message: `${itemPrefix}: ID alanı zorunludur`,
      code: "MISSING_ID",
      itemIndex: index,
      itemType: "paymentMethod",
    });
  }

  if (!pm.name || typeof pm.name !== "string" || pm.name.trim() === "") {
    issues.push({
      level: ValidationLevel.ERROR,
      field: "name",
      message: `${itemPrefix}: Name alanı zorunludur`,
      code: "MISSING_NAME",
      itemIndex: index,
      itemType: "paymentMethod",
    });
  }

  if (!pm.type || typeof pm.type !== "string" || pm.type.trim() === "") {
    issues.push({
      level: ValidationLevel.ERROR,
      field: "type",
      message: `${itemPrefix}: Type alanı zorunludur`,
      code: "MISSING_TYPE",
      itemIndex: index,
      itemType: "paymentMethod",
    });
  } else if (!isValidEnum(PaymentMethodType, pm.type)) {
    issues.push({
      level: ValidationLevel.ERROR,
      field: "type",
      message: `${itemPrefix}: Geçersiz type değeri '${pm.type}'. Geçerli değerler: ${Object.values(PaymentMethodType).join(", ")}`,
      code: "INVALID_TYPE",
      itemIndex: index,
      itemType: "paymentMethod",
    });
  }

  // İsteğe bağlı alanları kontrol et
  if (pm.isActive !== undefined && typeof pm.isActive !== "boolean") {
    issues.push({
      level: ValidationLevel.WARNING,
      field: "isActive",
      message: `${itemPrefix}: isActive alanı boolean tipinde olmalıdır`,
      code: "INVALID_BOOLEAN",
      itemIndex: index,
      itemType: "paymentMethod",
    });
  }

  // String uzunluk kontrolleri
  if (pm.name && typeof pm.name === "string" && pm.name.length > 100) {
    issues.push({
      level: ValidationLevel.WARNING,
      field: "name",
      message: `${itemPrefix}: Name alanı çok uzun (${pm.name.length} karakter, max 100)`,
      code: "NAME_TOO_LONG",
      itemIndex: index,
      itemType: "paymentMethod",
    });
  }

  return issues;
}

/**
 * Subscription validation fonksiyonu
 *
 * @param subscription - Validate edilecek subscription
 * @param index - Array içindeki index (hata mesajları için)
 * @returns Validation issues dizisi
 */
export function validateSubscription(
  subscription: unknown,
  index: number
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const itemPrefix = `Abonelik ${index + 1}`;

  const sub = subscription as Record<string, unknown>;

  // Zorunlu alanları kontrol et
  if (!sub.id || typeof sub.id !== "string" || sub.id.trim() === "") {
    issues.push({
      level: ValidationLevel.ERROR,
      field: "id",
      message: `${itemPrefix}: ID alanı zorunludur`,
      code: "MISSING_ID",
      itemIndex: index,
      itemType: "subscription",
    });
  }

  if (!sub.name || typeof sub.name !== "string" || sub.name.trim() === "") {
    issues.push({
      level: ValidationLevel.ERROR,
      field: "name",
      message: `${itemPrefix}: Name alanı zorunludur`,
      code: "MISSING_NAME",
      itemIndex: index,
      itemType: "subscription",
    });
  }

  // Fiyat kontrolü
  if (sub.price === undefined || sub.price === null) {
    issues.push({
      level: ValidationLevel.ERROR,
      field: "price",
      message: `${itemPrefix}: Price alanı zorunludur`,
      code: "MISSING_PRICE",
      itemIndex: index,
      itemType: "subscription",
    });
  } else {
    const priceNum = Number(sub.price);
    if (isNaN(priceNum)) {
      issues.push({
        level: ValidationLevel.ERROR,
        field: "price",
        message: `${itemPrefix}: Price alanı geçerli bir sayı olmalıdır`,
        code: "INVALID_PRICE_FORMAT",
        itemIndex: index,
        itemType: "subscription",
      });
    } else if (priceNum < 0) {
      issues.push({
        level: ValidationLevel.ERROR,
        field: "price",
        message: `${itemPrefix}: Price değeri negatif olamaz`,
        code: "NEGATIVE_PRICE",
        itemIndex: index,
        itemType: "subscription",
      });
    } else if (priceNum > 10000) {
      issues.push({
        level: ValidationLevel.WARNING,
        field: "price",
        message: `${itemPrefix}: Price değeri çok yüksek (${priceNum}), doğru olduğundan emin olun`,
        code: "HIGH_PRICE",
        itemIndex: index,
        itemType: "subscription",
      });
    }
  }

  // Currency kontrolü
  if (
    !sub.currency ||
    typeof sub.currency !== "string" ||
    sub.currency.trim() === ""
  ) {
    issues.push({
      level: ValidationLevel.ERROR,
      field: "currency",
      message: `${itemPrefix}: Currency alanı zorunludur`,
      code: "MISSING_CURRENCY",
      itemIndex: index,
      itemType: "subscription",
    });
  } else if (!isValidEnum(Currency, sub.currency)) {
    issues.push({
      level: ValidationLevel.ERROR,
      field: "currency",
      message: `${itemPrefix}: Geçersiz currency değeri '${sub.currency}'. Geçerli değerler: ${Object.values(Currency).join(", ")}`,
      code: "INVALID_CURRENCY",
      itemIndex: index,
      itemType: "subscription",
    });
  }

  // Billing Cycle kontrolü
  if (
    !sub.billingCycle ||
    typeof sub.billingCycle !== "string" ||
    sub.billingCycle.trim() === ""
  ) {
    issues.push({
      level: ValidationLevel.ERROR,
      field: "billingCycle",
      message: `${itemPrefix}: Billing cycle alanı zorunludur`,
      code: "MISSING_BILLING_CYCLE",
      itemIndex: index,
      itemType: "subscription",
    });
  } else if (!isValidEnum(BillingCycle, sub.billingCycle)) {
    issues.push({
      level: ValidationLevel.ERROR,
      field: "billingCycle",
      message: `${itemPrefix}: Geçersiz billing cycle değeri '${sub.billingCycle}'. Geçerli değerler: ${Object.values(BillingCycle).join(", ")}`,
      code: "INVALID_BILLING_CYCLE",
      itemIndex: index,
      itemType: "subscription",
    });
  }

  // Category kontrolü
  if (
    !sub.category ||
    typeof sub.category !== "string" ||
    sub.category.trim() === ""
  ) {
    issues.push({
      level: ValidationLevel.ERROR,
      field: "category",
      message: `${itemPrefix}: Category alanı zorunludur`,
      code: "MISSING_CATEGORY",
      itemIndex: index,
      itemType: "subscription",
    });
  } else if (!isValidEnum(SubscriptionCategory, sub.category)) {
    issues.push({
      level: ValidationLevel.ERROR,
      field: "category",
      message: `${itemPrefix}: Geçersiz category değeri '${sub.category}'. Geçerli değerler: ${Object.values(SubscriptionCategory).join(", ")}`,
      code: "INVALID_CATEGORY",
      itemIndex: index,
      itemType: "subscription",
    });
  }

  // Date kontrolü
  if (!sub.startDate) {
    issues.push({
      level: ValidationLevel.ERROR,
      field: "startDate",
      message: `${itemPrefix}: Start date alanı zorunludur`,
      code: "MISSING_START_DATE",
      itemIndex: index,
      itemType: "subscription",
    });
  } else {
    const startDate = new Date(sub.startDate as string);
    if (isNaN(startDate.getTime())) {
      issues.push({
        level: ValidationLevel.ERROR,
        field: "startDate",
        message: `${itemPrefix}: Geçersiz start date formatı '${sub.startDate}'`,
        code: "INVALID_DATE_FORMAT",
        itemIndex: index,
        itemType: "subscription",
      });
    } else {
      // Gelecek tarih kontrolü
      const now = new Date();
      if (startDate > now) {
        issues.push({
          level: ValidationLevel.WARNING,
          field: "startDate",
          message: `${itemPrefix}: Start date gelecekte (${startDate.toLocaleDateString()}), doğru olduğundan emin olun`,
          code: "FUTURE_START_DATE",
          itemIndex: index,
          itemType: "subscription",
        });
      }

      // Çok eski tarih kontrolü
      const twoYearsAgo = new Date();
      twoYearsAgo.setFullYear(now.getFullYear() - 2);
      if (startDate < twoYearsAgo) {
        issues.push({
          level: ValidationLevel.INFO,
          field: "startDate",
          message: `${itemPrefix}: Start date 2 yıldan eski (${startDate.toLocaleDateString()})`,
          code: "OLD_START_DATE",
          itemIndex: index,
          itemType: "subscription",
        });
      }
    }
  }

  // Payment Method ID kontrolü
  if (
    !sub.paymentMethodId ||
    typeof sub.paymentMethodId !== "string" ||
    sub.paymentMethodId.trim() === ""
  ) {
    issues.push({
      level: ValidationLevel.ERROR,
      field: "paymentMethodId",
      message: `${itemPrefix}: Payment method ID alanı zorunludur`,
      code: "MISSING_PAYMENT_METHOD_ID",
      itemIndex: index,
      itemType: "subscription",
    });
  }

  // İsteğe bağlı alanları kontrol et
  if (sub.isActive !== undefined && typeof sub.isActive !== "boolean") {
    issues.push({
      level: ValidationLevel.WARNING,
      field: "isActive",
      message: `${itemPrefix}: isActive alanı boolean tipinde olmalıdır`,
      code: "INVALID_BOOLEAN",
      itemIndex: index,
      itemType: "subscription",
    });
  }

  // String uzunluk kontrolleri
  if (sub.name && typeof sub.name === "string" && sub.name.length > 100) {
    issues.push({
      level: ValidationLevel.WARNING,
      field: "name",
      message: `${itemPrefix}: Name alanı çok uzun (${sub.name.length} karakter, max 100)`,
      code: "NAME_TOO_LONG",
      itemIndex: index,
      itemType: "subscription",
    });
  }

  return issues;
}

/**
 * ID çakışma kontrolü
 *
 * @param items - ID'leri kontrol edilecek item'lar
 * @param itemType - Item tipi (hata mesajları için)
 * @returns Validation issues dizisi
 */
export function validateUniqueIds(
  items: Array<{ id: string }>,
  itemType: "subscription" | "paymentMethod"
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const idsMap = new Map<string, number[]>();
  const typeLabel = itemType === "subscription" ? "Abonelik" : "Ödeme Yöntemi";

  // ID'leri grupla
  items.forEach((item, index) => {
    if (item.id) {
      if (!idsMap.has(item.id)) {
        idsMap.set(item.id, []);
      }
      idsMap.get(item.id)!.push(index);
    }
  });

  // Çakışan ID'leri bul
  idsMap.forEach((indices, id) => {
    if (indices.length > 1) {
      issues.push({
        level: ValidationLevel.ERROR,
        field: "id",
        message: `${typeLabel} ID çakışması: '${id}' ID'si ${indices.map(i => i + 1).join(", ")}. satırlarda kullanılmış`,
        code: "DUPLICATE_ID",
        itemType,
      });
    }
  });

  return issues;
}

/**
 * Payment method referans kontrolü
 *
 * @param subscriptions - Kontrol edilecek subscriptions
 * @param paymentMethods - Mevcut payment methods
 * @returns Validation issues dizisi
 */
export function validatePaymentMethodReferences(
  subscriptions: unknown[],
  paymentMethods: unknown[]
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const paymentMethodIds = new Set(
    paymentMethods
      .filter(
        (pm): pm is Record<string, unknown> => !!pm && typeof pm === "object"
      )
      .filter(pm => typeof pm.id === "string")
      .map(pm => pm.id as string)
  );

  subscriptions.forEach((sub, index) => {
    const subObj = sub as Record<string, unknown>;
    if (
      subObj.paymentMethodId &&
      !paymentMethodIds.has(subObj.paymentMethodId as string)
    ) {
      issues.push({
        level: ValidationLevel.ERROR,
        field: "paymentMethodId",
        message: `Abonelik ${index + 1}: Referans verilen payment method '${subObj.paymentMethodId}' bulunamadı`,
        code: "PAYMENT_METHOD_NOT_FOUND",
        itemIndex: index,
        itemType: "subscription",
      });
    }
  });

  return issues;
}

/**
 * Comprehensive validation fonksiyonu
 * Tüm validation kurallarını uygular
 *
 * @param data - Validate edilecek data
 * @returns ValidationResult
 */
export function validateImportData(data: {
  subscriptions: unknown[];
  paymentMethods: unknown[];
}): ValidationResult {
  const allIssues: ValidationIssue[] = [];

  // Payment methods'ları validate et
  if (data.paymentMethods && Array.isArray(data.paymentMethods)) {
    data.paymentMethods.forEach((pm, index) => {
      allIssues.push(...validatePaymentMethod(pm, index));
    });

    // Payment method ID çakışma kontrolü
    allIssues.push(
      ...validateUniqueIds(
        data.paymentMethods as { id: string }[],
        "paymentMethod"
      )
    );
  }

  // Subscriptions'ları validate et
  if (data.subscriptions && Array.isArray(data.subscriptions)) {
    data.subscriptions.forEach((sub, index) => {
      allIssues.push(...validateSubscription(sub, index));
    });

    // Subscription ID çakışma kontrolü
    allIssues.push(
      ...validateUniqueIds(
        data.subscriptions as { id: string }[],
        "subscription"
      )
    );

    // Payment method referans kontrolü
    if (data.paymentMethods && Array.isArray(data.paymentMethods)) {
      allIssues.push(
        ...validatePaymentMethodReferences(
          data.subscriptions,
          data.paymentMethods
        )
      );
    }
  }

  // Summary oluştur
  const summary = {
    errorCount: allIssues.filter(issue => issue.level === ValidationLevel.ERROR)
      .length,
    warningCount: allIssues.filter(
      issue => issue.level === ValidationLevel.WARNING
    ).length,
    infoCount: allIssues.filter(issue => issue.level === ValidationLevel.INFO)
      .length,
  };

  return {
    isValid: summary.errorCount === 0,
    issues: allIssues,
    summary,
  };
}

/**
 * Validation sonuçlarını user-friendly mesajlara çevir
 *
 * @param result - Validation result
 * @returns Formatted message string
 */
export function formatValidationResult(result: ValidationResult): string {
  if (result.isValid && result.issues.length === 0) {
    return "✅ Tüm veriler geçerli, herhangi bir sorun bulunamadı.";
  }

  let message = "";

  if (result.summary.errorCount > 0) {
    message += `❌ ${result.summary.errorCount} kritik hata bulundu.\n`;
  }

  if (result.summary.warningCount > 0) {
    message += `⚠️ ${result.summary.warningCount} uyarı bulundu.\n`;
  }

  if (result.summary.infoCount > 0) {
    message += `ℹ️ ${result.summary.infoCount} bilgilendirme bulundu.\n`;
  }

  // İlk birkaç hatayı göster
  const topIssues = result.issues.slice(0, 5);
  if (topIssues.length > 0) {
    message += "\nDetaylar:\n";
    topIssues.forEach(issue => {
      const icon =
        issue.level === ValidationLevel.ERROR
          ? "❌"
          : issue.level === ValidationLevel.WARNING
            ? "⚠️"
            : "ℹ️";
      message += `${icon} ${issue.message}\n`;
    });

    if (result.issues.length > 5) {
      message += `... ve ${result.issues.length - 5} tane daha\n`;
    }
  }

  return message.trim();
}
