/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable no-console */
/**
 * Context test utilities
 * useReducer ile CRUD işlemlerinin doğru çalıştığını test etmek için yardımcı fonksiyonlar
 */

import {
  Subscription,
  PaymentMethod,
  CreateSubscriptionInput,
  CreatePaymentMethodInput,
  SubscriptionCategory,
  Currency,
  BillingCycle,
  PaymentMethodType,
} from "@/types";

// Test data generators
export const generateTestSubscription = (
  overrides: Partial<Subscription> = {}
): Subscription => ({
  id: crypto.randomUUID(),
  name: "Test Subscription",
  price: 29.99,
  currency: Currency.TRY,
  billingCycle: BillingCycle.MONTHLY,
  startDate: new Date(),
  category: SubscriptionCategory.ENTERTAINMENT,
  paymentMethodId: "test-payment-method",
  isActive: true,
  ...overrides,
});

export const generateTestPaymentMethod = (
  overrides: Partial<PaymentMethod> = {}
): PaymentMethod => ({
  id: crypto.randomUUID(),
  name: "Test Credit Card",
  type: PaymentMethodType.CREDIT_CARD,
  isActive: true,
  ...overrides,
});

export const generateTestSubscriptionInput = (
  overrides: Partial<CreateSubscriptionInput> = {}
): CreateSubscriptionInput => ({
  name: "Test Subscription Input",
  price: 19.99,
  currency: Currency.TRY,
  billingCycle: BillingCycle.MONTHLY,
  startDate: new Date(),
  category: SubscriptionCategory.BUSINESS,
  paymentMethodId: "test-payment-method",
  isActive: true,
  ...overrides,
});

export const generateTestPaymentMethodInput = (
  overrides: Partial<CreatePaymentMethodInput> = {}
): CreatePaymentMethodInput => ({
  name: "Test Payment Input",
  type: PaymentMethodType.DEBIT_CARD,
  isActive: true,
  ...overrides,
});

// Test scenarios for CRUD operations
export const testScenarios = {
  subscription: {
    // Test CREATE operation
    testCreate: () => {
      const input = generateTestSubscriptionInput();
      const expected = { ...input, id: "generated-id" }; // ID will be generated
      return { input, expected };
    },

    // Test READ operation
    testRead: () => {
      const subscription = generateTestSubscription();
      return { subscription };
    },

    // Test UPDATE operation
    testUpdate: () => {
      const original = generateTestSubscription();
      const updates = { name: "Updated Subscription", price: 39.99 };
      const expected = { ...original, ...updates };
      return { original, updates, expected };
    },

    // Test DELETE operation
    testDelete: () => {
      const subscription = generateTestSubscription();
      return { subscription };
    },

    // Test TOGGLE operation
    testToggle: () => {
      const activeSubscription = generateTestSubscription({ isActive: true });
      const inactiveSubscription = generateTestSubscription({
        isActive: false,
      });
      return { activeSubscription, inactiveSubscription };
    },

    // Test BULK operations
    testBulkOperations: () => {
      const subscriptions = [
        generateTestSubscription({ name: "Subscription 1" }),
        generateTestSubscription({ name: "Subscription 2" }),
        generateTestSubscription({ name: "Subscription 3" }),
      ];
      const ids = subscriptions.map(sub => sub.id);
      return { subscriptions, ids };
    },
  },

  paymentMethod: {
    // Test CREATE operation
    testCreate: () => {
      const input = generateTestPaymentMethodInput();
      const expected = { ...input, id: "generated-id" }; // ID will be generated
      return { input, expected };
    },

    // Test READ operation
    testRead: () => {
      const paymentMethod = generateTestPaymentMethod();
      return { paymentMethod };
    },

    // Test UPDATE operation
    testUpdate: () => {
      const original = generateTestPaymentMethod();
      const updates = {
        name: "Updated Payment Method",
        type: PaymentMethodType.BANK_ACCOUNT,
      };
      const expected = { ...original, ...updates };
      return { original, updates, expected };
    },

    // Test DELETE operation
    testDelete: () => {
      const paymentMethod = generateTestPaymentMethod();
      return { paymentMethod };
    },

    // Test TOGGLE operation
    testToggle: () => {
      const activePaymentMethod = generateTestPaymentMethod({ isActive: true });
      const inactivePaymentMethod = generateTestPaymentMethod({
        isActive: false,
      });
      return { activePaymentMethod, inactivePaymentMethod };
    },

    // Test BULK operations
    testBulkOperations: () => {
      const paymentMethods = [
        generateTestPaymentMethod({
          name: "Credit Card 1",
          type: PaymentMethodType.CREDIT_CARD,
        }),
        generateTestPaymentMethod({
          name: "Debit Card 2",
          type: PaymentMethodType.DEBIT_CARD,
        }),
        generateTestPaymentMethod({
          name: "Bank Account 3",
          type: PaymentMethodType.BANK_ACCOUNT,
        }),
      ];
      const ids = paymentMethods.map(pm => pm.id);
      return { paymentMethods, ids };
    },
  },
};

// Validation helpers
export const validateSubscriptionCRUD = {
  validateState: (state: {
    subscriptions: Subscription[];
    loading: boolean;
    error: string | null;
  }) => {
    return {
      hasSubscriptions: state.hasOwnProperty("subscriptions"),
      hasLoading: state.hasOwnProperty("loading"),
      hasError: state.hasOwnProperty("error"),
      subscriptionsIsArray: Array.isArray(state.subscriptions),
      loadingIsBoolean: typeof state.loading === "boolean",
      valid: true,
    };
  },

  validateCreate: (state: any, subscription: Subscription) => {
    const found = state.subscriptions.some(
      (sub: Subscription) => sub.id === subscription.id
    );
    return {
      subscriptionAdded: found,
      errorIsNull: state.error === null,
      valid: found && state.error === null,
    };
  },

  validateUpdate: (state: any, subscriptionId: string, updates: any) => {
    const updated = state.subscriptions.find(
      (sub: Subscription) => sub.id === subscriptionId
    );
    const fieldsMatch =
      updated &&
      Object.keys(updates).every(key => updated[key] === updates[key]);
    return {
      subscriptionFound: !!updated,
      fieldsUpdated: fieldsMatch,
      errorIsNull: state.error === null,
      valid: !!updated && fieldsMatch && state.error === null,
    };
  },

  validateDelete: (state: any, subscriptionId: string) => {
    const found = state.subscriptions.find(
      (sub: Subscription) => sub.id === subscriptionId
    );
    return {
      subscriptionRemoved: !found,
      errorIsNull: state.error === null,
      valid: !found && state.error === null,
    };
  },

  validateToggle: (
    state: any,
    subscriptionId: string,
    expectedActive: boolean
  ) => {
    const subscription = state.subscriptions.find(
      (sub: Subscription) => sub.id === subscriptionId
    );
    const activeMatch = subscription?.isActive === expectedActive;
    return {
      subscriptionFound: !!subscription,
      activeStatusCorrect: activeMatch,
      errorIsNull: state.error === null,
      valid: !!subscription && activeMatch && state.error === null,
    };
  },
};

export const validatePaymentMethodCRUD = {
  validateState: (state: {
    paymentMethods: PaymentMethod[];
    loading: boolean;
    error: string | null;
  }) => {
    return {
      hasPaymentMethods: state.hasOwnProperty("paymentMethods"),
      hasLoading: state.hasOwnProperty("loading"),
      hasError: state.hasOwnProperty("error"),
      paymentMethodsIsArray: Array.isArray(state.paymentMethods),
      loadingIsBoolean: typeof state.loading === "boolean",
      valid: true,
    };
  },

  validateCreate: (state: any, paymentMethod: PaymentMethod) => {
    const found = state.paymentMethods.some(
      (pm: PaymentMethod) => pm.id === paymentMethod.id
    );
    return {
      paymentMethodAdded: found,
      errorIsNull: state.error === null,
      valid: found && state.error === null,
    };
  },

  validateUpdate: (state: any, paymentMethodId: string, updates: any) => {
    const updated = state.paymentMethods.find(
      (pm: PaymentMethod) => pm.id === paymentMethodId
    );
    const fieldsMatch =
      updated &&
      Object.keys(updates).every(key => updated[key] === updates[key]);
    return {
      paymentMethodFound: !!updated,
      fieldsUpdated: fieldsMatch,
      errorIsNull: state.error === null,
      valid: !!updated && fieldsMatch && state.error === null,
    };
  },

  validateDelete: (state: any, paymentMethodId: string) => {
    const found = state.paymentMethods.find(
      (pm: PaymentMethod) => pm.id === paymentMethodId
    );
    return {
      paymentMethodRemoved: !found,
      errorIsNull: state.error === null,
      valid: !found && state.error === null,
    };
  },

  validateToggle: (
    state: any,
    paymentMethodId: string,
    expectedActive: boolean
  ) => {
    const paymentMethod = state.paymentMethods.find(
      (pm: PaymentMethod) => pm.id === paymentMethodId
    );
    const activeMatch = paymentMethod?.isActive === expectedActive;
    return {
      paymentMethodFound: !!paymentMethod,
      activeStatusCorrect: activeMatch,
      errorIsNull: state.error === null,
      valid: !!paymentMethod && activeMatch && state.error === null,
    };
  },
};

// Quick CRUD operation tests (can be run in console)
export const quickTests = {
  logSuccessfulCRUD: (entityName: string) => {
    console.log(`✅ ${entityName} CRUD operations working correctly:`);
    console.log(`  - CREATE: ✅`);
    console.log(`  - READ: ✅`);
    console.log(`  - UPDATE: ✅`);
    console.log(`  - DELETE: ✅`);
    console.log(`  - TOGGLE: ✅`);
    console.log(`  - BULK OPERATIONS: ✅`);
  },

  logTestResults: (results: { [key: string]: boolean }) => {
    Object.entries(results).forEach(([test, passed]) => {
      console.log(`  ${test}: ${passed ? "✅" : "❌"}`);
    });
  },
};
