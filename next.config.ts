import withBundleAnalyzer from "@next/bundle-analyzer";
import type { NextConfig } from "next";

const bundleAnalyzer = withBundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
});

const nextConfig: NextConfig = {
  // Performans Optimizasyonları
  compress: true, // Gzip sıkıştırma (swcMinify deprecated)

  // Image Optimization
  images: {
    formats: ["image/webp", "image/avif"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },

  // Bundle Optimizasyonu
  experimental: {
    optimizePackageImports: ["lucide-react"], // Tree shaking için
  },
  // Güvenlik Headers
  async headers() {
    return [
      {
        // Tüm rotalar için güvenlik başlıkları
        source: "/(.*)",
        headers: [
          // Clickjacking saldırılarına karşı koruma
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          // MIME type sniffing saldırılarına karşı
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          // XSS saldırılarına karşı tarayıcı korumasını etkinleştir
          {
            key: "X-XSS-Protection",
            value: "1; mode=block",
          },
          // Referrer bilgisi sızıntısını kontrol et
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          // DNS prefetching kontrolü (güvenlik için)
          {
            key: "X-DNS-Prefetch-Control",
            value: "off",
          },
          // İçerik güvenliği politikası (CSP)
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-eval' 'unsafe-inline'", // Next.js için gerekli
              "style-src 'self' 'unsafe-inline'", // Tailwind CSS için
              "img-src 'self' blob: data:",
              "font-src 'self'",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'",
              "frame-ancestors 'none'",
              "upgrade-insecure-requests",
            ].join("; "),
          },
          // Tarayıcı özelliklerini kısıtla
          {
            key: "Permissions-Policy",
            value: [
              "camera=()",
              "microphone=()",
              "geolocation=()",
              "interest-cohort=()",
              "payment=()",
              "usb=()",
            ].join(", "),
          },
        ],
      },
    ];
  },

  // HTTPS yönlendirmesi için (production'da)
  async redirects() {
    return [
      {
        source: "/(.*)",
        has: [
          {
            type: "header",
            key: "x-forwarded-proto",
            value: "http",
          },
        ],
        destination: "https://localhost:3000/:path*",
        permanent: false,
      },
    ];
  },

  // Development modunda güvenlik uyarılarını göster
  ...(process.env.NODE_ENV === "development" && {
    onDemandEntries: {
      // Sayfa dosyalarının bellekte tutulma süresi
      maxInactiveAge: 25 * 1000,
      // Aynı anda bellekte tutulacak maksimum sayfa sayısı
      pagesBufferLength: 2,
    },
  }),
};

export default bundleAnalyzer(nextConfig);
