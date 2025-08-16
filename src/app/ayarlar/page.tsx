"use client";

import { Download, Settings, Upload } from "lucide-react";
import { useState } from "react";

import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { usePaymentMethods } from "@/hooks/usePaymentMethods";
import { useSubscriptions } from "@/hooks/useSubscriptions";
import { exportDataAsJson, importDataFromJson } from "@/lib/data-export";
import {
  checkLocalStorageSync,
  forceLocalStorageSync,
} from "@/lib/localStorage-sync";

export default function AyarlarPage() {
  const { exportSubscriptions, importSubscriptions, clearAllSubscriptions } =
    useSubscriptions();

  const { exportPaymentMethods, importPaymentMethods, clearAllPaymentMethods } =
    usePaymentMethods();

  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  // Export işlemini gerçekleştir
  const handleExportData = async () => {
    try {
      setIsExporting(true);

      // Mevcut verileri al
      const subscriptions = exportSubscriptions();
      const paymentMethods = exportPaymentMethods();

      // JSON olarak export et
      exportDataAsJson(subscriptions, paymentMethods);
    } catch (error) {
      console.error("Export hatası:", error);
      // TODO: Toast notification eklenebilir
      alert("Veri dışa aktarırken bir hata oluştu");
    } finally {
      setIsExporting(false);
    }
  };

  // Import işlemini gerçekleştir
  const handleImportData = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setIsImporting(true);

      // JSON dosyasını import et
      const result = await importDataFromJson(file);

      if (result.success && result.data) {
        // Mevcut verileri temizle
        clearAllSubscriptions();
        clearAllPaymentMethods();

        // Yeni verileri yükle
        importPaymentMethods(result.data.paymentMethods);
        importSubscriptions(result.data.subscriptions);

        // localStorage senkronizasyonunu doğrula (extra güvence)
        setTimeout(() => {
          console.warn("📦 localStorage senkronizasyonu kontrol ediliyor...");

          const syncStatus = checkLocalStorageSync(result.data!);

          if (!syncStatus.isInSync) {
            console.error(
              "⚠️ localStorage senkronizasyon uyarısı:",
              syncStatus.details
            );

            // Senkronizasyon başarısızsa zorla senkronize et
            try {
              forceLocalStorageSync(result.data!);

              // Tekrar kontrol et
              const retrySync = checkLocalStorageSync(result.data!);
              if (retrySync.isInSync) {
                console.warn("🔄 localStorage zorla senkronize edildi");
              } else {
                console.error("❌ localStorage senkronizasyonu başarısız");
              }
            } catch (syncError) {
              console.error(
                "❌ localStorage zorla senkronizasyon hatası:",
                syncError
              );
            }
          } else {
            console.warn("✅ localStorage başarıyla senkronize edildi");
          }
        }, 100); // Hook'ların state güncelleme işlemini tamamlaması için kısa bir bekleme

        // Başarı mesajı
        let message = result.message;
        if (result.warnings && result.warnings.length > 0) {
          message += "\n\nUyarılar:\n" + result.warnings.join("\n");
        }

        alert("✅ " + message);
      } else {
        // Hata mesajı
        const errorMessage = result.errors?.join("\n\n") || result.message;
        alert("❌ " + errorMessage);
      }
    } catch (error) {
      console.error("Import hatası:", error);
      alert("❌ Veri içe aktarırken beklenmeyen bir hata oluştu");
    } finally {
      setIsImporting(false);
      // File input'u temizle
      if (event.target) {
        event.target.value = "";
      }
    }
  };
  return (
    <Container>
      <div className="mb-8">
        <div className="flex items-center space-x-3">
          <Settings className="text-primary h-8 w-8" />
          <div>
            <h1 className="text-3xl font-bold">Ayarlar</h1>
            <p className="text-muted-foreground">
              Uygulama ayarlarınızı burada düzenleyebilirsiniz.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Veri Yönetimi</CardTitle>
            <CardDescription>
              Verilerinizi yedekleyin veya geri yükleyin
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-medium">Verileri Dışa Aktar</h4>
                <p className="text-muted-foreground text-sm">
                  Tüm verilerinizi JSON formatında indirin
                </p>
              </div>
              <Button
                variant="outline"
                onClick={handleExportData}
                disabled={isExporting}
              >
                <Download className="mr-2 h-4 w-4" />
                {isExporting ? "Dışa Aktarılıyor..." : "Dışa Aktar"}
              </Button>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-medium">Verileri İçe Aktar</h4>
                <p className="text-muted-foreground text-sm">
                  JSON dosyasından verilerinizi geri yükleyin
                </p>
              </div>
              <div>
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={handleImportData}
                  style={{ display: "none" }}
                  id="import-file-input"
                  disabled={isImporting}
                />
                <Button
                  variant="outline"
                  onClick={() =>
                    document.getElementById("import-file-input")?.click()
                  }
                  disabled={isImporting}
                >
                  <Upload className="mr-2 h-4 w-4" />
                  {isImporting ? "İçe Aktarılıyor..." : "İçe Aktar"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Uygulama Bilgileri</CardTitle>
            <CardDescription>
              Uygulama versiyonu ve diğer bilgiler
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Versiyon</span>
                <span>1.0.0</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Framework</span>
                <span>Next.js 15</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">UI Library</span>
                <span>shadcn/ui</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Container>
  );
}
