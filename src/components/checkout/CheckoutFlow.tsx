import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePlans } from '@/hooks/usePlans';
import { authApi, publicApi, subscriptionsApi } from '@/lib/api/endpoints';
import { ApiError } from '@/lib/api/http';
import type { BillingInterval, CheckoutResponseDto } from '@/lib/api/types';
import { toApiLanguage } from '@/lib/country';
import { formatCurrency, toNumber } from '@/lib/format';
import { clearToken, dashboardSwitchUrl, getToken, resetSession, setToken } from '@/lib/auth/session';
import { cn } from '@/lib/utils';
import { useCheckoutContext } from './CheckoutContext';
import CouponField, { type CouponStatus } from './CouponField';
import GuestForm, { type GuestFormValues } from './GuestForm';
import OrderSummary from './OrderSummary';
import SignInForm, { type SignInFormValues } from './SignInForm';

type Mode = 'guest' | 'signin';
type Progress = 'register' | 'login' | 'checkout' | null;

const FORM_ID = 'checkout-form';
const APP_URL: string = (import.meta.env.VITE_APP_URL || 'http://localhost:4200').replace(/\/+$/, '');

export default function CheckoutFlow() {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const { selection, setInterval, closeCheckout } = useCheckoutContext();
  const { data } = usePlans();

  const [token, setTokenState] = useState<string | null>(getToken);
  const [mode, setMode] = useState<Mode>('guest');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [progress, setProgress] = useState<Progress>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [success, setSuccess] = useState<CheckoutResponseDto | null>(null);

  const plan = data?.plans.find((p) => p.slug === selection?.slug);
  const interval: BillingInterval | null = plan
    ? plan.prices[selection?.interval ?? 'monthly']
      ? (selection?.interval ?? 'monthly')
      : plan.prices.monthly
        ? 'monthly'
        : 'yearly'
    : null;
  const price = plan && interval ? plan.prices[interval] : undefined;
  const busy = progress !== null;

  // Coupon validation (re-runs automatically when the plan/interval changes).
  const coupon = useQuery({
    queryKey: ['coupon', appliedCoupon, price?.uuid],
    queryFn: ({ signal }) =>
      publicApi.validateCoupon({ coupon_code: appliedCoupon ?? '', plan_id: price?.uuid }, signal),
    enabled: Boolean(appliedCoupon && price),
    retry: false,
    staleTime: 60_000,
  });

  const couponResult = coupon.data;
  const validCoupon = couponResult?.valid ? couponResult : null;
  let couponStatus: CouponStatus = 'idle';
  let couponMessage: string | null = null;
  if (appliedCoupon) {
    if (coupon.isFetching) couponStatus = 'loading';
    else if (validCoupon) couponStatus = 'valid';
    else if (couponResult && couponResult.valid === false) {
      couponStatus = 'invalid';
      const reason = couponResult.reason ?? 'unknown';
      couponMessage = t(`checkout.couponReasons.${reason}`, {
        defaultValue: t('checkout.couponReasons.unknown'),
      });
    } else if (coupon.error) {
      couponStatus = 'invalid';
      couponMessage = describeError(coupon.error).message;
    }
  }

  // Current subscription for signed-in users.
  const account = useQuery({
    queryKey: ['subscription-me', token],
    queryFn: ({ signal }) => subscriptionsApi.me(token ?? '', signal),
    enabled: Boolean(token),
    retry: false,
  });

  useEffect(() => {
    if (account.error instanceof ApiError && account.error.status === 401) {
      clearToken();
      setTokenState(null);
      setError(t('checkout.errors.sessionExpired'));
    }
  }, [account.error, t]);

  if (!plan || !interval || !price || !data) return null;

  const subtotal = price.total;
  const total = validCoupon ? toNumber(validCoupon.price_final ?? price.total) : price.total;

  function describeError(e: unknown): { message: string; fields: Record<string, string[]> } {
    if (e instanceof ApiError) {
      if (e.isNetwork) return { message: t('checkout.errors.network'), fields: {} };
      if (e.status === 429) return { message: t('checkout.errors.throttled'), fields: {} };
      if (e.status === 403) return { message: t('checkout.errors.forbidden'), fields: {} };
      if (e.status === 422) {
        const first = Object.values(e.fieldErrors)[0]?.[0];
        return { message: first ?? e.message, fields: e.fieldErrors };
      }
      return { message: e.message || t('checkout.errors.generic'), fields: {} };
    }
    return { message: t('checkout.errors.generic'), fields: {} };
  }

  function fail(e: unknown) {
    const { message, fields } = describeError(e);
    setError(message);
    setFieldErrors(fields);
  }

  function resetFeedback() {
    setError(null);
    setFieldErrors({});
  }

  function applyCoupon() {
    const code = couponInput.trim();
    if (code) setAppliedCoupon(code);
  }

  function removeCoupon() {
    setAppliedCoupon(null);
    setCouponInput('');
  }

  function signOut() {
    resetSession();
    setTokenState(null);
    queryClient.removeQueries({ queryKey: ['subscription-me'] });
    resetFeedback();
  }

  async function runCheckout(bearer: string) {
    if (!price) return;
    setProgress('checkout');
    try {
      const result = await subscriptionsApi.checkout(bearer, {
        plan_id: price.uuid,
        coupon_code: validCoupon && appliedCoupon ? appliedCoupon : undefined,
        payment_method: 'local',
      });
      queryClient.invalidateQueries({ queryKey: ['subscription-me'] });
      setSuccess(result);
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        signOut();
        setError(t('checkout.errors.sessionExpired'));
      } else {
        fail(e);
      }
    } finally {
      setProgress(null);
    }
  }

  /** Forget the previous account (token, cached subscription) before a new session starts. */
  function discardPreviousSession() {
    resetSession();
    setTokenState(null);
    queryClient.removeQueries({ queryKey: ['subscription-me'] });
  }

  async function loginAndStore(login: string, password: string): Promise<string> {
    setProgress('login');
    const tokens = await authApi.login({ login, password });
    discardPreviousSession();
    setToken(tokens.access_token);
    setTokenState(tokens.access_token);
    return tokens.access_token;
  }

  async function handleGuestSubmit(values: GuestFormValues) {
    resetFeedback();
    discardPreviousSession();
    setProgress('register');
    try {
      await publicApi.register({
        ...values,
        language: toApiLanguage(i18n.language),
      });
    } catch (e) {
      fail(e);
      setProgress(null);
      return;
    }

    let bearer: string;
    try {
      bearer = await loginAndStore(values.email, values.password);
    } catch (e) {
      // Account exists now: let the user sign in manually.
      fail(e);
      setMode('signin');
      setProgress(null);
      return;
    }
    await runCheckout(bearer);
  }

  async function handleSignInSubmit(values: SignInFormValues) {
    resetFeedback();
    try {
      await loginAndStore(values.login, values.password);
    } catch (e) {
      fail(e);
    } finally {
      setProgress(null);
    }
  }

  // ----- Success -----
  if (success) {
    return (
      <div className="flex-1 overflow-y-auto px-4 pb-8 pt-4 text-center space-y-5">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
          <CheckCircle2 className="w-8 h-8 text-primary-foreground" />
        </div>
        <h3 className="text-2xl font-display font-bold text-foreground">{t('checkout.success.title')}</h3>
        <p className="text-muted-foreground">{t('checkout.success.message', { plan: plan.name })}</p>
        <div className="flex flex-col gap-3 pb-[env(safe-area-inset-bottom)]">
          <Button asChild variant="hero" size="lg" className="w-full">
            {/* `switch=1` makes the dashboard drop any other account's session first. */}
            <a href={dashboardSwitchUrl(APP_URL)}>{t('checkout.success.dashboard')}</a>
          </Button>
          <Button variant="outline" size="lg" className="w-full" onClick={closeCheckout}>
            {t('checkout.success.done')}
          </Button>
        </div>
      </div>
    );
  }

  const isAuthenticated = Boolean(token);
  const submitLabel = isAuthenticated
    ? t('checkout.account.confirm')
    : mode === 'guest'
      ? t('checkout.guest.submit')
      : t('checkout.signin.submit');

  const progressLabel = progress ? t(`checkout.progress.${progress}`) : null;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-5 overflow-y-auto px-4 pb-4">
        {/* Billing interval (reuses the pricing pill toggle) */}
        {plan.prices.monthly && plan.prices.yearly && (
          <div className="flex justify-center">
            <div className="inline-flex items-center gap-2 p-1.5 rounded-full bg-secondary" role="group" aria-label={t('checkout.billing')}>
              {(['monthly', 'yearly'] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  disabled={busy}
                  onClick={() => setInterval(value)}
                  className={cn(
                    'px-4 min-h-[44px] rounded-full text-sm font-medium transition-all',
                    interval === value
                      ? 'bg-background text-foreground shadow-md'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {t(value === 'yearly' ? 'pricing.yearly' : 'pricing.monthly')}
                </button>
              ))}
            </div>
          </div>
        )}

        <OrderSummary
          planName={plan.name}
          interval={interval}
          currency={data.currency}
          locale={data.locale}
          subtotal={subtotal}
          total={total}
          trialDays={plan.trialDays}
        />

        <CouponField
          value={couponInput}
          onChange={setCouponInput}
          status={couponStatus}
          message={couponMessage}
          onApply={applyCoupon}
          onRemove={removeCoupon}
          disabled={busy}
        />

        {/* Account section */}
        {isAuthenticated ? (
          <div className="glass-card rounded-2xl p-4 space-y-2">
            <p className="font-medium text-foreground">{t('checkout.account.signedIn')}</p>
            {account.isPending && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}
            {account.data && (
              <p className="text-sm text-muted-foreground">
                {t('checkout.account.currentPlan')}: {account.data.plan?.name ?? '—'} ({account.data.status})
              </p>
            )}
            {account.error instanceof ApiError && account.error.status === 404 && (
              <p className="text-sm text-muted-foreground">{t('checkout.account.noSubscription')}</p>
            )}
            <Button type="button" variant="link" className="px-0 min-h-[44px]" onClick={signOut} disabled={busy}>
              {t('checkout.account.switchAccount')}
            </Button>
          </div>
        ) : mode === 'guest' ? (
          <GuestForm formId={FORM_ID} onSubmit={handleGuestSubmit} fieldErrors={fieldErrors} disabled={busy} />
        ) : (
          <SignInForm formId={FORM_ID} onSubmit={handleSignInSubmit} fieldErrors={fieldErrors} disabled={busy} />
        )}

        {!isAuthenticated && (
          <Button
            type="button"
            variant="link"
            className="w-full min-h-[44px]"
            disabled={busy}
            onClick={() => {
              if (mode === 'guest') {
                window.location.href = `${APP_URL}/auth/login`;
                return;
              }
              resetFeedback();
              setMode('guest');
            }}
          >
            {mode === 'guest' ? t('checkout.guest.haveAccount') : t('checkout.signin.noAccount')}
          </Button>
        )}

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive-foreground" role="alert">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-destructive" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Sticky footer */}
      <div className="border-t border-border bg-card/95 px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="flex items-baseline justify-between mb-3">
          <span className="text-sm text-muted-foreground">{t('checkout.total')}</span>
          <span className="text-xl font-display font-bold text-foreground">
            {formatCurrency(total, data.currency, data.locale)}
          </span>
        </div>
        {isAuthenticated ? (
          <Button
            type="button"
            variant="hero"
            size="lg"
            className="w-full"
            disabled={busy || account.isPending}
            onClick={() => token && runCheckout(token)}
          >
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {progressLabel ?? submitLabel}
          </Button>
        ) : (
          <Button type="submit" form={FORM_ID} variant="hero" size="lg" className="w-full" disabled={busy}>
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {progressLabel ?? submitLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
