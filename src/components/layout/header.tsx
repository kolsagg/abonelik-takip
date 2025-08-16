"use client";

import { Menu, Home, CreditCard, Wallet, Settings } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { ThemeToggle, MobileThemeToggle } from "@/components/ui/theme-toggle";
import { useActiveRoute } from "@/hooks/useActiveRoute";
import { cn } from "@/lib/utils";

const navigationItems = [
  {
    name: "Ana Panel",
    href: "/",
    icon: Home,
  },
  {
    name: "Abonelikler",
    href: "/abonelikler",
    icon: CreditCard,
  },
  {
    name: "Ödeme Yöntemleri",
    href: "/odeme-yontemleri",
    icon: Wallet,
  },
  {
    name: "Ayarlar",
    href: "/ayarlar",
    icon: Settings,
  },
];

export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const { isActive } = useActiveRoute();

  return (
    <header className="bg-background/95 supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50 w-full border-b backdrop-blur">
      <div className="container flex h-16 items-center justify-between px-4">
        {/* Logo */}
        <div className="flex items-center space-x-2">
          <CreditCard className="h-6 w-6" />
          <Link href="/" className="text-xl font-bold">
            Abonelik Takip
          </Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden items-center space-x-6 md:flex">
          {navigationItems.map(item => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group hover:text-primary flex transform items-center space-x-2 text-sm font-medium transition-all duration-300 ease-in-out hover:scale-105",
                  active
                    ? "text-primary font-semibold"
                    : "text-muted-foreground"
                )}
              >
                <Icon className="h-4 w-4 transform transition-all duration-300 group-hover:scale-110 group-hover:rotate-6" />
                <span className="transform transition-all duration-300 group-hover:translate-x-1">
                  {item.name}
                </span>
              </Link>
            );
          })}
          <div className="border-border ml-4 border-l pl-4">
            <ThemeToggle />
          </div>
        </nav>

        {/* Mobile Navigation */}
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild className="md:hidden">
            <Button variant="ghost" size="icon">
              <Menu className="h-5 w-5" />
              <span className="sr-only">Menüyü aç</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[300px] sm:w-[400px]">
            <div className="flex flex-col space-y-4 py-4">
              <div className="flex items-center space-x-2 px-4">
                <CreditCard className="h-5 w-5" />
                <span className="font-semibold">Abonelik Takip</span>
              </div>
              <Separator />
              <nav className="flex flex-col space-y-2 px-4">
                {navigationItems.map(item => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "group hover:text-primary flex transform items-center space-x-3 rounded-lg px-2 py-2 text-sm font-medium transition-all duration-300 ease-in-out hover:translate-x-1 hover:scale-[1.02]",
                        active
                          ? "text-primary bg-primary/10 font-semibold"
                          : "text-muted-foreground hover:bg-secondary"
                      )}
                      onClick={() => setIsOpen(false)}
                    >
                      <Icon className="h-4 w-4 transform transition-all duration-300 group-hover:scale-110 group-hover:rotate-12" />
                      <span className="transform transition-all duration-300 group-hover:translate-x-1">
                        {item.name}
                      </span>
                    </Link>
                  );
                })}
                <Separator className="my-2" />
                <MobileThemeToggle />
              </nav>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
