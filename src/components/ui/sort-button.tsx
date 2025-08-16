"use client";

import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { SortDirection } from "@/hooks/useFilters";

interface SortButtonProps {
  isActive: boolean;
  direction: SortDirection;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}

export const SortButton = ({
  isActive,
  direction,
  onClick,
  children,
  className = "",
}: SortButtonProps) => {
  const getIcon = () => {
    if (!isActive) return <ArrowUpDown className="ml-2 h-4 w-4" />;
    return direction === "asc" ? (
      <ArrowUp className="ml-2 h-4 w-4" />
    ) : (
      <ArrowDown className="ml-2 h-4 w-4" />
    );
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={onClick}
      className={`h-auto p-0 font-medium hover:bg-transparent ${className}`}
    >
      {children}
      {getIcon()}
    </Button>
  );
};
