"use client";

import { useEffect, useState } from "react";

import { securityAudit, secureStorage } from "@/lib/security";

interface StorageIssue {
  key: string;
  issue: string;
  severity: "low" | "medium" | "high";
  suggestion: string;
}

/**
 * Storage Monitor Component
 * localStorage güvenlik durumunu izler ve raporlar
 */
export const StorageMonitor = () => {
  const [issues, setIssues] = useState<StorageIssue[]>([]);
  const [storageSize, setStorageSize] = useState(0);
  const [quotaStatus, setQuotaStatus] = useState(true);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [isClient, setIsClient] = useState(false);

  // Storage audit çalıştır
  const performAudit = () => {
    try {
      const auditResults = securityAudit.auditStorageData();
      const enhancedIssues: StorageIssue[] = auditResults.map(result => {
        let severity: StorageIssue["severity"] = "low";
        let suggestion = "Consider reviewing this data.";

        switch (result.issue) {
          case "Data too large":
            severity = "high";
            suggestion = "Reduce data size or implement data archiving.";
            break;
          case "Potentially sensitive data":
            severity = "high";
            suggestion = "Remove sensitive information immediately.";
            break;
          case "Invalid JSON format":
            severity = "medium";
            suggestion = "Clear corrupted data and restart the application.";
            break;
        }

        return {
          key: result.key,
          issue: result.issue,
          severity,
          suggestion,
        };
      });

      setIssues(enhancedIssues);

      // Storage boyut kontrolü
      const size = secureStorage.getStorageSize();
      setStorageSize(size);

      // Quota kontrolü
      const quotaOk = secureStorage.checkQuota();
      setQuotaStatus(quotaOk);
    } catch (error) {
      console.error("Storage audit failed:", error);
    }
  };

  // Otomatik temizleme
  const performCleanup = () => {
    try {
      // Geçersiz JSON verilerini temizle
      issues.forEach(issue => {
        if (issue.issue === "Invalid JSON format") {
          secureStorage.removeItem(issue.key);
          console.warn(`Cleaned invalid data from key: ${issue.key}`);
        }
      });

      // Audit'i yeniden çalıştır
      performAudit();
    } catch (error) {
      console.error("Storage cleanup failed:", error);
    }
  };

  // Storage durumunu periyodik olarak kontrol et
  useEffect(() => {
    if (!isMonitoring) return;

    const interval = setInterval(() => {
      performAudit();
    }, 30000); // 30 saniyede bir kontrol

    // İlk audit
    performAudit();

    return () => clearInterval(interval);
  }, [isMonitoring]);

  // Component mount'ta bir kez audit çalıştır
  useEffect(() => {
    performAudit();
  }, []);

  // Client-side hydration kontrolü
  useEffect(() => {
    setIsClient(true);
    // Development modunda monitoring otomatik aktif olsun
    if (process.env.NODE_ENV === "development") {
      setIsMonitoring(true);
    }
  }, []);

  // Server-side rendering sırasında veya production'da hiçbir şey gösterme
  if (!isClient || process.env.NODE_ENV === "production") {
    return null;
  }

  return (
    <div className="fixed right-4 bottom-4 z-50">
      <div className="max-w-sm rounded-lg border bg-white p-4 shadow-lg">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-medium text-gray-900">Storage Monitor</h3>
          <button
            onClick={() => setIsMonitoring(!isMonitoring)}
            className={`rounded px-2 py-1 text-xs ${
              isMonitoring
                ? "bg-green-100 text-green-800"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            {isMonitoring ? "ON" : "OFF"}
          </button>
        </div>

        <div className="space-y-2 text-xs">
          <div>
            <span className="text-gray-600">Size: </span>
            <span
              className={
                storageSize > 1024 * 1024 ? "text-orange-600" : "text-green-600"
              }
            >
              {(storageSize / 1024).toFixed(1)}KB
            </span>
          </div>

          <div>
            <span className="text-gray-600">Quota: </span>
            <span className={quotaStatus ? "text-green-600" : "text-red-600"}>
              {quotaStatus ? "OK" : "FULL"}
            </span>
          </div>

          {issues.length > 0 && (
            <div>
              <div className="flex items-center justify-between">
                <span className="text-red-600">Issues: {issues.length}</span>
                <button
                  onClick={performCleanup}
                  className="rounded bg-red-100 px-2 py-0.5 text-xs text-red-800 hover:bg-red-200"
                >
                  Clean
                </button>
              </div>

              <div className="mt-1 max-h-20 overflow-y-auto">
                {issues.map((issue, index) => (
                  <div key={index} className="text-xs">
                    <span
                      className={`mr-1 inline-block h-2 w-2 rounded-full ${
                        issue.severity === "high"
                          ? "bg-red-500"
                          : issue.severity === "medium"
                            ? "bg-orange-500"
                            : "bg-yellow-500"
                      }`}
                    />
                    <span className="text-gray-700">
                      {issue.key.substring(0, 20)}...
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="border-t border-gray-200 pt-1">
            <button
              onClick={performAudit}
              className="w-full rounded bg-blue-100 px-2 py-1 text-xs text-blue-800 hover:bg-blue-200"
            >
              Audit Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Storage durumunu global olarak izleyecek hook
export const useStorageMonitor = () => {
  const [issues, setIssues] = useState<StorageIssue[]>([]);
  const [isHealthy, setIsHealthy] = useState(true);

  useEffect(() => {
    const checkHealth = () => {
      try {
        const auditResults = securityAudit.auditStorageData();
        const criticalIssues = auditResults.filter(
          result =>
            result.issue === "Potentially sensitive data" ||
            result.issue === "Data too large"
        );

        setIssues(
          criticalIssues.map(result => ({
            key: result.key,
            issue: result.issue,
            severity: "high" as const,
            suggestion: "Immediate action required",
          }))
        );

        setIsHealthy(criticalIssues.length === 0);
      } catch (error) {
        console.error("Storage health check failed:", error);
        setIsHealthy(false);
      }
    };

    // İlk kontrol
    checkHealth();

    // Production'da daha az sıklıkta kontrol et
    const interval = setInterval(
      checkHealth,
      process.env.NODE_ENV === "development" ? 10000 : 60000
    );

    return () => clearInterval(interval);
  }, []);

  return { issues, isHealthy };
};
