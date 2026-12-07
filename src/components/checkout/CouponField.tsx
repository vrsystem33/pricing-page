import { useTranslation } from 'react-i18next';
import { Check, Loader2, Tag, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export type CouponStatus = 'idle' | 'loading' | 'valid' | 'invalid';

interface CouponFieldProps {
  value: string;
  onChange: (value: string) => void;
  status: CouponStatus;
  message: string | null;
  onApply: () => void;
  onRemove: () => void;
  disabled?: boolean;
}

export default function CouponField({
  value,
  onChange,
  status,
  message,
  onApply,
  onRemove,
  disabled,
}: CouponFieldProps) {
  const { t } = useTranslation();
  const isApplied = status === 'valid';

  return (
    <div className="space-y-2">
      <Label htmlFor="coupon-code" className="flex items-center gap-2 text-sm text-muted-foreground">
        <Tag className="w-4 h-4" />
        {t('checkout.couponLabel')}
      </Label>
      <div className="flex gap-2">
        <Input
          id="coupon-code"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              if (!isApplied && value.trim()) onApply();
            }
          }}
          placeholder={t('checkout.couponPlaceholder')}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          readOnly={isApplied}
          disabled={disabled}
          className="h-12 text-base uppercase placeholder:normal-case"
        />
        {isApplied ? (
          <Button type="button" variant="outline" size="lg" onClick={onRemove} disabled={disabled}>
            <X className="w-4 h-4" />
            {t('checkout.couponRemove')}
          </Button>
        ) : (
          <Button
            type="button"
            variant="secondary"
            size="lg"
            onClick={onApply}
            disabled={disabled || status === 'loading' || !value.trim()}
          >
            {status === 'loading' ? <Loader2 className="w-4 h-4 animate-spin" /> : t('checkout.couponApply')}
          </Button>
        )}
      </div>
      {status === 'valid' && (
        <p className="flex items-center gap-1.5 text-sm text-accent" role="status">
          <Check className="w-4 h-4" />
          {t('checkout.couponApplied')}
        </p>
      )}
      {status === 'invalid' && message && (
        <p className="text-sm text-destructive" role="alert">
          {message}
        </p>
      )}
    </div>
  );
}
