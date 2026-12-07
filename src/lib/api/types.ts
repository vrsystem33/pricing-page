// DTOs mirroring apps/backend contracts (PublicController, SubscriptionController, AuthController).

export type BillingInterval = 'monthly' | 'yearly';

export type BusinessSegment =
  | 'food_service'
  | 'retail_hardware_beverage'
  | 'phone_store_repair'
  | 'general_retail';

export const BUSINESS_SEGMENTS: readonly BusinessSegment[] = [
  'food_service',
  'retail_hardware_beverage',
  'phone_store_repair',
  'general_retail',
];

export type ApiLanguage = 'pt-BR' | 'en-US';

// GET /public/plans
export interface PublicPlanPriceDto {
  uuid: string;
  price: string;
  discount_percent?: number;
}

export interface PublicPlanDto {
  slug: string;
  name: string;
  recommended: boolean;
  trial_days: number;
  sort_order: number;
  prices: Partial<Record<BillingInterval, PublicPlanPriceDto>>;
  limits: {
    max_users: number | null;
    max_products: number | null;
    max_sales: number | null;
  };
  features: {
    pdv: boolean;
    delivery: boolean;
    invoice: boolean;
    fiscal_monitor: boolean;
  };
  modules: string[];
}

export interface PublicPlansResponseDto {
  country: string;
  currency: string;
  plans: PublicPlanDto[];
}

// POST /public/validate-coupon
export interface ValidateCouponRequestDto {
  coupon_code: string;
  plan_id?: string;
}

export interface ValidCouponResponseDto {
  valid: true;
  type: string;
  value: string;
  price_original?: number | string;
  price_final?: number | string;
  currency?: string;
}

export interface InvalidCouponResponseDto {
  valid: false;
  reason: string | null;
}

export type ValidateCouponResponseDto = ValidCouponResponseDto | InvalidCouponResponseDto;

// POST /public/register
export interface RegisterRequestDto {
  company_name: string;
  owner_name: string;
  email: string;
  password: string;
  password_confirmation: string;
  business_segment: BusinessSegment;
  language: ApiLanguage;
  plan_id?: string;
}

export interface RegisterResponseDto {
  message: string;
  subscription: {
    uuid: string;
    plan_id: string;
    plan_slug: string;
    status: string;
    trial_ends_at: string | null;
    ends_at: string | null;
  };
}

// POST /auth/login
export interface LoginRequestDto {
  login: string;
  password: string;
}

export interface LoginResponseDto {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

// GET /subscriptions/me (SubscriptionResource)
export interface SubscriptionDto {
  uuid: string;
  plan_id: string;
  status: string;
  is_active: boolean;
  is_trial: boolean;
  is_expired: boolean;
  trial_ends_at: string | null;
  ends_at: string | null;
  plan: {
    uuid: string;
    name: string;
    slug: string;
    currency: string;
    billing_interval: string;
  } | null;
}

// POST /subscriptions/checkout
export interface CheckoutRequestDto {
  plan_id: string;
  coupon_code?: string;
  payment_method: 'local';
}

export interface CheckoutResponseDto {
  subscription: SubscriptionDto;
  payment: {
    status: string;
    gateway: string;
    checkout_url: string | null;
    expires_at: string | null;
  };
  modules: string[];
}

// Standard error envelope (Controller::handleException)
export interface ApiErrorBody {
  message?: string;
  error?: string;
  errors?: Record<string, string[]>;
}
