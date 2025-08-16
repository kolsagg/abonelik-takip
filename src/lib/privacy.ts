/**
 * Privacy ve Hassas Veri Koruması Utilities
 * Hassas verilerin tespit edilmesi ve korunması için fonksiyonlar
 */

// Hassas veri pattern'leri
const SENSITIVE_DATA_PATTERNS = {
  // Kart numarası patterns (Luhn algoritması ile uyumlu)
  creditCard: [
    /\b(?:4[0-9]{12}(?:[0-9]{3})?)\b/g, // Visa
    /\b(?:5[1-5][0-9]{2}|222[1-9]|22[3-9][0-9]|2[3-6][0-9]{2}|27[01][0-9]|2720)[0-9]{12}\b/g, // MasterCard
    /\b3[47][0-9]{13}\b/g, // American Express
    /\b3[0-9]{13}\b/g, // Diners Club
    /\b(?:2131|1800|35\d{3})\d{11}\b/g, // JCB
  ],

  // CVV/CVC kodları (yalnızca belirli field adları ile birlikte)
  cvv: /\b(?:cvv|cvc|security\s*code|güvenlik\s*kodu)[\s:=]+[0-9]{3,4}\b/gi,

  // SSN (Social Security Number) - US
  ssn: /\b(?:\d{3}-?\d{2}-?\d{4}|\d{9})\b/g,

  // TC Kimlik No - TR
  tcKimlik: /\b[1-9][0-9]{10}\b/g,

  // IBAN numaraları
  iban: /\bTR\d{2}\s?\d{4}\s?\d{4}\s?\d{4}\s?\d{4}\s?\d{4}\s?\d{2}\b/gi,

  // Email addresses (kısmen hassas)
  email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,

  // Telefon numaraları
  phone:
    /\b(?:\+90|0)?[\s\-\.]?5\d{2}[\s\-\.]?\d{3}[\s\-\.]?\d{2}[\s\-\.]?\d{2}\b/g,

  // Password-like patterns
  password: /(?:password|parola|şifre|pass|pwd)[\s:=]+[^\s]+/gi,

  // API Keys
  apiKey: /(?:api[_-]?key|apikey|access[_-]?token)[\s:=]+[a-zA-Z0-9_\-]{16,}/gi,

  // Potansiyel özel bilgiler
  personalInfo:
    /(?:doğum\s*tarihi|birth\s*date|mother\s*maiden|anne\s*kızlık)[\s:=]+[^\s]+/gi,
};

// Hassas kelime listesi
const SENSITIVE_KEYWORDS = [
  // Finansal terimler
  "creditcard",
  "credit-card",
  "kart-numarasi",
  "kartno",
  "card-number",
  "cvv",
  "cvc",
  "security-code",
  "guvenlik-kodu",
  "pin",
  "password",
  "parola",
  "sifre",
  "ssn",
  "social-security",
  "tc-kimlik",
  "kimlik-no",
  "bank-account",
  "banka-hesap",
  "iban",
  "routing",
  "swift",
  "bic",

  // Kişisel bilgiler
  "passport",
  "pasaport",
  "driving-license",
  "ehliyet",
  "birth-date",
  "dogum-tarihi",
  "mother-maiden",
  "anne-kizlik",
  "salary",
  "maas",
  "income",
  "gelir",

  // Güvenlik
  "api-key",
  "secret",
  "token",
  "private-key",
  "ozel-anahtar",
];

// Hassas veri tespit fonksiyonları
export const sensitiveDataDetector = {
  // String'de hassas veri kontrolü (field context ile)
  detectInString: (
    input: string,
    fieldName?: string
  ): { found: boolean; types: string[]; matches: string[] } => {
    const foundTypes: string[] = [];
    const matches: string[] = [];

    // Pattern-based detection
    Object.entries(SENSITIVE_DATA_PATTERNS).forEach(([type, patterns]) => {
      const patternArray = Array.isArray(patterns) ? patterns : [patterns];

      patternArray.forEach(pattern => {
        // CVV için özel kontrol - yalnızca CVV field'larında veya açık şekilde CVV belirtilmişse
        if (type === "cvv") {
          const isCvvField =
            fieldName &&
            /cvv|cvc|security.*code|güvenlik.*kodu/i.test(fieldName);
          const hasExplicitCvv =
            /\b(?:cvv|cvc|security\s*code|güvenlik\s*kodu)[\s:=]+[0-9]{3,4}\b/gi.test(
              input
            );

          if (!isCvvField && !hasExplicitCvv) {
            return; // CVV kontrolünü atla
          }
        }

        const found = input.match(pattern);
        if (found) {
          foundTypes.push(type);
          matches.push(...found);
        }
      });
    });

    // Keyword-based detection
    const lowerInput = input.toLowerCase();
    SENSITIVE_KEYWORDS.forEach(keyword => {
      if (lowerInput.includes(keyword)) {
        if (!foundTypes.includes("keyword")) {
          foundTypes.push("keyword");
        }
        matches.push(keyword);
      }
    });

    return {
      found: foundTypes.length > 0,
      types: [...new Set(foundTypes)], // Remove duplicates
      matches: [...new Set(matches)], // Remove duplicates
    };
  },

  // Object'te hassas veri kontrolü (recursive)
  detectInObject: (
    obj: unknown,
    path = ""
  ): {
    found: boolean;
    issues: Array<{ path: string; type: string; value: string }>;
  } => {
    const issues: Array<{ path: string; type: string; value: string }> = [];

    const scan = (current: unknown, currentPath: string) => {
      if (typeof current === "string") {
        const detection = sensitiveDataDetector.detectInString(current);
        if (detection.found) {
          detection.types.forEach(type => {
            issues.push({
              path: currentPath,
              type,
              value:
                current.substring(0, 50) + (current.length > 50 ? "..." : ""),
            });
          });
        }
      } else if (Array.isArray(current)) {
        current.forEach((item, index) => {
          scan(item, `${currentPath}[${index}]`);
        });
      } else if (current && typeof current === "object") {
        Object.entries(current).forEach(([key, value]) => {
          const newPath = currentPath ? `${currentPath}.${key}` : key;

          // Key name kontrolü
          const keyDetection = sensitiveDataDetector.detectInString(key);
          if (keyDetection.found) {
            issues.push({
              path: newPath,
              type: `key-${keyDetection.types.join(",")}`,
              value: key,
            });
          }

          scan(value, newPath);
        });
      }
    };

    scan(obj, path);

    return {
      found: issues.length > 0,
      issues,
    };
  },

  // Field name'lerin hassaslık kontrolü
  isFieldNameSensitive: (fieldName: string): boolean => {
    const detection = sensitiveDataDetector.detectInString(
      fieldName,
      fieldName
    );
    return detection.found;
  },

  // Field bazlı güvenli veri kontrolü
  isValueSafeForField: (value: string, fieldName: string): boolean => {
    // Price ve benzer numeric field'lar için özel kontrol
    const numericFields = [
      "price",
      "amount",
      "cost",
      "fee",
      "total",
      "fiyat",
      "tutar",
    ];
    if (numericFields.some(field => fieldName.toLowerCase().includes(field))) {
      // Numeric field'larda sadece gerçekten tehlikeli pattern'leri kontrol et
      const creditCardDetection = SENSITIVE_DATA_PATTERNS.creditCard.some(
        pattern => pattern.test(value)
      );
      const explicitCvv =
        /\b(?:cvv|cvc|security\s*code|güvenlik\s*kodu)[\s:=]+[0-9]{3,4}\b/gi.test(
          value
        );

      return !creditCardDetection && !explicitCvv;
    }

    // Diğer field'lar için normal kontrol
    const detection = sensitiveDataDetector.detectInString(value, fieldName);
    return !detection.found;
  },
};

// Veri temizleme fonksiyonları
export const dataCleanup = {
  // Hassas veriyi maskeleme
  maskSensitiveData: (input: string): string => {
    let cleaned = input;

    // Kart numaraları maskeleme (son 4 hanesi hariç)
    SENSITIVE_DATA_PATTERNS.creditCard.forEach(pattern => {
      cleaned = cleaned.replace(pattern, match => {
        if (match.length >= 8) {
          return "*".repeat(match.length - 4) + match.slice(-4);
        }
        return "*".repeat(match.length);
      });
    });

    // Email maskeleme
    cleaned = cleaned.replace(SENSITIVE_DATA_PATTERNS.email, match => {
      const [local, domain] = match.split("@");
      const maskedLocal =
        local.charAt(0) +
        "*".repeat(Math.max(0, local.length - 2)) +
        local.slice(-1);
      return `${maskedLocal}@${domain}`;
    });

    // Telefon maskeleme
    cleaned = cleaned.replace(SENSITIVE_DATA_PATTERNS.phone, match => {
      return (
        match.slice(0, 3) +
        "*".repeat(Math.max(0, match.length - 6)) +
        match.slice(-3)
      );
    });

    return cleaned;
  },

  // Hassas veriyi tamamen kaldırma
  removeSensitiveData: (input: string): string => {
    let cleaned = input;

    // Kart numaralarını kaldır
    SENSITIVE_DATA_PATTERNS.creditCard.forEach(pattern => {
      cleaned = cleaned.replace(pattern, "[REDACTED-CARD]");
    });

    // CVV kodlarını kaldır
    cleaned = cleaned.replace(SENSITIVE_DATA_PATTERNS.cvv, "[REDACTED-CVV]");

    // SSN/TC Kimlik kaldır
    cleaned = cleaned.replace(SENSITIVE_DATA_PATTERNS.ssn, "[REDACTED-SSN]");
    cleaned = cleaned.replace(
      SENSITIVE_DATA_PATTERNS.tcKimlik,
      "[REDACTED-TC]"
    );

    // API keys kaldır
    cleaned = cleaned.replace(
      SENSITIVE_DATA_PATTERNS.apiKey,
      "[REDACTED-API-KEY]"
    );

    return cleaned;
  },

  // Object'ten hassas alanları kaldırma
  sanitizeObject: <T extends Record<string, unknown>>(obj: T): T => {
    if (!obj || typeof obj !== "object") return obj;

    const sanitized = { ...obj } as Record<string, unknown>;

    Object.keys(sanitized).forEach(key => {
      if (sensitiveDataDetector.isFieldNameSensitive(key)) {
        delete sanitized[key];
        console.warn(`Removed sensitive field: ${key}`);
      } else if (typeof sanitized[key] === "string") {
        const detection = sensitiveDataDetector.detectInString(sanitized[key]);
        if (detection.found) {
          sanitized[key] = dataCleanup.removeSensitiveData(sanitized[key]);
          console.warn(`Sanitized sensitive data in field: ${key}`);
        }
      } else if (Array.isArray(sanitized[key])) {
        sanitized[key] = sanitized[key].map(dataCleanup.sanitizeObject);
      } else if (
        typeof sanitized[key] === "object" &&
        sanitized[key] !== null
      ) {
        sanitized[key] = dataCleanup.sanitizeObject(
          sanitized[key] as Record<string, unknown>
        );
      }
    });

    return sanitized as T;
  },
};

// Privacy compliance utilities
export const privacyCompliance = {
  // KVKK/GDPR compliance check
  isDataProcessingCompliant: (dataType: string, purpose: string): boolean => {
    const allowedPurposes = [
      "subscription-management",
      "billing-cycle-calculation",
      "payment-reminder",
      "service-management",
    ];

    const sensitiveDataTypes = [
      "personal-identification",
      "payment-details",
      "biometric-data",
      "health-data",
    ];

    // Hassas veri için özel izin kontrolü
    if (sensitiveDataTypes.includes(dataType)) {
      return false; // Bu projede hassas veri işlenmemeli
    }

    return allowedPurposes.includes(purpose);
  },

  // Data retention policy
  shouldDataBeRetained: (dataAge: Date, dataType: string): boolean => {
    const now = new Date();
    const ageInDays = Math.floor(
      (now.getTime() - dataAge.getTime()) / (1000 * 60 * 60 * 24)
    );

    // Veri tiplerine göre saklama süreleri
    const retentionPeriods = {
      "subscription-data": 365 * 2, // 2 yıl
      "payment-reminders": 90, // 3 ay
      "app-preferences": 365, // 1 yıl
      "analytics-data": 30, // 1 ay
    };

    const maxAge =
      retentionPeriods[dataType as keyof typeof retentionPeriods] || 365;
    return ageInDays <= maxAge;
  },

  // Consent management
  validateConsent: (consentType: string): boolean => {
    // Bu projede sadece temel işlevsellik için gerekli minimum veri
    const allowedConsentTypes = [
      "necessary-cookies",
      "local-storage",
      "subscription-management",
    ];

    return allowedConsentTypes.includes(consentType);
  },
};

// Development modunda hassas veri uyarıları
export const developmentWarnings = {
  // Kod içinde hassas veri kontrolü
  scanCodeForSensitiveData: (code: string): string[] => {
    const warnings: string[] = [];

    // Hardcoded secrets
    if (
      /(?:password|api[_-]?key|secret)[\s]*[=:][\s]*['"`][^'"`]+['"`]/gi.test(
        code
      )
    ) {
      warnings.push("Potential hardcoded secrets detected in code");
    }

    // Console.log hassas veri
    if (/console\.log.*(?:password|card|ssn|token)/gi.test(code)) {
      warnings.push("Potential sensitive data in console.log");
    }

    // localStorage hassas veri
    if (/localStorage.*(?:password|card|ssn|token)/gi.test(code)) {
      warnings.push("Potential sensitive data stored in localStorage");
    }

    return warnings;
  },

  // Runtime hassas veri uyarısı
  warnIfSensitiveData: (data: unknown, context: string): void => {
    if (process.env.NODE_ENV === "development") {
      const detection = sensitiveDataDetector.detectInObject(data, context);
      if (detection.found) {
        console.warn("🚨 SENSITIVE DATA DETECTED:", {
          context,
          issues: detection.issues,
        });

        // Development modunda alert göster
        if (typeof window !== "undefined") {
          const message = `Sensitive data detected in ${context}. Check console for details.`;
          console.error(message);
        }
      }
    }
  },
};
