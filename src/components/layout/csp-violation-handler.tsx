"use client";

import { useEffect } from "react";

import { cspReporter } from "@/lib/security";

/**
 * CSP Violation Handler Component
 * CSP ihlallerini yakalar ve raporlar
 */
export const CSPViolationHandler = () => {
  useEffect(() => {
    // CSP violation event listener
    const handleSecurityPolicyViolation = (
      event: SecurityPolicyViolationEvent
    ) => {
      cspReporter.handleViolation(event);
    };

    // Browser desteği kontrol et
    if (
      typeof window !== "undefined" &&
      "SecurityPolicyViolationEvent" in window
    ) {
      document.addEventListener(
        "securitypolicyviolation",
        handleSecurityPolicyViolation as EventListener
      );
    }

    // Cleanup
    return () => {
      if (
        typeof window !== "undefined" &&
        "SecurityPolicyViolationEvent" in window
      ) {
        document.removeEventListener(
          "securitypolicyviolation",
          handleSecurityPolicyViolation as EventListener
        );
      }
    };
  }, []);

  // Bu component görsel bir şey render etmez
  return null;
};

export default CSPViolationHandler;
