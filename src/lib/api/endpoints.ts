import { request } from './http';
import type {
  CheckoutRequestDto,
  CheckoutResponseDto,
  LoginRequestDto,
  LoginResponseDto,
  PublicPlansResponseDto,
  RegisterRequestDto,
  RegisterResponseDto,
  SubscriptionDto,
  ValidateCouponRequestDto,
  ValidateCouponResponseDto,
} from './types';

export const publicApi = {
  /** `country` null lets the API resolve it (CDN geo header, then its default). */
  getPlans: (country: string | null, signal?: AbortSignal) =>
    request<PublicPlansResponseDto>('/public/plans', { query: { country: country ?? undefined }, signal }),

  validateCoupon: (payload: ValidateCouponRequestDto, signal?: AbortSignal) =>
    request<ValidateCouponResponseDto>('/public/validate-coupon', {
      method: 'POST',
      body: payload,
      signal,
    }),

  register: (payload: RegisterRequestDto) =>
    request<RegisterResponseDto>('/public/register', { method: 'POST', body: payload }),
};

export const authApi = {
  login: (payload: LoginRequestDto) =>
    request<LoginResponseDto>('/auth/login', { method: 'POST', body: payload }),
};

export const subscriptionsApi = {
  me: (token: string, signal?: AbortSignal) =>
    request<SubscriptionDto>('/subscriptions/me', { token, signal }),

  checkout: (token: string, payload: CheckoutRequestDto) =>
    request<CheckoutResponseDto>('/subscriptions/checkout', {
      method: 'POST',
      body: payload,
      token,
    }),
};
