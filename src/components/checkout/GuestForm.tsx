import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import { BUSINESS_SEGMENTS, type BusinessSegment } from '@/lib/api/types';
import { cn } from '@/lib/utils';
import Field from './Field';

export interface GuestFormValues {
  company_name: string;
  owner_name: string;
  email: string;
  password: string;
  password_confirmation: string;
  business_segment: BusinessSegment;
}

interface GuestFormProps {
  formId: string;
  onSubmit: (values: GuestFormValues) => void;
  fieldErrors: Record<string, string[]>;
  disabled?: boolean;
}

const inputClass = 'h-12 text-base';

export default function GuestForm({ formId, onSubmit, fieldErrors, disabled }: GuestFormProps) {
  const { t } = useTranslation();

  const schema = useMemo(
    () =>
      z
        .object({
          company_name: z.string().trim().min(2, t('checkout.errors.min2')),
          owner_name: z.string().trim().min(2, t('checkout.errors.min2')),
          email: z.string().trim().email(t('checkout.errors.email')),
          password: z.string().min(6, t('checkout.errors.passwordMin')),
          password_confirmation: z.string(),
          business_segment: z.enum(['food_service', 'retail_hardware_beverage', 'phone_store_repair', 'general_retail'], {
            errorMap: () => ({ message: t('checkout.errors.required') }),
          }),
        })
        .refine((v) => v.password === v.password_confirmation, {
          path: ['password_confirmation'],
          message: t('checkout.errors.passwordMatch'),
        }),
    [t],
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<GuestFormValues>({ resolver: zodResolver(schema), mode: 'onTouched' });

  const err = (name: keyof GuestFormValues) => errors[name]?.message ?? fieldErrors[name]?.[0];

  return (
    <form id={formId} onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <Field id="company_name" label={t('checkout.guest.companyName')} error={err('company_name')}>
        <Input id="company_name" autoComplete="organization" disabled={disabled} className={inputClass} {...register('company_name')} />
      </Field>
      <Field id="owner_name" label={t('checkout.guest.ownerName')} error={err('owner_name')}>
        <Input id="owner_name" autoComplete="name" disabled={disabled} className={inputClass} {...register('owner_name')} />
      </Field>
      <Field id="email" label={t('checkout.guest.email')} error={err('email')}>
        <Input id="email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" disabled={disabled} className={inputClass} {...register('email')} />
      </Field>
      <Field id="business_segment" label={t('checkout.guest.segment')} error={err('business_segment')}>
        <select
          id="business_segment"
          defaultValue=""
          disabled={disabled}
          className={cn(
            'flex w-full rounded-md border border-input bg-background px-3 text-base ring-offset-background',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50',
            inputClass,
          )}
          {...register('business_segment')}
        >
          <option value="" disabled>
            {t('checkout.guest.segmentPlaceholder')}
          </option>
          {BUSINESS_SEGMENTS.map((segment) => (
            <option key={segment} value={segment}>
              {t(`checkout.guest.segments.${segment}`)}
            </option>
          ))}
        </select>
      </Field>
      <Field id="password" label={t('checkout.guest.password')} error={err('password')}>
        <Input id="password" type="password" autoComplete="new-password" disabled={disabled} className={inputClass} {...register('password')} />
      </Field>
      <Field id="password_confirmation" label={t('checkout.guest.passwordConfirmation')} error={err('password_confirmation')}>
        <Input id="password_confirmation" type="password" autoComplete="new-password" disabled={disabled} className={inputClass} {...register('password_confirmation')} />
      </Field>
    </form>
  );
}
