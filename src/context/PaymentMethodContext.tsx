"use client";

import React, { createContext, useContext, useReducer, ReactNode } from "react";

import {
  validatePaymentMethod,
  businessRules,
  errorHandler,
  ValidationError,
  BusinessRuleError,
} from "@/lib/validation";
import {
  PaymentMethod,
  CreatePaymentMethodInput,
  UpdatePaymentMethodInput,
  Subscription,
} from "@/types";

// Context State Tipi
interface PaymentMethodState {
  paymentMethods: PaymentMethod[];
  loading: boolean;
  error: string | null;
}

// Context Actions
type PaymentMethodAction =
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "LOAD_PAYMENT_METHODS"; payload: PaymentMethod[] }
  | { type: "ADD_PAYMENT_METHOD"; payload: PaymentMethod }
  | { type: "UPDATE_PAYMENT_METHOD"; payload: UpdatePaymentMethodInput }
  | { type: "DELETE_PAYMENT_METHOD"; payload: string }
  | { type: "TOGGLE_PAYMENT_METHOD"; payload: string }
  | { type: "CLEAR_ALL_PAYMENT_METHODS" }
  | { type: "BULK_UPDATE_PAYMENT_METHODS"; payload: PaymentMethod[] }
  | { type: "BULK_DELETE_PAYMENT_METHODS"; payload: string[] };

// Initial State
const initialState: PaymentMethodState = {
  paymentMethods: [],
  loading: false,
  error: null,
};

// Reducer Function
function paymentMethodReducer(
  state: PaymentMethodState,
  action: PaymentMethodAction
): PaymentMethodState {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, loading: action.payload };

    case "SET_ERROR":
      return { ...state, error: action.payload, loading: false };

    case "LOAD_PAYMENT_METHODS":
      return {
        ...state,
        paymentMethods: action.payload,
        loading: false,
        error: null,
      };

    case "ADD_PAYMENT_METHOD":
      return {
        ...state,
        paymentMethods: [...state.paymentMethods, action.payload],
        error: null,
      };

    case "UPDATE_PAYMENT_METHOD":
      return {
        ...state,
        paymentMethods: state.paymentMethods.map(paymentMethod =>
          paymentMethod.id === action.payload.id
            ? { ...paymentMethod, ...action.payload }
            : paymentMethod
        ),
        error: null,
      };

    case "DELETE_PAYMENT_METHOD":
      return {
        ...state,
        paymentMethods: state.paymentMethods.filter(
          paymentMethod => paymentMethod.id !== action.payload
        ),
        error: null,
      };

    case "TOGGLE_PAYMENT_METHOD":
      return {
        ...state,
        paymentMethods: state.paymentMethods.map(paymentMethod =>
          paymentMethod.id === action.payload
            ? { ...paymentMethod, isActive: !paymentMethod.isActive }
            : paymentMethod
        ),
        error: null,
      };

    case "CLEAR_ALL_PAYMENT_METHODS":
      return {
        ...state,
        paymentMethods: [],
        error: null,
      };

    case "BULK_UPDATE_PAYMENT_METHODS":
      return {
        ...state,
        paymentMethods: action.payload,
        error: null,
      };

    case "BULK_DELETE_PAYMENT_METHODS":
      return {
        ...state,
        paymentMethods: state.paymentMethods.filter(
          paymentMethod => !action.payload.includes(paymentMethod.id)
        ),
        error: null,
      };

    default:
      return state;
  }
}

// Context Type
interface PaymentMethodContextType {
  state: PaymentMethodState;
  // Action Methods
  loadPaymentMethods: (paymentMethods: PaymentMethod[]) => void;
  addPaymentMethod: (paymentMethod: CreatePaymentMethodInput) => Promise<void>;
  updatePaymentMethod: (
    paymentMethodData: UpdatePaymentMethodInput
  ) => Promise<void>;
  deletePaymentMethod: (
    id: string,
    subscriptions?: Subscription[]
  ) => Promise<void>;
  togglePaymentMethodActive: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  // Bulk Operations
  clearAllPaymentMethods: () => void;
  bulkUpdatePaymentMethods: (paymentMethods: PaymentMethod[]) => void;
  bulkDeletePaymentMethods: (ids: string[]) => void;
  // Computed Values
  activePaymentMethodsCount: number;
  getPaymentMethodById: (id: string) => PaymentMethod | undefined;
  getActivePaymentMethods: () => PaymentMethod[];
}

// Create Context
const PaymentMethodContext = createContext<PaymentMethodContextType | null>(
  null
);

// Context Provider Props
interface PaymentMethodProviderProps {
  children: ReactNode;
}

// Context Provider Component
export function PaymentMethodProvider({
  children,
}: PaymentMethodProviderProps) {
  const [state, dispatch] = useReducer(paymentMethodReducer, initialState);

  // Action Methods
  const loadPaymentMethods = (paymentMethods: PaymentMethod[]) => {
    dispatch({ type: "LOAD_PAYMENT_METHODS", payload: paymentMethods });
  };

  const addPaymentMethod = async (
    paymentMethodData: CreatePaymentMethodInput
  ) => {
    try {
      setLoading(true);

      // Validate input data
      const validation = validatePaymentMethod.create(paymentMethodData);
      if (!validation.isValid) {
        const errorMessage = errorHandler.formatValidationErrors(
          validation.errors
        );
        throw new ValidationError(
          errorMessage,
          "paymentMethod",
          "VALIDATION_FAILED"
        );
      }

      // Check business rules
      businessRules.checkDuplicatePaymentMethod(
        paymentMethodData.name,
        state.paymentMethods
      );

      const newPaymentMethod: PaymentMethod = {
        ...paymentMethodData,
        id: crypto.randomUUID(),
      };

      // Validate the complete payment method object
      const finalValidation = validatePaymentMethod.full(newPaymentMethod);
      if (!finalValidation.isValid) {
        const errorMessage = errorHandler.formatValidationErrors(
          finalValidation.errors
        );
        throw new ValidationError(
          errorMessage,
          "paymentMethod",
          "VALIDATION_FAILED"
        );
      }

      dispatch({ type: "ADD_PAYMENT_METHOD", payload: newPaymentMethod });
      setError(null);
    } catch (error) {
      const errorMessage = errorHandler.createUserFriendlyMessage(error);
      errorHandler.logError(error, "addPaymentMethod");
      dispatch({
        type: "SET_ERROR",
        payload: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  const updatePaymentMethod = async (
    paymentMethodData: UpdatePaymentMethodInput
  ) => {
    try {
      setLoading(true);

      // Validate update input
      const validation = validatePaymentMethod.update(paymentMethodData);
      if (!validation.isValid) {
        const errorMessage = errorHandler.formatValidationErrors(
          validation.errors
        );
        throw new ValidationError(
          errorMessage,
          "paymentMethod",
          "VALIDATION_FAILED"
        );
      }

      // Check if payment method exists
      const existingPaymentMethod = state.paymentMethods.find(
        pm => pm.id === paymentMethodData.id
      );
      if (!existingPaymentMethod) {
        throw new BusinessRuleError(
          `Payment method with ID ${paymentMethodData.id} not found`,
          "PAYMENT_METHOD_NOT_FOUND"
        );
      }

      // Check business rules if name is being changed
      if (
        paymentMethodData.name &&
        paymentMethodData.name !== existingPaymentMethod.name
      ) {
        const otherPaymentMethods = state.paymentMethods.filter(
          pm => pm.id !== paymentMethodData.id
        );
        businessRules.checkDuplicatePaymentMethod(
          paymentMethodData.name,
          otherPaymentMethods
        );
      }

      dispatch({ type: "UPDATE_PAYMENT_METHOD", payload: paymentMethodData });
      setError(null);
    } catch (error) {
      const errorMessage = errorHandler.createUserFriendlyMessage(error);
      errorHandler.logError(error, "updatePaymentMethod");
      dispatch({
        type: "SET_ERROR",
        payload: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  const deletePaymentMethod = async (
    id: string,
    subscriptions?: Subscription[]
  ) => {
    try {
      setLoading(true);

      // Validate ID
      if (!id || typeof id !== "string" || id.trim().length === 0) {
        throw new ValidationError(
          "Invalid payment method ID",
          "id",
          "INVALID_ID"
        );
      }

      // Check if payment method exists
      const existingPaymentMethod = state.paymentMethods.find(
        pm => pm.id === id
      );
      if (!existingPaymentMethod) {
        throw new BusinessRuleError(
          `Payment method with ID ${id} not found`,
          "PAYMENT_METHOD_NOT_FOUND"
        );
      }

      // Check if payment method is in use (if subscriptions are provided)
      if (subscriptions && subscriptions.length > 0) {
        businessRules.checkPaymentMethodInUse(id, subscriptions);
      }

      dispatch({ type: "DELETE_PAYMENT_METHOD", payload: id });
      setError(null);
    } catch (error) {
      const errorMessage = errorHandler.createUserFriendlyMessage(error);
      errorHandler.logError(error, "deletePaymentMethod");
      dispatch({
        type: "SET_ERROR",
        payload: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  const togglePaymentMethodActive = (id: string) => {
    dispatch({ type: "TOGGLE_PAYMENT_METHOD", payload: id });
  };

  const setLoading = (loading: boolean) => {
    dispatch({ type: "SET_LOADING", payload: loading });
  };

  const setError = (error: string | null) => {
    dispatch({ type: "SET_ERROR", payload: error });
  };

  // Bulk Operations
  const clearAllPaymentMethods = () => {
    dispatch({ type: "CLEAR_ALL_PAYMENT_METHODS" });
  };

  const bulkUpdatePaymentMethods = (paymentMethods: PaymentMethod[]) => {
    dispatch({ type: "BULK_UPDATE_PAYMENT_METHODS", payload: paymentMethods });
  };

  const bulkDeletePaymentMethods = (ids: string[]) => {
    dispatch({ type: "BULK_DELETE_PAYMENT_METHODS", payload: ids });
  };

  // Computed Values
  const activePaymentMethodsCount = state.paymentMethods.filter(
    method => method.isActive
  ).length;

  const getPaymentMethodById = (id: string): PaymentMethod | undefined => {
    return state.paymentMethods.find(method => method.id === id);
  };

  const getActivePaymentMethods = (): PaymentMethod[] => {
    return state.paymentMethods.filter(method => method.isActive);
  };

  // Context Value
  const contextValue: PaymentMethodContextType = {
    state,
    loadPaymentMethods,
    addPaymentMethod,
    updatePaymentMethod,
    deletePaymentMethod,
    togglePaymentMethodActive,
    setLoading,
    setError,
    clearAllPaymentMethods,
    bulkUpdatePaymentMethods,
    bulkDeletePaymentMethods,
    activePaymentMethodsCount,
    getPaymentMethodById,
    getActivePaymentMethods,
  };

  return (
    <PaymentMethodContext.Provider value={contextValue}>
      {children}
    </PaymentMethodContext.Provider>
  );
}

// Custom Hook
export function usePaymentMethodsContext() {
  const context = useContext(PaymentMethodContext);
  if (!context) {
    throw new Error(
      "usePaymentMethods must be used within a PaymentMethodProvider"
    );
  }
  return context;
}
