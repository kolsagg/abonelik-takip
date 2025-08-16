/**
 * Veri validasyon ve hata yönetimi utilities
 * Enhanced with security features
 */

import { sanitizeInput, secureFormInput } from "@/lib/security";
import {
  Subscription,
  PaymentMethod,
  CreateSubscriptionInput,
  CreatePaymentMethodInput,
  UpdateSubscriptionInput,
  UpdatePaymentMethodInput,
  Currency,
  BillingCycle,
  SubscriptionCategory,
  PaymentMethodType,
} from "@/types";

// Custom Error Classes
export class ValidationError extends Error {
  public field: string;
  public code: string;

  constructor(message: string, field: string, code: string) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
    this.code = code;
  }
}

export class BusinessRuleError extends Error {
  public code: string;

  constructor(message: string, code: string) {
    super(message);
    this.name = "BusinessRuleError";
    this.code = code;
  }
}

// Validation Result Types
export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

export interface FieldValidationResult {
  isValid: boolean;
  error?: string;
}

// Basic Field Validators (Enhanced with Security)
export const validators = {
  required: (value: unknown, fieldName: string): FieldValidationResult => {
    if (value === undefined || value === null || value === "") {
      return {
        isValid: false,
        error: `${fieldName} is required`,
      };
    }
    return { isValid: true };
  },

  minLength: (
    value: string,
    min: number,
    fieldName: string
  ): FieldValidationResult => {
    if (typeof value !== "string") {
      return {
        isValid: false,
        error: `${fieldName} must be a string`,
      };
    }

    // Sanitize input before length check
    const sanitized = sanitizeInput(value);
    if (sanitized.length < min) {
      return {
        isValid: false,
        error: `${fieldName} must be at least ${min} characters long`,
      };
    }
    return { isValid: true };
  },

  maxLength: (
    value: string,
    max: number,
    fieldName: string
  ): FieldValidationResult => {
    if (typeof value !== "string") {
      return {
        isValid: false,
        error: `${fieldName} must be a string`,
      };
    }

    // Sanitize input before length check
    const sanitized = sanitizeInput(value);
    if (sanitized.length > max) {
      return {
        isValid: false,
        error: `${fieldName} must not exceed ${max} characters`,
      };
    }
    return { isValid: true };
  },

  // Güvenli text validator
  secureText: (
    value: string,
    maxLength: number,
    fieldName: string
  ): FieldValidationResult => {
    if (typeof value !== "string") {
      return {
        isValid: false,
        error: `${fieldName} must be a string`,
      };
    }

    const sanitized = secureFormInput.text(value, maxLength);
    if (sanitized !== value.trim()) {
      return {
        isValid: false,
        error: `${fieldName} contains unsafe characters`,
      };
    }

    if (sanitized.length === 0) {
      return {
        isValid: false,
        error: `${fieldName} cannot be empty after sanitization`,
      };
    }

    return { isValid: true };
  },

  positiveNumber: (value: number, fieldName: string): FieldValidationResult => {
    if (typeof value !== "number" || value <= 0) {
      return {
        isValid: false,
        error: `${fieldName} must be a positive number`,
      };
    }
    return { isValid: true };
  },

  validEnum: <T>(
    value: unknown,
    enumValues: T[],
    fieldName: string
  ): FieldValidationResult => {
    if (!enumValues.includes(value as T)) {
      return {
        isValid: false,
        error: `${fieldName} must be one of: ${enumValues.join(", ")}`,
      };
    }
    return { isValid: true };
  },

  validDate: (value: Date, fieldName: string): FieldValidationResult => {
    if (!(value instanceof Date) || isNaN(value.getTime())) {
      return {
        isValid: false,
        error: `${fieldName} must be a valid date`,
      };
    }
    return { isValid: true };
  },

  futureDate: (value: Date, fieldName: string): FieldValidationResult => {
    if (!(value instanceof Date) || value < new Date()) {
      return {
        isValid: false,
        error: `${fieldName} must be a future date`,
      };
    }
    return { isValid: true };
  },

  validId: (value: string, fieldName: string): FieldValidationResult => {
    if (typeof value !== "string" || value.trim().length === 0) {
      return {
        isValid: false,
        error: `${fieldName} must be a valid identifier`,
      };
    }
    return { isValid: true };
  },
};

// Subscription Validators
export const validateSubscription = {
  full: (subscription: Subscription): ValidationResult => {
    const errors: ValidationError[] = [];

    // ID validation
    const idResult = validators.required(subscription.id, "ID");
    if (!idResult.isValid) {
      errors.push(new ValidationError(idResult.error!, "id", "REQUIRED"));
    }

    // Name validation (with security)
    const nameRequired = validators.required(subscription.name, "Name");
    if (!nameRequired.isValid) {
      errors.push(new ValidationError(nameRequired.error!, "name", "REQUIRED"));
    } else {
      const secureNameCheck = validators.secureText(
        subscription.name,
        100,
        "Name"
      );
      if (!secureNameCheck.isValid) {
        errors.push(
          new ValidationError(
            secureNameCheck.error!,
            "name",
            "SECURITY_VIOLATION"
          )
        );
      }
    }

    // Price validation
    const priceResult = validators.positiveNumber(subscription.price, "Price");
    if (!priceResult.isValid) {
      errors.push(
        new ValidationError(priceResult.error!, "price", "POSITIVE_NUMBER")
      );
    }

    // Currency validation
    const currencyResult = validators.validEnum(
      subscription.currency,
      Object.values(Currency),
      "Currency"
    );
    if (!currencyResult.isValid) {
      errors.push(
        new ValidationError(currencyResult.error!, "currency", "INVALID_ENUM")
      );
    }

    // Billing cycle validation
    const billingResult = validators.validEnum(
      subscription.billingCycle,
      Object.values(BillingCycle),
      "Billing Cycle"
    );
    if (!billingResult.isValid) {
      errors.push(
        new ValidationError(
          billingResult.error!,
          "billingCycle",
          "INVALID_ENUM"
        )
      );
    }

    // Start date validation
    const dateResult = validators.validDate(
      subscription.startDate,
      "Start Date"
    );
    if (!dateResult.isValid) {
      errors.push(
        new ValidationError(dateResult.error!, "startDate", "INVALID_DATE")
      );
    }

    // Category validation
    const categoryResult = validators.validEnum(
      subscription.category,
      Object.values(SubscriptionCategory),
      "Category"
    );
    if (!categoryResult.isValid) {
      errors.push(
        new ValidationError(categoryResult.error!, "category", "INVALID_ENUM")
      );
    }

    // Payment method ID validation
    const paymentMethodResult = validators.required(
      subscription.paymentMethodId,
      "Payment Method ID"
    );
    if (!paymentMethodResult.isValid) {
      errors.push(
        new ValidationError(
          paymentMethodResult.error!,
          "paymentMethodId",
          "REQUIRED"
        )
      );
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  },

  create: (input: CreateSubscriptionInput): ValidationResult => {
    // CreateSubscription is same as Subscription without id
    const tempSubscription: Subscription = {
      ...input,
      id: "temp", // Temporary ID for validation
    };
    return validateSubscription.full(tempSubscription);
  },

  update: (input: UpdateSubscriptionInput): ValidationResult => {
    const errors: ValidationError[] = [];

    // ID is required for updates
    const idResult = validators.required(input.id, "ID");
    if (!idResult.isValid) {
      errors.push(new ValidationError(idResult.error!, "id", "REQUIRED"));
    }

    // Validate only provided fields
    if (input.name !== undefined) {
      const secureNameCheck = validators.secureText(input.name, 100, "Name");
      if (!secureNameCheck.isValid) {
        errors.push(
          new ValidationError(
            secureNameCheck.error!,
            "name",
            "SECURITY_VIOLATION"
          )
        );
      }
    }

    if (input.price !== undefined) {
      const priceResult = validators.positiveNumber(input.price, "Price");
      if (!priceResult.isValid) {
        errors.push(
          new ValidationError(priceResult.error!, "price", "POSITIVE_NUMBER")
        );
      }
    }

    if (input.currency !== undefined) {
      const currencyResult = validators.validEnum(
        input.currency,
        Object.values(Currency),
        "Currency"
      );
      if (!currencyResult.isValid) {
        errors.push(
          new ValidationError(currencyResult.error!, "currency", "INVALID_ENUM")
        );
      }
    }

    if (input.billingCycle !== undefined) {
      const billingResult = validators.validEnum(
        input.billingCycle,
        Object.values(BillingCycle),
        "Billing Cycle"
      );
      if (!billingResult.isValid) {
        errors.push(
          new ValidationError(
            billingResult.error!,
            "billingCycle",
            "INVALID_ENUM"
          )
        );
      }
    }

    if (input.startDate !== undefined) {
      const dateResult = validators.validDate(input.startDate, "Start Date");
      if (!dateResult.isValid) {
        errors.push(
          new ValidationError(dateResult.error!, "startDate", "INVALID_DATE")
        );
      }
    }

    if (input.category !== undefined) {
      const categoryResult = validators.validEnum(
        input.category,
        Object.values(SubscriptionCategory),
        "Category"
      );
      if (!categoryResult.isValid) {
        errors.push(
          new ValidationError(categoryResult.error!, "category", "INVALID_ENUM")
        );
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  },
};

// Payment Method Validators
export const validatePaymentMethod = {
  full: (paymentMethod: PaymentMethod): ValidationResult => {
    const errors: ValidationError[] = [];

    // ID validation
    const idResult = validators.required(paymentMethod.id, "ID");
    if (!idResult.isValid) {
      errors.push(new ValidationError(idResult.error!, "id", "REQUIRED"));
    }

    // Name validation (with security)
    const nameRequired = validators.required(paymentMethod.name, "Name");
    if (!nameRequired.isValid) {
      errors.push(new ValidationError(nameRequired.error!, "name", "REQUIRED"));
    } else {
      const secureNameCheck = validators.secureText(
        paymentMethod.name,
        50,
        "Name"
      );
      if (!secureNameCheck.isValid) {
        errors.push(
          new ValidationError(
            secureNameCheck.error!,
            "name",
            "SECURITY_VIOLATION"
          )
        );
      }
    }

    // Type validation
    const typeResult = validators.validEnum(
      paymentMethod.type,
      Object.values(PaymentMethodType),
      "Type"
    );
    if (!typeResult.isValid) {
      errors.push(
        new ValidationError(typeResult.error!, "type", "INVALID_ENUM")
      );
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  },

  create: (input: CreatePaymentMethodInput): ValidationResult => {
    const tempPaymentMethod: PaymentMethod = {
      ...input,
      id: "temp",
    };
    return validatePaymentMethod.full(tempPaymentMethod);
  },

  update: (input: UpdatePaymentMethodInput): ValidationResult => {
    const errors: ValidationError[] = [];

    // ID is required for updates
    const idResult = validators.required(input.id, "ID");
    if (!idResult.isValid) {
      errors.push(new ValidationError(idResult.error!, "id", "REQUIRED"));
    }

    // Validate only provided fields (with security)
    if (input.name !== undefined) {
      const secureNameCheck = validators.secureText(input.name, 50, "Name");
      if (!secureNameCheck.isValid) {
        errors.push(
          new ValidationError(
            secureNameCheck.error!,
            "name",
            "SECURITY_VIOLATION"
          )
        );
      }
    }

    if (input.type !== undefined) {
      const typeResult = validators.validEnum(
        input.type,
        Object.values(PaymentMethodType),
        "Type"
      );
      if (!typeResult.isValid) {
        errors.push(
          new ValidationError(typeResult.error!, "type", "INVALID_ENUM")
        );
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  },
};

// Business Rule Validators
export const businessRules = {
  checkPaymentMethodInUse: (
    paymentMethodId: string,
    subscriptions: Subscription[]
  ): void => {
    const inUse = subscriptions.some(
      sub => sub.paymentMethodId === paymentMethodId && sub.isActive
    );
    if (inUse) {
      throw new BusinessRuleError(
        "Cannot delete payment method that is in use by active subscriptions",
        "PAYMENT_METHOD_IN_USE"
      );
    }
  },

  checkDuplicateSubscription: (
    name: string,
    existingSubscriptions: Subscription[]
  ): void => {
    // Güvenli isim kontrolü
    const sanitizedName = sanitizeInput(name);
    const duplicate = existingSubscriptions.some(
      sub =>
        sanitizeInput(sub.name).toLowerCase() === sanitizedName.toLowerCase() &&
        sub.isActive
    );
    if (duplicate) {
      throw new BusinessRuleError(
        `Active subscription with name "${sanitizedName}" already exists`,
        "DUPLICATE_SUBSCRIPTION"
      );
    }
  },

  checkDuplicatePaymentMethod: (
    name: string,
    existingPaymentMethods: PaymentMethod[]
  ): void => {
    // Güvenli isim kontrolü
    const sanitizedName = sanitizeInput(name);
    const duplicate = existingPaymentMethods.some(
      pm =>
        sanitizeInput(pm.name).toLowerCase() === sanitizedName.toLowerCase() &&
        pm.isActive
    );
    if (duplicate) {
      throw new BusinessRuleError(
        `Active payment method with name "${sanitizedName}" already exists`,
        "DUPLICATE_PAYMENT_METHOD"
      );
    }
  },

  validatePriceLimit: (price: number, currency: Currency): void => {
    const limits = {
      [Currency.TRY]: 10000,
      [Currency.USD]: 1000,
      [Currency.EUR]: 1000,
    };

    if (price > limits[currency]) {
      throw new BusinessRuleError(
        `Price cannot exceed ${limits[currency]} ${currency}`,
        "PRICE_LIMIT_EXCEEDED"
      );
    }
  },
};

// Error Handling Utilities
export const errorHandler = {
  formatValidationErrors: (errors: ValidationError[]): string => {
    return errors.map(error => `${error.field}: ${error.message}`).join(", ");
  },

  getErrorMessage: (error: unknown): string => {
    if (error instanceof ValidationError) {
      return error.message;
    }
    if (error instanceof BusinessRuleError) {
      return error.message;
    }
    if (error instanceof Error) {
      return error.message;
    }
    return "An unexpected error occurred";
  },

  logError: (error: unknown, context: string): void => {
    console.error(`Error in ${context}:`, error);

    // In production, you might want to send to error reporting service
    // errorReporting.captureException(error, { context });
  },

  createUserFriendlyMessage: (error: unknown): string => {
    if (error instanceof ValidationError) {
      return `Lütfen ${error.field.toLowerCase()} alanını kontrol edin: ${error.message}`;
    }
    if (error instanceof BusinessRuleError) {
      return error.message;
    }
    return "Bir hata oluştu. Lütfen tekrar deneyin.";
  },
};
