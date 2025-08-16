"use client";

import { AlertTriangle, Shield, Eye, Database, Lock } from "lucide-react";
import { useState, useEffect } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

/**
 * Privacy Notice Component
 * KVKK/GDPR uyumlu gizlilik bildirimi
 */
export const PrivacyNotice = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    // Client-side hydration sonrası çalışır
    setIsClient(true);
    // localStorage'da gizlilik bildirimi onayı kontrolü
    const hasAccepted = localStorage.getItem("privacy-notice-accepted");
    setIsVisible(!hasAccepted);
  }, []);

  const handleAccept = () => {
    localStorage.setItem("privacy-notice-accepted", "true");
    localStorage.setItem("privacy-accepted-date", new Date().toISOString());
    setIsVisible(false);
  };

  // Server-side rendering sırasında hiçbir şey render etme
  if (!isClient || !isVisible) return null;

  return (
    <div className="fixed right-4 bottom-4 left-4 z-50 md:right-auto md:left-4 md:max-w-md">
      <Card className="border-blue-200 bg-blue-50 shadow-lg">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-blue-600" />
            <CardTitle className="text-lg text-blue-800">
              Gizlilik Bildirimi
            </CardTitle>
          </div>
          <CardDescription className="text-blue-700">
            Veri güvenliğiniz bizim için önemli
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-3">
          <div className="space-y-2 text-sm text-blue-800">
            <div className="flex items-start gap-2">
              <Database className="mt-0.5 h-4 w-4 text-blue-600" />
              <div>
                <strong>Ne saklarız:</strong> Sadece abonelik adları, fiyatları
                ve ödeme yöntemi isimleri
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Eye className="mt-0.5 h-4 w-4 text-blue-600" />
              <div>
                <strong>Ne SAKLAMAYIZ:</strong> Kart numaraları, CVV kodları,
                şifreler, kişisel kimlik bilgileri
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Lock className="mt-0.5 h-4 w-4 text-blue-600" />
              <div>
                <strong>Güvenlik:</strong> Tüm veriler sadece cihazınızda
                localStorage&apos;da saklanır
              </div>
            </div>
          </div>

          <div className="rounded-md border border-amber-200 bg-amber-50 p-3">
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 text-amber-600" />
              <div className="text-xs text-amber-800">
                <strong>ÖNEMLİ:</strong> Gerçek kart numarası, CVV, şifre gibi
                hassas bilgileri kesinlikle sisteme girmeyin! Bu veriler
                otomatik olarak engellenir.
              </div>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <Button
              onClick={handleAccept}
              size="sm"
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              Anladım, Devam Et
            </Button>
          </div>

          <div className="pt-1 text-xs text-blue-600">
            Bu uygulamaya devam ederek, verilerinizin sadece cihazınızda
            saklanacağını ve hiçbir hassas bilginin istenmediğini kabul etmiş
            olursunuz.
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

/**
 * Privacy Status Indicator
 * Kullanıcılara privacy durumunu gösteren küçük indicator
 */
export const PrivacyStatusIndicator = () => {
  const [status, setStatus] = useState("pending");
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const hasAccepted = localStorage.getItem("privacy-notice-accepted");
    setStatus(hasAccepted ? "accepted" : "pending");
  }, []);

  if (!isClient) return null;

  if (status === "accepted") {
    return (
      <div className="flex items-center gap-1 text-xs text-green-600">
        <Shield className="h-3 w-3" />
        <span>Güvenli</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1 text-xs text-amber-600">
      <AlertTriangle className="h-3 w-3" />
      <span>Gizlilik bildirimi bekliyor</span>
    </div>
  );
};

/**
 * Data Usage Summary
 * Kullanılan veri türlerinin özeti
 */
export const DataUsageSummary = () => {
  const dataTypes = [
    {
      type: "Abonelik Adları",
      purpose: "Aboneliklerinizi tanımlamak için",
      example: "'Netflix', 'Spotify' gibi",
      retention: "Siz silene kadar",
      sensitive: false,
    },
    {
      type: "Fiyat Bilgileri",
      purpose: "Toplam maliyetleri hesaplamak için",
      example: "29.99, 15.50 gibi",
      retention: "Siz silene kadar",
      sensitive: false,
    },
    {
      type: "Ödeme Yöntemi İsimleri",
      purpose: "Hangi kartla ödeme yapıldığını hatırlamak için",
      example: "'Ana Kredi Kartı', 'İş Bankası' gibi",
      retention: "Siz silene kadar",
      sensitive: false,
    },
    {
      type: "Tarih Bilgileri",
      purpose: "Ödeme tarihlerini hatırlamak için",
      example: "2024-01-15 gibi",
      retention: "Siz silene kadar",
      sensitive: false,
    },
  ];

  const notStoredData = [
    "Gerçek kart numaraları",
    "CVV/CVC kodları",
    "Şifreler",
    "TC Kimlik numaraları",
    "Telefon numaraları",
    "Adres bilgileri",
    "E-posta adresleri",
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-3 text-lg font-medium text-gray-900">
          📊 Sakladığımız Veriler
        </h3>
        <div className="space-y-3">
          {dataTypes.map((data, index) => (
            <div
              key={index}
              className="rounded-md border border-green-200 bg-green-50 p-3"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="font-medium text-green-800">{data.type}</h4>
                  <p className="mt-1 text-sm text-green-700">{data.purpose}</p>
                  <p className="mt-1 text-xs text-green-600">
                    <strong>Örnek:</strong> {data.example}
                  </p>
                </div>
                <div className="text-xs text-green-600">
                  <Shield className="mr-1 inline h-4 w-4" />
                  Güvenli
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-lg font-medium text-gray-900">
          🚫 ASLA Saklamadığımız Veriler
        </h3>
        <div className="rounded-md border border-red-200 bg-red-50 p-4">
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            {notStoredData.map((item, index) => (
              <div
                key={index}
                className="flex items-center gap-2 text-sm text-red-800"
              >
                <AlertTriangle className="h-4 w-4 text-red-600" />
                <span>{item}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 rounded-md bg-red-100 p-3">
            <p className="text-sm text-red-800">
              <strong>Garanti:</strong> Yukarıdaki hassas bilgiler sisteme
              girilmeye çalışılırsa otomatik olarak engellenir ve reddedilir.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
