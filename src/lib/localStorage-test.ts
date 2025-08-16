/* eslint-disable no-console */
/**
 * localStorage senkronizasyon test utility'leri
 * Bu fonksiyonlar browser console'da test yapmak için kullanılabilir
 */

import { STORAGE_KEYS } from "@/hooks/useLocalStorage";
import {
  Currency,
  BillingCycle,
  SubscriptionCategory,
  PaymentMethodType,
} from "@/types";

// Test data
export const testData = {
  subscription: {
    id: "test-sub-1",
    name: "Netflix Premium",
    price: 49.99,
    currency: Currency.TRY,
    billingCycle: BillingCycle.MONTHLY,
    startDate: new Date("2024-01-15"),
    category: SubscriptionCategory.ENTERTAINMENT,
    paymentMethodId: "test-pm-1",
    isActive: true,
  },

  paymentMethod: {
    id: "test-pm-1",
    name: "Garanti BBVA Kredi Kartı",
    type: PaymentMethodType.CREDIT_CARD,
    isActive: true,
  },
};

// localStorage senkronizasyon test fonksiyonları
export const localStorageTests = {
  // localStorage senkronizasyon durumunu kontrol et
  checkSync: () => {
    console.log("🔍 localStorage Senkronizasyon Kontrolü");

    const subscriptionsKey = "abonelik-takip-subscriptions";
    const paymentMethodsKey = "abonelik-takip-payment-methods";

    // localStorage'dan direkt okuma
    const directSubs = localStorage.getItem(subscriptionsKey);
    const directPMs = localStorage.getItem(paymentMethodsKey);

    console.log("📊 localStorage içeriği:");
    console.log("Subscriptions:", directSubs ? JSON.parse(directSubs) : null);
    console.log("Payment Methods:", directPMs ? JSON.parse(directPMs) : null);

    // Context state ile karşılaştırma yapabilmek için window objesi kontrol et
    if (
      typeof window !== "undefined" &&
      (window as typeof window & { __REACT_DEVTOOLS_GLOBAL_HOOK__?: unknown })
        .__REACT_DEVTOOLS_GLOBAL_HOOK__
    ) {
      console.log(
        "💡 Chrome DevTools React Tab'ından Context state'ini kontrol edin"
      );
    }

    return {
      subscriptions: directSubs ? JSON.parse(directSubs) : [],
      paymentMethods: directPMs ? JSON.parse(directPMs) : [],
      hasSubscriptions: directSubs !== null,
      hasPaymentMethods: directPMs !== null,
    };
  },

  // Gerçek zamanlı senkronizasyon testi
  testLiveSync: () => {
    console.log("🧪 Gerçek Zamanlı Senkronizasyon Testi");

    const subscriptionsKey = "abonelik-takip-subscriptions";
    let changes = 0;

    // localStorage değişimlerini dinle
    const storageHandler = (e: StorageEvent) => {
      if (e.key === subscriptionsKey) {
        changes++;
        console.log(`📝 localStorage Değişiklik #${changes}:`, {
          oldValue: e.oldValue,
          newValue: e.newValue,
          timestamp: new Date().toISOString(),
        });
      }
    };

    window.addEventListener("storage", storageHandler);

    console.log("👂 localStorage değişimleri dinleniyor...");
    console.log(
      "📱 Başka bir tab'da değişiklik yapın veya 10 saniye sonra test durduracak"
    );

    // 10 saniye sonra dinlemeyi durdur
    setTimeout(() => {
      window.removeEventListener("storage", storageHandler);
      console.log(
        `🏁 Test tamamlandı. Toplam ${changes} değişiklik tespit edildi.`
      );
    }, 10000);
  },
  // localStorage'ı temizle
  clear: () => {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
    console.log("✅ localStorage temizlendi");
  },

  // Test verisi ekle
  addTestData: () => {
    const subscriptions = [testData.subscription];
    const paymentMethods = [testData.paymentMethod];

    localStorage.setItem(
      STORAGE_KEYS.SUBSCRIPTIONS,
      JSON.stringify(subscriptions)
    );
    localStorage.setItem(
      STORAGE_KEYS.PAYMENT_METHODS,
      JSON.stringify(paymentMethods)
    );

    console.log("✅ Test verileri localStorage'a eklendi");
    console.log("Subscriptions:", subscriptions);
    console.log("Payment Methods:", paymentMethods);
  },

  // localStorage içeriğini görüntüle
  showContents: () => {
    console.log("📋 localStorage Contents:");
    Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
      const data = localStorage.getItem(key);
      console.log(`${name}:`, data ? JSON.parse(data) : null);
    });
  },

  // Veri boyutunu hesapla
  showSizes: () => {
    console.log("📏 localStorage Sizes:");
    let totalSize = 0;
    Object.entries(STORAGE_KEYS).forEach(([name, key]) => {
      const data = localStorage.getItem(key);
      const size = data ? new Blob([data]).size : 0;
      console.log(`${name}: ${(size / 1024).toFixed(2)} KB`);
      totalSize += size;
    });
    console.log(`Total Size: ${(totalSize / 1024).toFixed(2)} KB`);
  },

  // localStorage senkronizasyonunu test et
  testSync: () => {
    console.log("🧪 localStorage Sync Test Başlatılıyor...");

    // Önce temizle
    localStorageTests.clear();

    // Test verisi ekle
    localStorageTests.addTestData();

    // İçeriği göster
    localStorageTests.showContents();

    console.log(
      "✅ Test tamamlandı. Sayfayı yenileyin ve verilerin korunup korunmadığını kontrol edin."
    );
  },

  // Birden fazla test verisi ekle
  addMultipleTestData: () => {
    const subscriptions = [
      {
        ...testData.subscription,
        id: "test-sub-1",
        name: "Netflix Premium",
        price: 49.99,
      },
      {
        ...testData.subscription,
        id: "test-sub-2",
        name: "Spotify Premium",
        price: 17.99,
        category: SubscriptionCategory.ENTERTAINMENT,
      },
      {
        ...testData.subscription,
        id: "test-sub-3",
        name: "Adobe Creative Cloud",
        price: 299.99,
        category: SubscriptionCategory.BUSINESS,
        isActive: false,
      },
    ];

    const paymentMethods = [
      {
        ...testData.paymentMethod,
        id: "test-pm-1",
        name: "Garanti BBVA Kredi Kartı",
      },
      {
        ...testData.paymentMethod,
        id: "test-pm-2",
        name: "İş Bankası Debit Kartı",
        type: PaymentMethodType.DEBIT_CARD,
      },
      {
        ...testData.paymentMethod,
        id: "test-pm-3",
        name: "Akbank Hesabı",
        type: PaymentMethodType.BANK_ACCOUNT,
        isActive: false,
      },
    ];

    localStorage.setItem(
      STORAGE_KEYS.SUBSCRIPTIONS,
      JSON.stringify(subscriptions)
    );
    localStorage.setItem(
      STORAGE_KEYS.PAYMENT_METHODS,
      JSON.stringify(paymentMethods)
    );

    console.log("✅ Çoklu test verileri eklendi");
    console.log(
      `${subscriptions.length} abonelik, ${paymentMethods.length} ödeme yöntemi`
    );
  },
};

// Global window objesine ekle (console'da kullanmak için)
if (typeof window !== "undefined") {
  (
    window as typeof window & { localStorageTests: typeof localStorageTests }
  ).localStorageTests = localStorageTests;
  console.log("🎯 localStorage test utilities yüklendi!");
  console.log("Ana kullanım:");
  console.log(
    "  - window.localStorageTests.checkSync() // Mevcut durumu kontrol et"
  );
  console.log(
    "  - window.localStorageTests.testLiveSync() // Gerçek zamanlı izleme"
  );
  console.log(
    "  - window.localStorageTests.testSync() // Eski test fonksiyonu"
  );
  console.log("Diğer metodlar:", Object.keys(localStorageTests));
}
