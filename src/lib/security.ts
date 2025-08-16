/**
 * Güvenlik ve sanitizasyon utility fonksiyonları
 */

// HTML karakterlerini escape etmek için
export const escapeHtml = (unsafe: string): string => {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

// XSS saldırılarına karşı input sanitizasyon
export const sanitizeInput = (input: string): string => {
  // HTML etiketlerini temizle
  const withoutTags = input.replace(/<[^>]*>/g, "");

  // Dangerous karakterleri escape et
  const escaped = escapeHtml(withoutTags);

  // Fazla boşlukları temizle
  const trimmed = escaped.trim().replace(/\s+/g, " ");

  return trimmed;
};

// JSON sanitizasyon ve validasyon
export const sanitizeJsonInput = (input: string): string => {
  try {
    // JSON string olarak parse edip yeniden stringify et
    const parsed = JSON.parse(input);
    return JSON.stringify(parsed);
  } catch {
    // Geçersiz JSON ise boş string döndür
    return "";
  }
};

// URL sanitizasyon
export const sanitizeUrl = (url: string): string => {
  try {
    const urlObj = new URL(url);
    // Sadece http ve https protokollerine izin ver
    if (!["http:", "https:"].includes(urlObj.protocol)) {
      return "";
    }
    return urlObj.toString();
  } catch {
    return "";
  }
};

// localStorage için güvenli veri okuma/yazma
export const secureStorage = {
  // Güvenli localStorage okuma
  getItem: <T>(key: string, defaultValue: T): T => {
    try {
      const item = localStorage.getItem(key);
      if (item === null) {
        return defaultValue;
      }

      // JSON parse'ı güvenli şekilde yap
      const parsed = JSON.parse(item);

      // Veri tipini kontrol et
      if (typeof parsed === typeof defaultValue) {
        return parsed;
      }

      // Tip uyuşmazlığı durumunda default değer döndür
      console.warn(
        `Type mismatch for localStorage key "${key}". Expected ${typeof defaultValue}, got ${typeof parsed}`
      );
      return defaultValue;
    } catch (error) {
      // Parse hatası durumunda
      console.error(`Error parsing localStorage item "${key}":`, error);

      // Bozuk veriyi temizle
      localStorage.removeItem(key);
      return defaultValue;
    }
  },

  // Güvenli localStorage yazma
  setItem: <T>(key: string, value: T): boolean => {
    try {
      // Değeri sanitize et
      const sanitized =
        typeof value === "string" ? sanitizeInput(value) : value;

      // JSON string'e çevir
      const serialized = JSON.stringify(sanitized);

      // localStorage'a kaydet
      localStorage.setItem(key, serialized);
      return true;
    } catch (error) {
      console.error(`Error saving to localStorage key "${key}":`, error);
      return false;
    }
  },

  // Güvenli localStorage silme
  removeItem: (key: string): boolean => {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`Error removing localStorage key "${key}":`, error);
      return false;
    }
  },

  // localStorage temizleme
  clear: (): boolean => {
    try {
      localStorage.clear();
      return true;
    } catch (error) {
      console.error("Error clearing localStorage:", error);
      return false;
    }
  },

  // localStorage boyut kontrolü (quota aşımını önlemek için)
  getStorageSize: (): number => {
    try {
      let total = 0;
      for (const key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          total += localStorage[key].length + key.length;
        }
      }
      return total;
    } catch {
      return 0;
    }
  },

  // localStorage quota kontrolü (yaklaşık 5MB limit)
  checkQuota: (): boolean => {
    const size = secureStorage.getStorageSize();
    const maxSize = 5 * 1024 * 1024; // 5MB
    return size < maxSize * 0.8; // %80 doluluk kontrolü
  },
};

// Form input validasyonu ve sanitizasyonu
export const secureFormInput = {
  // Text input sanitizasyon
  text: (input: string, maxLength: number = 100): string => {
    const sanitized = sanitizeInput(input);
    return sanitized.slice(0, maxLength);
  },

  // Number input validasyon ve sanitizasyon
  number: (
    input: string | number,
    min = 0,
    max = Number.MAX_SAFE_INTEGER
  ): number => {
    const num = typeof input === "string" ? parseFloat(input) : input;

    if (isNaN(num) || !isFinite(num)) {
      return min;
    }

    return Math.max(min, Math.min(max, num));
  },

  // Email validasyon
  email: (input: string): string => {
    const sanitized = sanitizeInput(input);
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(sanitized)) {
      return "";
    }

    return sanitized.toLowerCase();
  },

  // URL validasyon
  url: (input: string): string => {
    const sanitized = sanitizeInput(input);
    return sanitizeUrl(sanitized);
  },
};

// CSRF protection utilities
export const csrfProtection = {
  // Basit CSRF token oluşturma (client-side)
  generateToken: (): string => {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, "0")).join(
      ""
    );
  },

  // Session storage'da CSRF token saklama
  setToken: (token: string): void => {
    try {
      sessionStorage.setItem("csrf_token", token);
    } catch (error) {
      console.error("Error setting CSRF token:", error);
    }
  },

  // CSRF token doğrulama
  validateToken: (token: string): boolean => {
    try {
      const storedToken = sessionStorage.getItem("csrf_token");
      return storedToken === token && token.length === 64; // 32 byte = 64 hex char
    } catch (error) {
      console.error("Error validating CSRF token:", error);
      return false;
    }
  },
};

// Content Security Policy violation reporter
export const cspReporter = {
  // CSP violation'ları logla
  handleViolation: (event: SecurityPolicyViolationEvent): void => {
    console.error("CSP Violation:", {
      blockedURI: event.blockedURI,
      violatedDirective: event.violatedDirective,
      originalPolicy: event.originalPolicy,
      lineNumber: event.lineNumber,
      columnNumber: event.columnNumber,
      sourceFile: event.sourceFile,
    });

    // Production'da CSP violation'ları raporlama servisine gönderebilirsiniz
    // reportCSPViolation(event);
  },
};

// DOM güvenliği utilities
export const domSecurity = {
  // innerHTML yerine güvenli content setting
  setTextContent: (element: HTMLElement, content: string): void => {
    element.textContent = sanitizeInput(content);
  },

  // Güvenli HTML insertion (sadece belirli etiketlere izin ver)
  setInnerHTML: (element: HTMLElement, html: string): void => {
    // Sadece güvenli HTML etiketlerine izin ver
    // const allowedTags = ["b", "i", "strong", "em", "u", "br"];
    const cleanHtml = html.replace(
      /<(?!\/?(?:b|i|strong|em|u|br)\b)[^>]*>/gi,
      ""
    );
    element.innerHTML = cleanHtml;
  },
};

// Güvenlik audit fonksiyonları
export const securityAudit = {
  // localStorage'daki tüm verileri audit et
  auditStorageData: (): { key: string; issue: string }[] => {
    const issues: { key: string; issue: string }[] = [];

    try {
      for (const key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          const value = localStorage[key];

          // Çok büyük veri kontrolü
          if (value.length > 100000) {
            // 100KB
            issues.push({ key, issue: "Data too large" });
          }

          // Potansiyel hassas veri kontrolü
          const sensitivePatterns = [
            /password/i,
            /creditcard/i,
            /ssn/i,
            /social.security/i,
            /passport/i,
          ];

          if (
            sensitivePatterns.some(
              pattern => key.match(pattern) || value.match(pattern)
            )
          ) {
            issues.push({ key, issue: "Potentially sensitive data" });
          }

          // JSON parse kontrolü
          try {
            JSON.parse(value);
          } catch {
            issues.push({ key, issue: "Invalid JSON format" });
          }
        }
      }
    } catch (error) {
      console.error("Error during storage audit:", error);
    }

    return issues;
  },

  // Form güvenlik audit
  auditFormSecurity: (formElement: HTMLFormElement): string[] => {
    const issues: string[] = [];

    // HTTPS kontrolü
    if (formElement.action && !formElement.action.startsWith("https://")) {
      issues.push("Form action should use HTTPS");
    }

    // Input validasyon kontrolü
    const inputs = formElement.querySelectorAll("input, textarea, select");
    inputs.forEach(input => {
      const element = input as HTMLInputElement;

      // Parola alanları için özel kontroller
      if (element.type === "password") {
        if (!element.pattern) {
          issues.push(
            `Password field "${element.name}" should have pattern validation`
          );
        }
      }

      // Gerekli alanlar için kontrol
      if (element.required && !element.pattern && element.type === "text") {
        issues.push(`Required field "${element.name}" should have validation`);
      }
    });

    return issues;
  },
};
