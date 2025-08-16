"use client";

import React, { createContext, useContext, useReducer, ReactNode } from "react";

import { securityAudit, sanitizeInput } from "@/lib/security";
import {
  validateSubscription,
  businessRules,
  errorHandler,
  ValidationError,
  BusinessRuleError,
} from "@/lib/validation";
import {
  Subscription,
  CreateSubscriptionInput,
  UpdateSubscriptionInput,
} from "@/types";

// Context State Tipi
interface SubscriptionState {
  subscriptions: Subscription[];
  loading: boolean;
  error: string | null;
  securityStatus: {
    lastAudit: Date | null;
    hasIssues: boolean;
    isDataCorrupted: boolean;
  };
}

// Context Actions
type SubscriptionAction =
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "LOAD_SUBSCRIPTIONS"; payload: Subscription[] }
  | { type: "ADD_SUBSCRIPTION"; payload: Subscription }
  | { type: "UPDATE_SUBSCRIPTION"; payload: UpdateSubscriptionInput }
  | { type: "DELETE_SUBSCRIPTION"; payload: string }
  | { type: "TOGGLE_SUBSCRIPTION"; payload: string }
  | { type: "CLEAR_ALL_SUBSCRIPTIONS" }
  | { type: "BULK_UPDATE_SUBSCRIPTIONS"; payload: Subscription[] }
  | { type: "BULK_DELETE_SUBSCRIPTIONS"; payload: string[] }
  | {
      type: "UPDATE_SECURITY_STATUS";
      payload: { hasIssues: boolean; isDataCorrupted: boolean };
    }
  | { type: "PERFORM_SECURITY_AUDIT" };

// Initial State
const initialState: SubscriptionState = {
  subscriptions: [],
  loading: false,
  error: null,
  securityStatus: {
    lastAudit: null,
    hasIssues: false,
    isDataCorrupted: false,
  },
};

// Reducer Function
function subscriptionReducer(
  state: SubscriptionState,
  action: SubscriptionAction
): SubscriptionState {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, loading: action.payload };

    case "SET_ERROR":
      return { ...state, error: action.payload, loading: false };

    case "LOAD_SUBSCRIPTIONS":
      return {
        ...state,
        subscriptions: action.payload,
        loading: false,
        error: null,
      };

    case "ADD_SUBSCRIPTION":
      return {
        ...state,
        subscriptions: [...state.subscriptions, action.payload],
        error: null,
      };

    case "UPDATE_SUBSCRIPTION":
      return {
        ...state,
        subscriptions: state.subscriptions.map(subscription =>
          subscription.id === action.payload.id
            ? { ...subscription, ...action.payload }
            : subscription
        ),
        error: null,
      };

    case "DELETE_SUBSCRIPTION":
      return {
        ...state,
        subscriptions: state.subscriptions.filter(
          subscription => subscription.id !== action.payload
        ),
        error: null,
      };

    case "TOGGLE_SUBSCRIPTION":
      return {
        ...state,
        subscriptions: state.subscriptions.map(subscription =>
          subscription.id === action.payload
            ? { ...subscription, isActive: !subscription.isActive }
            : subscription
        ),
        error: null,
      };

    case "CLEAR_ALL_SUBSCRIPTIONS":
      return {
        ...state,
        subscriptions: [],
        error: null,
      };

    case "BULK_UPDATE_SUBSCRIPTIONS":
      return {
        ...state,
        subscriptions: action.payload,
        error: null,
      };

    case "BULK_DELETE_SUBSCRIPTIONS":
      return {
        ...state,
        subscriptions: state.subscriptions.filter(
          subscription => !action.payload.includes(subscription.id)
        ),
        error: null,
      };

    case "UPDATE_SECURITY_STATUS":
      return {
        ...state,
        securityStatus: {
          ...state.securityStatus,
          hasIssues: action.payload.hasIssues,
          isDataCorrupted: action.payload.isDataCorrupted,
          lastAudit: new Date(),
        },
      };

    case "PERFORM_SECURITY_AUDIT":
      // Security audit logic burada çalışacak
      return {
        ...state,
        securityStatus: {
          ...state.securityStatus,
          lastAudit: new Date(),
        },
      };

    default:
      return state;
  }
}

// Context Type
interface SubscriptionContextType {
  state: SubscriptionState;
  // Action Methods
  loadSubscriptions: (subscriptions: Subscription[]) => void;
  addSubscription: (subscription: CreateSubscriptionInput) => Promise<void>;
  updateSubscription: (
    subscriptionData: UpdateSubscriptionInput
  ) => Promise<void>;
  deleteSubscription: (id: string) => Promise<void>;
  toggleSubscriptionActive: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  // Bulk Operations
  clearAllSubscriptions: () => void;
  bulkUpdateSubscriptions: (subscriptions: Subscription[]) => void;
  bulkDeleteSubscriptions: (ids: string[]) => void;
  // Computed Values
  totalMonthlyAmount: number;
  totalYearlyAmount: number;
  activeSubscriptionsCount: number;
  upcomingPayments: Subscription[];
  // Security Functions
  performSecurityAudit: () => Promise<void>;
  getSecurityStatus: () => {
    hasIssues: boolean;
    isDataCorrupted: boolean;
    lastAudit: Date | null;
  };
}

// Create Context
const SubscriptionContext = createContext<SubscriptionContextType | null>(null);

// Context Provider Props
interface SubscriptionProviderProps {
  children: ReactNode;
}

// Context Provider Component
export function SubscriptionProvider({ children }: SubscriptionProviderProps) {
  const [state, dispatch] = useReducer(subscriptionReducer, initialState);

  // Action Methods
  const loadSubscriptions = (subscriptions: Subscription[]) => {
    dispatch({ type: "LOAD_SUBSCRIPTIONS", payload: subscriptions });
  };

  const addSubscription = async (subscriptionData: CreateSubscriptionInput) => {
    try {
      setLoading(true);

      // Validate input data
      const validation = validateSubscription.create(subscriptionData);
      if (!validation.isValid) {
        const errorMessage = errorHandler.formatValidationErrors(
          validation.errors
        );
        throw new ValidationError(
          errorMessage,
          "subscription",
          "VALIDATION_FAILED"
        );
      }

      // Check business rules
      businessRules.checkDuplicateSubscription(
        subscriptionData.name,
        state.subscriptions
      );
      businessRules.validatePriceLimit(
        subscriptionData.price,
        subscriptionData.currency
      );

      const newSubscription: Subscription = {
        ...subscriptionData,
        id: crypto.randomUUID(),
      };

      // Validate the complete subscription object
      const finalValidation = validateSubscription.full(newSubscription);
      if (!finalValidation.isValid) {
        const errorMessage = errorHandler.formatValidationErrors(
          finalValidation.errors
        );
        throw new ValidationError(
          errorMessage,
          "subscription",
          "VALIDATION_FAILED"
        );
      }

      dispatch({ type: "ADD_SUBSCRIPTION", payload: newSubscription });
      setError(null);
    } catch (error) {
      const errorMessage = errorHandler.createUserFriendlyMessage(error);
      errorHandler.logError(error, "addSubscription");
      dispatch({
        type: "SET_ERROR",
        payload: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  const updateSubscription = async (
    subscriptionData: UpdateSubscriptionInput
  ) => {
    try {
      setLoading(true);

      // Validate update input
      const validation = validateSubscription.update(subscriptionData);
      if (!validation.isValid) {
        const errorMessage = errorHandler.formatValidationErrors(
          validation.errors
        );
        throw new ValidationError(
          errorMessage,
          "subscription",
          "VALIDATION_FAILED"
        );
      }

      // Check if subscription exists
      const existingSubscription = state.subscriptions.find(
        sub => sub.id === subscriptionData.id
      );
      if (!existingSubscription) {
        throw new BusinessRuleError(
          `Subscription with ID ${subscriptionData.id} not found`,
          "SUBSCRIPTION_NOT_FOUND"
        );
      }

      // Check business rules if name is being changed
      if (
        subscriptionData.name &&
        subscriptionData.name !== existingSubscription.name
      ) {
        const otherSubscriptions = state.subscriptions.filter(
          sub => sub.id !== subscriptionData.id
        );
        businessRules.checkDuplicateSubscription(
          subscriptionData.name,
          otherSubscriptions
        );
      }

      // Check price limits if price or currency is being changed
      if (subscriptionData.price || subscriptionData.currency) {
        const price = subscriptionData.price ?? existingSubscription.price;
        const currency =
          subscriptionData.currency ?? existingSubscription.currency;
        businessRules.validatePriceLimit(price, currency);
      }

      dispatch({ type: "UPDATE_SUBSCRIPTION", payload: subscriptionData });
      setError(null);
    } catch (error) {
      const errorMessage = errorHandler.createUserFriendlyMessage(error);
      errorHandler.logError(error, "updateSubscription");
      dispatch({
        type: "SET_ERROR",
        payload: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  const deleteSubscription = async (id: string) => {
    try {
      setLoading(true);

      // Validate ID
      if (!id || typeof id !== "string" || id.trim().length === 0) {
        throw new ValidationError(
          "Invalid subscription ID",
          "id",
          "INVALID_ID"
        );
      }

      // Check if subscription exists
      const existingSubscription = state.subscriptions.find(
        sub => sub.id === id
      );
      if (!existingSubscription) {
        throw new BusinessRuleError(
          `Subscription with ID ${id} not found`,
          "SUBSCRIPTION_NOT_FOUND"
        );
      }

      dispatch({ type: "DELETE_SUBSCRIPTION", payload: id });
      setError(null);
    } catch (error) {
      const errorMessage = errorHandler.createUserFriendlyMessage(error);
      errorHandler.logError(error, "deleteSubscription");
      dispatch({
        type: "SET_ERROR",
        payload: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleSubscriptionActive = (id: string) => {
    dispatch({ type: "TOGGLE_SUBSCRIPTION", payload: id });
  };

  const setLoading = (loading: boolean) => {
    dispatch({ type: "SET_LOADING", payload: loading });
  };

  const setError = (error: string | null) => {
    dispatch({ type: "SET_ERROR", payload: error });
  };

  // Bulk Operations
  const clearAllSubscriptions = () => {
    dispatch({ type: "CLEAR_ALL_SUBSCRIPTIONS" });
  };

  const bulkUpdateSubscriptions = (subscriptions: Subscription[]) => {
    dispatch({ type: "BULK_UPDATE_SUBSCRIPTIONS", payload: subscriptions });
  };

  const bulkDeleteSubscriptions = (ids: string[]) => {
    dispatch({ type: "BULK_DELETE_SUBSCRIPTIONS", payload: ids });
  };

  // Computed Values
  const totalMonthlyAmount = state.subscriptions
    .filter(sub => sub.isActive)
    .reduce((total, subscription) => {
      const monthlyAmount =
        subscription.billingCycle === "monthly"
          ? subscription.price
          : subscription.price / 12;
      return total + monthlyAmount;
    }, 0);

  const totalYearlyAmount = totalMonthlyAmount * 12;

  const activeSubscriptionsCount = state.subscriptions.filter(
    sub => sub.isActive
  ).length;

  const upcomingPayments = state.subscriptions
    .filter(sub => sub.isActive)
    .sort(
      (a, b) =>
        new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
    )
    .slice(0, 5); // İlk 5 yaklaşan ödeme

  // Security Functions
  const performSecurityAudit = async (): Promise<void> => {
    try {
      dispatch({ type: "PERFORM_SECURITY_AUDIT" });

      // localStorage audit
      const auditResults = securityAudit.auditStorageData();

      // Data integrity kontrolü
      let hasIssues = auditResults.length > 0;
      let isDataCorrupted = false;

      // Subscription verilerinin bütünlüğünü kontrol et
      for (const subscription of state.subscriptions) {
        try {
          // Name field güvenlik kontrolü
          const sanitizedName = sanitizeInput(subscription.name);
          if (sanitizedName !== subscription.name) {
            hasIssues = true;
            console.warn(
              `Subscription name needs sanitization: ${subscription.id}`
            );
          }

          // Veri yapısı kontrolü
          const validation = validateSubscription.full(subscription);
          if (!validation.isValid) {
            isDataCorrupted = true;
            console.error(
              `Data corruption detected in subscription: ${subscription.id}`,
              validation.errors
            );
          }
        } catch (error) {
          isDataCorrupted = true;
          console.error(
            `Critical data error in subscription: ${subscription.id}`,
            error
          );
        }
      }

      // Security status güncelle
      dispatch({
        type: "UPDATE_SECURITY_STATUS",
        payload: { hasIssues, isDataCorrupted },
      });
    } catch (error) {
      console.error("Security audit failed:", error);
      dispatch({
        type: "UPDATE_SECURITY_STATUS",
        payload: { hasIssues: true, isDataCorrupted: true },
      });
    }
  };

  const getSecurityStatus = () => ({
    hasIssues: state.securityStatus.hasIssues,
    isDataCorrupted: state.securityStatus.isDataCorrupted,
    lastAudit: state.securityStatus.lastAudit,
  });

  // Context Value
  const contextValue: SubscriptionContextType = {
    state,
    loadSubscriptions,
    addSubscription,
    updateSubscription,
    deleteSubscription,
    toggleSubscriptionActive,
    setLoading,
    setError,
    clearAllSubscriptions,
    bulkUpdateSubscriptions,
    bulkDeleteSubscriptions,
    totalMonthlyAmount,
    totalYearlyAmount,
    activeSubscriptionsCount,
    upcomingPayments,
    performSecurityAudit,
    getSecurityStatus,
  };

  return (
    <SubscriptionContext.Provider value={contextValue}>
      {children}
    </SubscriptionContext.Provider>
  );
}

// Custom Hook
export function useSubscriptions() {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error(
      "useSubscriptions must be used within a SubscriptionProvider"
    );
  }
  return context;
}
