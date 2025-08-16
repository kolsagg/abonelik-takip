import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";
import { CSPViolationHandler, Header } from "@/components/layout";
import { PrivacyNotice } from "@/components/privacy/privacy-notice";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { StorageMonitor } from "@/components/security/storage-monitor";
import { AppProvider } from "@/context";

// localStorage test utilities'ı development'ta yükle
if (process.env.NODE_ENV === "development") {
  import("@/lib/localStorage-test");
}

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Abonelik Takip",
  description: "Kişisel abonelik ve ödeme yönetimi uygulaması",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className="scroll-smooth" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        suppressHydrationWarning
      >
        <ThemeProvider>
          <AppProvider>
            <Header />
            <main className="min-h-screen">{children}</main>
            <CSPViolationHandler />
            <StorageMonitor />
            <PrivacyNotice />
          </AppProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
