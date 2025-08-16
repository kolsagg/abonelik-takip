"use client";

import React from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface DashboardStatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  valueColor?: string;
  trend?: "up" | "down" | "neutral";
  isHighlight?: boolean;
}

export const DashboardStatsCard = React.memo<DashboardStatsCardProps>(
  ({
    title,
    value,
    subtitle,
    icon,
    valueColor = "text-foreground",
    trend = "neutral",
    isHighlight = false,
  }) => {
    const getTrendClass = () => {
      switch (trend) {
        case "up":
          return "text-green-600 dark:text-green-400";
        case "down":
          return "text-red-600 dark:text-red-400";
        default:
          return valueColor;
      }
    };

    return (
      <Card
        className={`group transform cursor-pointer transition-all duration-300 ease-in-out hover:scale-[1.02] hover:shadow-lg ${
          isHighlight
            ? "ring-primary/20 bg-primary/5 border-primary/20 hover:ring-primary/30 hover:bg-primary/10 ring-2"
            : "hover:border-primary/40 hover:shadow-primary/10"
        }`}
      >
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle
            className={`text-sm font-medium ${
              isHighlight ? "text-primary" : "text-muted-foreground"
            }`}
          >
            {title}
          </CardTitle>
          {icon && (
            <div
              className={`h-5 w-5 transform transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 ${
                isHighlight
                  ? "text-primary group-hover:text-primary/80"
                  : "text-muted-foreground group-hover:text-primary/70"
              }`}
            >
              {icon}
            </div>
          )}
        </CardHeader>
        <CardContent className="pb-4">
          <div
            className={`transform text-2xl font-bold tracking-tight transition-all duration-300 group-hover:scale-105 sm:text-3xl ${getTrendClass()} ${
              isHighlight
                ? "animate-pulse sm:text-4xl"
                : "group-hover:animate-pulse"
            }`}
          >
            {value}
          </div>
          {subtitle && (
            <p
              className={`mt-2 text-xs leading-relaxed break-words sm:text-sm ${
                isHighlight ? "text-primary/70" : "text-muted-foreground"
              }`}
            >
              {subtitle}
            </p>
          )}
        </CardContent>
      </Card>
    );
  }
);

DashboardStatsCard.displayName = "DashboardStatsCard";
