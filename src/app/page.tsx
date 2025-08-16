"use client";

import {
  CreditCard,
  Wallet,
  TrendingUp,
  Calendar,
  AlertTriangle,
  Clock,
  DollarSign,
} from "lucide-react";
import Link from "next/link";
import React from "react";

import { DashboardStatsCard } from "@/components/cards/dashboard-stats-card";
import { UpcomingPaymentCard } from "@/components/cards/upcoming-payment-card";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useDashboard } from "@/hooks/useDashboard";
import { formatCurrency } from "@/lib/cost-calculator";
import { Currency } from "@/types";
import "@/lib/localStorage-test"; // localStorage test utilities

const Home = React.memo(function Home() {
  // Dashboard hook ile tüm verileri al
  const {
    upcomingPaymentsSummary,
    upcomingPayments,
    formattedValues,
    subscriptionStats,
    paymentMethodStats,
    isLoading,
    hasError,
    error,
  } = useDashboard();
  return (
    <Container maxWidth="xl">
      {/* Header - Enhanced Visual Hierarchy */}
      <div className="mb-16 text-center">
        <h1 className="from-primary to-primary/70 mb-6 bg-gradient-to-r bg-clip-text text-5xl leading-tight font-bold text-transparent sm:text-6xl">
          Abonelik Takip
        </h1>
        <p className="text-muted-foreground mx-auto max-w-2xl text-xl leading-relaxed">
          Aboneliklerinizi ve ödeme yöntemlerinizi kolayca yönetin
        </p>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="mb-12 animate-pulse text-center">
          <div className="relative mx-auto mb-4 h-12 w-12">
            <div className="border-primary/30 border-t-primary absolute h-12 w-12 animate-spin rounded-full border-4"></div>
            <div className="border-primary/60 border-r-primary animation-delay-150 absolute h-12 w-12 animate-spin rounded-full border-4"></div>
            <div className="border-primary/90 border-b-primary animation-delay-300 absolute h-12 w-12 animate-spin rounded-full border-2"></div>
          </div>
          <p className="text-muted-foreground animation-delay-500 animate-bounce font-medium">
            Veriler yükleniyor...
          </p>
          <div className="mx-auto mt-2 h-1 w-32 overflow-hidden rounded-full bg-gray-200">
            <div className="from-primary/20 via-primary/60 to-primary/20 h-full w-full animate-pulse bg-gradient-to-r"></div>
          </div>
        </div>
      )}

      {/* Error State */}
      {hasError && (
        <div className="animate-in fade-in-0 slide-in-from-top-4 mb-12 rounded-lg border border-red-200 bg-red-50 p-4 text-center shadow-lg duration-300">
          <AlertTriangle className="mx-auto mb-2 h-6 w-6 animate-bounce text-red-600" />
          <p className="font-medium text-red-800">
            Veri yüklenirken hata oluştu: {error}
          </p>
          <div className="mx-auto mt-2 h-0.5 w-16 animate-pulse rounded-full bg-red-300"></div>
        </div>
      )}

      {/* Dashboard Summary Cards - Enhanced */}
      <div className="mb-16 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        <DashboardStatsCard
          title="Toplam Abonelik"
          value={subscriptionStats.totalCount}
          subtitle={`${subscriptionStats.activeCount} aktif, ${subscriptionStats.inactiveCount} pasif`}
          icon={<CreditCard className="h-5 w-5" />}
          trend="neutral"
        />

        <DashboardStatsCard
          title="Aylık Toplam"
          value={formattedValues.totalMonthlyCost}
          subtitle={`Ortalama: ${formattedValues.averageMonthlyCost}`}
          valueColor="text-green-600 dark:text-green-400"
          icon={<TrendingUp className="h-5 w-5" />}
          trend="up"
          isHighlight={true}
        />

        <DashboardStatsCard
          title="Yıllık Toplam"
          value={formattedValues.totalYearlyCost}
          subtitle="12 ay projeksiyon"
          valueColor="text-purple-600 dark:text-purple-400"
          icon={<DollarSign className="h-5 w-5" />}
          trend="up"
        />

        <DashboardStatsCard
          title="Bu Ay Ödeme"
          value={formattedValues.thisMonthTotal}
          subtitle={`Gelecek ay: ${formattedValues.nextMonthTotal}`}
          valueColor="text-orange-600 dark:text-orange-400"
          icon={<Calendar className="h-5 w-5" />}
          trend="neutral"
          isHighlight={
            upcomingPaymentsSummary.overdue.count > 0 ||
            upcomingPaymentsSummary.dueToday.count > 0
          }
        />
      </div>

      {/* Upcoming Payments Section */}
      {upcomingPayments.length > 0 && (
        <div className="mb-16">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-foreground mb-2 text-3xl font-bold">
                Yaklaşan Ödemeler
              </h2>
              <p className="text-muted-foreground">
                Önümüzdeki dönemde yapılacak ödemeler
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="px-3 py-1 text-sm">
                📋 {upcomingPayments.length} ödeme
              </Badge>
              {(upcomingPaymentsSummary.overdue.count > 0 ||
                upcomingPaymentsSummary.dueToday.count > 0) && (
                <Badge variant="destructive" className="animate-pulse">
                  ⚠️ Acil
                </Badge>
              )}
            </div>
          </div>

          {/* Payment Status Cards - Enhanced Critical Alerts */}
          <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {upcomingPaymentsSummary.overdue.count > 0 && (
              <Card className="animate-pulse border-red-300 bg-red-100/80 shadow-lg transition-shadow hover:shadow-xl dark:border-red-700 dark:bg-red-950/50">
                <CardHeader className="pb-3">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="h-5 w-5 animate-bounce text-red-700 dark:text-red-300" />
                    <CardTitle className="text-base font-semibold text-red-900 dark:text-red-200">
                      🚨 Gecikmiş Ödemeler
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="mb-2 text-3xl font-bold text-red-800 dark:text-red-200">
                    {upcomingPaymentsSummary.overdue.count}
                  </div>
                  <p className="text-sm font-semibold text-red-700 dark:text-red-300">
                    {formatCurrency(
                      upcomingPaymentsSummary.overdue.total,
                      Currency.TRY
                    )}
                  </p>
                </CardContent>
              </Card>
            )}

            {upcomingPaymentsSummary.dueToday.count > 0 && (
              <Card className="border-orange-300 bg-orange-100/70 shadow-md transition-shadow hover:shadow-lg dark:border-orange-700 dark:bg-orange-950/50">
                <CardHeader className="pb-3">
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-5 w-5 text-orange-700 dark:text-orange-300" />
                    <CardTitle className="text-base font-semibold text-orange-900 dark:text-orange-200">
                      ⚡ Bugün Ödenecek
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="mb-2 text-3xl font-bold text-orange-800 dark:text-orange-200">
                    {upcomingPaymentsSummary.dueToday.count}
                  </div>
                  <p className="text-sm font-semibold text-orange-700 dark:text-orange-300">
                    {formatCurrency(
                      upcomingPaymentsSummary.dueToday.total,
                      Currency.TRY
                    )}
                  </p>
                </CardContent>
              </Card>
            )}

            {upcomingPaymentsSummary.dueSoon.count > 0 && (
              <Card className="border-yellow-300 bg-yellow-50 transition-colors hover:bg-yellow-100/50 dark:border-yellow-700 dark:bg-yellow-950/40 dark:hover:bg-yellow-950/60">
                <CardHeader className="pb-3">
                  <div className="flex items-center space-x-2">
                    <Clock className="h-5 w-5 text-yellow-700 dark:text-yellow-300" />
                    <CardTitle className="text-base font-medium text-yellow-900 dark:text-yellow-200">
                      ⏰ 7 Gün İçinde
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="mb-2 text-2xl font-bold text-yellow-800 dark:text-yellow-200">
                    {upcomingPaymentsSummary.dueSoon.count}
                  </div>
                  <p className="text-sm font-medium text-yellow-700 dark:text-yellow-300">
                    {formatCurrency(
                      upcomingPaymentsSummary.dueSoon.total,
                      Currency.TRY
                    )}
                  </p>
                </CardContent>
              </Card>
            )}

            <Card className="border-blue-200 bg-blue-50/60 transition-colors hover:bg-blue-50 dark:border-blue-700 dark:bg-blue-950/40 dark:hover:bg-blue-950/60">
              <CardHeader className="pb-3">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  <CardTitle className="text-base font-medium text-blue-800 dark:text-blue-200">
                    📅 Bu Ay Toplam
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="mb-2 text-2xl font-bold text-blue-800 dark:text-blue-200">
                  {upcomingPaymentsSummary.dueThisMonth.count}
                </div>
                <p className="text-sm font-medium text-blue-600 dark:text-blue-300">
                  {formatCurrency(
                    upcomingPaymentsSummary.dueThisMonth.total,
                    Currency.TRY
                  )}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Recent Upcoming Payments List */}
          <Card>
            <CardHeader>
              <CardTitle>Yaklaşan İlk 5 Ödeme</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {upcomingPayments.slice(0, 5).map(payment => (
                  <UpcomingPaymentCard key={payment.id} payment={payment} />
                ))}
              </div>
              {upcomingPayments.length > 5 && (
                <div className="mt-4 text-center">
                  <Link
                    href="/abonelikler"
                    className="text-primary text-sm hover:underline"
                  >
                    Tüm yaklaşan ödemeleri görüntüle (
                    {upcomingPayments.length - 5} tane daha)
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="group hover:shadow-primary/10 transform cursor-pointer transition-all duration-300 ease-in-out hover:scale-[1.02] hover:shadow-lg">
          <Link href="/abonelikler">
            <CardHeader className="pb-3 text-center">
              <CreditCard className="text-primary mx-auto mb-2 h-8 w-8 transform transition-all duration-300 group-hover:scale-110 group-hover:-rotate-3" />
              <CardTitle>Abonelik Yönetimi</CardTitle>
              <CardDescription>
                Aboneliklerinizi görüntüleyin ve yönetin
                <div className="mt-1 text-xs">
                  {subscriptionStats.activeCount} aktif abonelik
                  {hasError && (
                    <span className="text-red-500"> (Hata var)</span>
                  )}
                </div>
              </CardDescription>
            </CardHeader>
          </Link>
        </Card>

        <Card className="group hover:shadow-primary/10 transform cursor-pointer transition-all duration-300 ease-in-out hover:scale-[1.02] hover:shadow-lg">
          <Link href="/odeme-yontemleri">
            <CardHeader className="pb-3 text-center">
              <Wallet className="text-primary mx-auto mb-2 h-8 w-8 transform transition-all duration-300 group-hover:scale-110 group-hover:rotate-3" />
              <CardTitle>Ödeme Yöntemleri</CardTitle>
              <CardDescription>
                Kart ve hesap bilgilerinizi düzenleyin
                <div className="mt-1 text-xs">
                  Aktif: {paymentMethodStats.active}/{paymentMethodStats.total}
                  {hasError && (
                    <span className="text-red-500"> (Hata var)</span>
                  )}
                </div>
              </CardDescription>
            </CardHeader>
          </Link>
        </Card>

        <Card className="group hover:shadow-primary/10 transform cursor-pointer transition-all duration-300 ease-in-out hover:scale-[1.02] hover:shadow-lg">
          <Link href="/ayarlar">
            <CardHeader className="pb-3 text-center">
              <TrendingUp className="text-primary mx-auto mb-2 h-8 w-8 transform transition-all duration-300 group-hover:scale-110 group-hover:-rotate-6" />
              <CardTitle>Ayarlar</CardTitle>
              <CardDescription>
                Uygulama tercihlerinizi ayarlayın
              </CardDescription>
            </CardHeader>
          </Link>
        </Card>
      </div>
    </Container>
  );
});

export default Home;
