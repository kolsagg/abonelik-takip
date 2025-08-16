// Kategori enum'u
export enum SubscriptionCategory {
  ENTERTAINMENT = "Entertainment",
  BUSINESS = "Business",
  SERVICES = "Services",
  OTHER = "Other",
}

// Para birimi enum'u
export enum Currency {
  TRY = "TRY",
  USD = "USD",
  EUR = "EUR",
}

// Fatura döngüsü enum'u
export enum BillingCycle {
  MONTHLY = "monthly",
  YEARLY = "yearly",
}

// Ödeme yöntemi türü enum'u
export enum PaymentMethodType {
  CREDIT_CARD = "credit_card",
  DEBIT_CARD = "debit_card",
  BANK_ACCOUNT = "bank_account",
}

// Abonelik türü tanımlaması
export interface Subscription {
  id: string;
  name: string;
  price: number;
  currency: Currency;
  billingCycle: BillingCycle;
  startDate: Date;
  category: SubscriptionCategory;
  paymentMethodId: string;
  isActive: boolean;
}

// Ödeme yöntemi türü tanımlaması
export interface PaymentMethod {
  id: string;
  name: string; // örn: "Garanti Kredi Kartı", "İş Bankası Hesabı"
  type: PaymentMethodType;
  isActive: boolean;
}

// Yardımcı tipler - Model arayüzleri arasında ilişki kurma
export type SubscriptionWithPaymentMethod = Subscription & {
  paymentMethod?: PaymentMethod;
};

export type PaymentMethodWithSubscriptions = PaymentMethod & {
  subscriptions?: Subscription[];
};

// Form ve API için yardımcı tipler
export type CreateSubscriptionInput = Omit<Subscription, "id">;
export type UpdateSubscriptionInput = Partial<Omit<Subscription, "id">> & {
  id: string;
};
export type CreatePaymentMethodInput = Omit<PaymentMethod, "id">;
export type UpdatePaymentMethodInput = Partial<Omit<PaymentMethod, "id">> & {
  id: string;
};

// Filtreleme ve arama için tipler
export type SubscriptionFilters = {
  category?: SubscriptionCategory;
  currency?: Currency;
  billingCycle?: BillingCycle;
  isActive?: boolean;
  paymentMethodId?: string;
};

export type PaymentMethodFilters = {
  type?: PaymentMethodType;
  isActive?: boolean;
};
