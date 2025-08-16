"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import * as React from "react";

import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { theme, setTheme, systemTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Prevent hydration mismatch
  if (!mounted) {
    return (
      <Button
        variant="ghost"
        size="icon"
        className="h-9 w-9"
        disabled
        aria-label="Loading theme toggle"
      >
        <div className="bg-muted-foreground/20 h-4 w-4 animate-pulse rounded-full" />
        <span className="sr-only">Loading...</span>
      </Button>
    );
  }

  const currentTheme = theme === "system" ? systemTheme : theme;
  const isDark = currentTheme === "dark";

  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      className="group hover:bg-accent h-9 w-9 transform transition-all duration-300 hover:scale-110"
      aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
    >
      <Sun
        className={`h-4 w-4 transform transition-all duration-500 ${
          isDark
            ? "scale-0 rotate-90 opacity-0"
            : "scale-100 rotate-0 opacity-100"
        }`}
      />
      <Moon
        className={`absolute h-4 w-4 transform transition-all duration-500 ${
          isDark
            ? "scale-100 rotate-0 opacity-100"
            : "scale-0 -rotate-90 opacity-0"
        }`}
      />
      <span className="sr-only">
        {isDark ? "Switch to light theme" : "Switch to dark theme"}
      </span>
    </Button>
  );
}

// Mobile version with text
export function MobileThemeToggle() {
  const { theme, setTheme, systemTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center justify-between rounded-lg px-3 py-2">
        <span className="text-sm font-medium">Tema</span>
        <div className="bg-muted-foreground/20 h-4 w-4 animate-pulse rounded-full" />
      </div>
    );
  }

  const currentTheme = theme === "system" ? systemTheme : theme;
  const isDark = currentTheme === "dark";

  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
  };

  return (
    <button
      onClick={toggleTheme}
      className="group hover:bg-accent flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200"
      aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
    >
      <span>🌙 Tema</span>
      <div className="relative flex h-5 w-5 items-center justify-center">
        <Sun
          className={`absolute h-4 w-4 transform transition-all duration-500 ${
            isDark
              ? "scale-0 rotate-90 opacity-0"
              : "scale-100 rotate-0 opacity-100"
          }`}
        />
        <Moon
          className={`absolute h-4 w-4 transform transition-all duration-500 ${
            isDark
              ? "scale-100 rotate-0 opacity-100"
              : "scale-0 -rotate-90 opacity-0"
          }`}
        />
      </div>
    </button>
  );
}
