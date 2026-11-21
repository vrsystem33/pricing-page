import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Check, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function Pricing() {
  const { t } = useTranslation();
  const [isYearly, setIsYearly] = useState(false);

  const plans = ['basic', 'plus', 'pro'] as const;

  return (
    <section id="pricing" className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/10 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <span className="inline-block px-4 py-2 rounded-full bg-accent/10 border border-accent/20 text-sm text-accent mb-4">
            {t('pricing.badge')}
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-foreground mb-4">
            {t('pricing.title')}{' '}
            <span className="gradient-text">{t('pricing.titleHighlight')}</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            {t('pricing.subtitle')}
          </p>

          {/* Billing Toggle */}
          <div className="inline-flex items-center gap-3 p-1.5 rounded-full bg-secondary">
            <button
              onClick={() => setIsYearly(false)}
              className={cn(
                'px-4 py-2 rounded-full text-sm font-medium transition-all',
                !isYearly
                  ? 'bg-background text-foreground shadow-md'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {t('pricing.monthly')}
            </button>
            <button
              onClick={() => setIsYearly(true)}
              className={cn(
                'px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-2',
                isYearly
                  ? 'bg-background text-foreground shadow-md'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {t('pricing.yearly')}
              <span className="px-2 py-0.5 rounded-full bg-accent/20 text-accent text-xs">
                {t('pricing.saveLabel')}
              </span>
            </button>
          </div>
        </motion.div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {plans.map((plan, index) => {
            const isPro = plan === 'pro';
            const features = t(`pricing.plans.${plan}.features`, { returnObjects: true }) as string[];
            const price = isYearly
              ? t(`pricing.plans.${plan}.priceYearly`)
              : t(`pricing.plans.${plan}.price`);

            return (
              <motion.div
                key={plan}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className={cn(
                  'relative p-6 rounded-2xl transition-all duration-300 hover-lift',
                  isPro
                    ? 'glass-card border-2 border-accent shadow-accent-glow scale-105 md:scale-110 z-10'
                    : 'glass-card'
                )}
              >
                {/* Popular Badge */}
                {isPro && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent text-accent-foreground text-xs font-semibold">
                      <Star className="w-3 h-3 fill-current" />
                      {t('pricing.popular')}
                    </div>
                  </div>
                )}

                {/* Plan Header */}
                <div className="text-center mb-6 pt-2">
                  <h3 className="text-xl font-display font-bold text-foreground mb-2">
                    {t(`pricing.plans.${plan}.name`)}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {t(`pricing.plans.${plan}.description`)}
                  </p>
                  <div className="flex items-baseline justify-center gap-1">
                    <span className="text-sm text-muted-foreground">$</span>
                    <span className="text-4xl font-display font-bold text-foreground">
                      {price}
                    </span>
                    <span className="text-muted-foreground">{t('pricing.perMonth')}</span>
                  </div>
                </div>

                {/* Features */}
                <ul className="space-y-3 mb-8">
                  {features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <div className={cn(
                        'w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5',
                        isPro ? 'bg-accent/20 text-accent' : 'bg-primary/20 text-primary'
                      )}>
                        <Check className="w-3 h-3" />
                      </div>
                      <span className="text-sm text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <Button
                  variant={isPro ? 'hero' : 'outline'}
                  size="lg"
                  className="w-full"
                >
                  {t(`pricing.plans.${plan}.cta`)}
                </Button>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}