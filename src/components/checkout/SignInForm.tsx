import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import Field from './Field';

export interface SignInFormValues {
  login: string;
  password: string;
}

interface SignInFormProps {
  formId: string;
  onSubmit: (values: SignInFormValues) => void;
  fieldErrors: Record<string, string[]>;
  disabled?: boolean;
}

export default function SignInForm({ formId, onSubmit, fieldErrors, disabled }: SignInFormProps) {
  const { t } = useTranslation();

  const schema = useMemo(
    () =>
      z.object({
        login: z.string().trim().min(4, t('checkout.errors.required')),
        password: z.string().min(6, t('checkout.errors.passwordMin')),
      }),
    [t],
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInFormValues>({ resolver: zodResolver(schema), mode: 'onTouched' });

  return (
    <form id={formId} onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <Field id="login" label={t('checkout.signin.login')} error={errors.login?.message ?? fieldErrors.login?.[0]}>
        <Input id="login" autoComplete="username" autoCapitalize="none" disabled={disabled} className="h-12 text-base" {...register('login')} />
      </Field>
      <Field id="signin-password" label={t('checkout.signin.password')} error={errors.password?.message ?? fieldErrors.password?.[0]}>
        <Input id="signin-password" type="password" autoComplete="current-password" disabled={disabled} className="h-12 text-base" {...register('password')} />
      </Field>
    </form>
  );
}
