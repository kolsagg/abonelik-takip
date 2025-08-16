"use client";

import type { Subscription, PaymentMethod } from "@/types";

import { validateImportData, formatValidationResult } from "./data-validation";

/**
 * Export data structure for JSON export/import
 */
export interface ExportData {
  version: string;
  exportDate: string;
  data: {
    subscriptions: (Omit<Subscription, "startDate"> & { startDate: string })[];
    paymentMethods: PaymentMethod[];
  };
  metadata?: {
    totalSubscriptions: number;
    totalPaymentMethods: number;
    activeSubscriptions: number;
    activePaymentMethods: number;
  };
}

/**
 * JSON formatında veri dışa aktarma fonksiyonu
 * Tüm abonelik ve ödeme yöntemi verilerini JSON formatında export eder
 *
 * @param subscriptions - Export edilecek abonelik verileri
 * @param paymentMethods - Export edilecek ödeme yöntemi verileri
 * @returns JSON formatında export verisi
 */
export function exportToJson(
  subscriptions: Subscription[],
  paymentMethods: PaymentMethod[]
): ExportData {
  const exportData: ExportData = {
    version: "1.0",
    exportDate: new Date().toISOString(),
    data: {
      subscriptions: subscriptions.map(sub => ({
        ...sub,
        // Date objelerini string'e çeviriyoruz JSON uyumluluğu için
        startDate:
          sub.startDate instanceof Date
            ? sub.startDate.toISOString()
            : sub.startDate,
      })),
      paymentMethods: [...paymentMethods],
    },
    metadata: {
      totalSubscriptions: subscriptions.length,
      totalPaymentMethods: paymentMethods.length,
      activeSubscriptions: subscriptions.filter(sub => sub.isActive).length,
      activePaymentMethods: paymentMethods.filter(pm => pm.isActive).length,
    },
  };

  return exportData;
}

/**
 * JSON verisini formatlı string'e çevirme fonksiyonu
 *
 * @param exportData - Export edilecek veri
 * @returns Formatlı JSON string
 */
export function formatJsonForExport(exportData: ExportData): string {
  return JSON.stringify(exportData, null, 2);
}

/**
 * Dosya indirme fonksiyonu
 * Verilen içeriği JSON dosyası olarak kullanıcının indirmesini sağlar
 *
 * @param content - Dosya içeriği (JSON string)
 * @param filename - İndirilecek dosya adı (opsiyonel)
 */
export function downloadJsonFile(content: string, filename?: string): void {
  try {
    // İndirme tarihini dosya adına ekliyoruz
    const timestamp = new Date().toISOString().split("T")[0]; // YYYY-MM-DD format
    const defaultFilename = `abonelik-takip-yedek-${timestamp}.json`;
    const finalFilename = filename || defaultFilename;

    // Blob oluştur
    const blob = new Blob([content], {
      type: "application/json;charset=utf-8",
    });

    // İndirme URL'si oluştur
    const url = URL.createObjectURL(blob);

    // Geçici link elementi oluştur ve tıklat
    const link = document.createElement("a");
    link.href = url;
    link.download = finalFilename;
    link.style.display = "none";

    document.body.appendChild(link);
    link.click();

    // Cleanup
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    console.warn(`✅ Veri başarıyla export edildi: ${finalFilename}`);
  } catch (error) {
    console.error("❌ JSON dosya indirme hatası:", error);
    throw new Error("Dosya indirilirken bir hata oluştu");
  }
}

/**
 * Tek fonksiyonda tüm export işlemi
 * Veriyi JSON'a çevirir ve dosya olarak indirir
 *
 * @param subscriptions - Export edilecek abonelik verileri
 * @param paymentMethods - Export edilecek ödeme yöntemi verileri
 * @param filename - İndirilecek dosya adı (opsiyonel)
 */
export function exportDataAsJson(
  subscriptions: Subscription[],
  paymentMethods: PaymentMethod[],
  filename?: string
): void {
  try {
    // Veriyi export formatına çevir
    const exportData = exportToJson(subscriptions, paymentMethods);

    // JSON string'e çevir
    const jsonContent = formatJsonForExport(exportData);

    // Dosya olarak indir
    downloadJsonFile(jsonContent, filename);
  } catch (error) {
    console.error("❌ Veri export hatası:", error);
    throw new Error("Veri export edilirken bir hata oluştu");
  }
}

// ============================================================================
// JSON IMPORT FUNCTIONS
// ============================================================================

/**
 * Import operation result interface
 */
export interface ImportResult {
  success: boolean;
  message: string;
  data?: {
    subscriptions: Subscription[];
    paymentMethods: PaymentMethod[];
  };
  errors?: string[];
  warnings?: string[];
}

/**
 * JSON string'den import data'sını parse etme fonksiyonu
 *
 * @param jsonContent - JSON string içeriği
 * @returns Parse edilmiş ExportData veya hata
 */
export function parseJsonForImport(jsonContent: string): ExportData {
  try {
    const parsed = JSON.parse(jsonContent);

    // Temel format kontrolü
    if (!parsed || typeof parsed !== "object") {
      throw new Error("Geçersiz JSON formatı");
    }

    if (!parsed.data || !parsed.version) {
      throw new Error("JSON dosyası geçerli bir yedek dosyası değil");
    }

    return parsed as ExportData;
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error("Geçersiz JSON formatı: Dosya bozuk olabilir");
    }
    throw error;
  }
}

/**
 * Import edilen veriyi uygulama formatına dönüştürme fonksiyonu
 * Date string'lerini Date objelerine çevirir ve veri tiplerini kontrol eder
 *
 * @param exportData - Parse edilmiş export verisi
 * @returns Dönüştürülmüş ve temizlenmiş veriler
 */
export function transformImportData(exportData: ExportData): {
  subscriptions: Subscription[];
  paymentMethods: PaymentMethod[];
} {
  const errors: string[] = [];

  // Payment methods'ları dönüştür ve temizle
  const paymentMethods: PaymentMethod[] = [];
  if (
    exportData.data.paymentMethods &&
    Array.isArray(exportData.data.paymentMethods)
  ) {
    exportData.data.paymentMethods.forEach((pm, index) => {
      try {
        // Temel alanları kontrol et
        if (!pm.id || !pm.name || !pm.type) {
          errors.push(`Ödeme yöntemi ${index + 1}: Eksik zorunlu alanlar`);
          return;
        }

        // Dönüştürülmüş payment method objesi
        const transformedPM: PaymentMethod = {
          id: String(pm.id),
          name: String(pm.name),
          type: pm.type,
          isActive: Boolean(pm.isActive ?? true), // Default true
        };

        paymentMethods.push(transformedPM);
      } catch (error) {
        errors.push(
          `Ödeme yöntemi ${index + 1}: ${error instanceof Error ? error.message : "Bilinmeyen hata"}`
        );
      }
    });
  }

  // Subscriptions'ları dönüştür ve temizle
  const subscriptions: Subscription[] = [];
  if (
    exportData.data.subscriptions &&
    Array.isArray(exportData.data.subscriptions)
  ) {
    exportData.data.subscriptions.forEach((sub, index) => {
      try {
        // Temel alanları kontrol et
        if (
          !sub.id ||
          !sub.name ||
          sub.price === undefined ||
          !sub.currency ||
          !sub.billingCycle ||
          !sub.startDate ||
          !sub.category ||
          !sub.paymentMethodId
        ) {
          errors.push(`Abonelik ${index + 1}: Eksik zorunlu alanlar`);
          return;
        }

        // Date dönüştürme
        let startDate: Date;
        try {
          startDate = new Date(sub.startDate);
          if (isNaN(startDate.getTime())) {
            throw new Error("Geçersiz tarih formatı");
          }
        } catch {
          errors.push(`Abonelik ${index + 1}: Geçersiz başlangıç tarihi`);
          return;
        }

        // Dönüştürülmüş subscription objesi
        const transformedSub: Subscription = {
          id: String(sub.id),
          name: String(sub.name),
          price: Number(sub.price),
          currency: sub.currency,
          billingCycle: sub.billingCycle,
          startDate,
          category: sub.category,
          paymentMethodId: String(sub.paymentMethodId),
          isActive: Boolean(sub.isActive ?? true), // Default true
        };

        // Fiyat kontrolü
        if (isNaN(transformedSub.price) || transformedSub.price < 0) {
          errors.push(`Abonelik ${index + 1}: Geçersiz fiyat değeri`);
          return;
        }

        subscriptions.push(transformedSub);
      } catch (error) {
        errors.push(
          `Abonelik ${index + 1}: ${error instanceof Error ? error.message : "Bilinmeyen hata"}`
        );
      }
    });
  }

  // Hatalar varsa fırlat
  if (errors.length > 0) {
    throw new Error(`Veri dönüştürme hataları:\n${errors.join("\n")}`);
  }

  return {
    subscriptions,
    paymentMethods,
  };
}

/**
 * Dosyadan JSON içeriği okuma fonksiyonu
 * File API kullanarak dosya içeriğini string olarak okur
 *
 * @param file - Okunacak dosya
 * @returns Promise olarak dosya içeriği
 */
export function readJsonFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    // Dosya tipini kontrol et
    if (!file.type.includes("json") && !file.name.endsWith(".json")) {
      reject(new Error("Sadece JSON dosyaları kabul edilir"));
      return;
    }

    // Dosya boyutunu kontrol et (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      reject(new Error("Dosya boyutu çok büyük (max 5MB)"));
      return;
    }

    const reader = new FileReader();

    reader.onload = event => {
      const result = event.target?.result;
      if (typeof result === "string") {
        resolve(result);
      } else {
        reject(new Error("Dosya okunamadı"));
      }
    };

    reader.onerror = () => {
      reject(new Error("Dosya okuma hatası"));
    };

    reader.readAsText(file, "utf-8");
  });
}

/**
 * JSON dosyasından veri içe aktarma işleminin tam süreci
 * Dosyayı okur, parse eder, dönüştürür ve sonuç döner
 *
 * @param file - İçe aktarılacak JSON dosyası
 * @returns Promise olarak import sonucu
 */
export async function importDataFromJson(file: File): Promise<ImportResult> {
  try {
    // 1. Dosyayı oku
    console.warn("📖 Dosya okunuyor...");
    const jsonContent = await readJsonFile(file);

    // 2. JSON'u parse et
    console.warn("🔍 JSON parse ediliyor...");
    const exportData = parseJsonForImport(jsonContent);

    // 3. İlk validasyon kontrolü (ham veri üzerinde)
    console.warn("🔧 Veri validasyonu yapılıyor...");
    const validationResult = validateImportData({
      subscriptions: exportData.data.subscriptions || [],
      paymentMethods: exportData.data.paymentMethods || [],
    });

    // Kritik hatalar varsa işlemi durdur
    if (!validationResult.isValid) {
      const validationMessage = formatValidationResult(validationResult);
      return {
        success: false,
        message: "Veri validasyon hataları bulundu",
        errors: [validationMessage],
      };
    }

    // 4. Veriyi dönüştür
    console.warn("🔄 Veri dönüştürülüyor...");
    const { subscriptions, paymentMethods } = transformImportData(exportData);

    // 5. Başarılı sonuç döner
    const result: ImportResult = {
      success: true,
      message: `Başarıyla içe aktarıldı: ${subscriptions.length} abonelik, ${paymentMethods.length} ödeme yöntemi`,
      data: {
        subscriptions,
        paymentMethods,
      },
    };

    // Uyarılar ekle (validasyon + versiyon)
    const warnings: string[] = [];

    // Versiyon uyarısı
    if (exportData.version !== "1.0") {
      warnings.push(
        "Farklı versiyon tespit edildi, uyumluluk sorunları olabilir"
      );
    }

    // Validasyon uyarıları ekle
    if (
      validationResult.summary.warningCount > 0 ||
      validationResult.summary.infoCount > 0
    ) {
      const validationSummary = formatValidationResult({
        isValid: true,
        issues: validationResult.issues.filter(
          issue => issue.level !== "error"
        ),
        summary: {
          errorCount: 0,
          warningCount: validationResult.summary.warningCount,
          infoCount: validationResult.summary.infoCount,
        },
      });
      warnings.push(validationSummary);
    }

    if (warnings.length > 0) {
      result.warnings = warnings;
    }

    console.warn("✅ Import işlemi tamamlandı:", result.message);
    return result;
  } catch (error) {
    console.error("❌ Import hatası:", error);

    return {
      success: false,
      message: `Import işlemi başarısız: ${error instanceof Error ? error.message : "Bilinmeyen hata"}`,
      errors: [error instanceof Error ? error.message : "Bilinmeyen hata"],
    };
  }
}
