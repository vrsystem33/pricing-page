import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Rocket, Shield, TrendingUp, HeadphonesIcon } from 'lucide-react';

const reasonIcons = {
  fast: Rocket,
  secure: Shield,
  scalable: TrendingUp,
  support: HeadphonesIcon,
};

export default function WhyChoose() {
  const { t } = useTranslation();

  const reasons = Object.entries(reasonIcons).map(([key, Icon]) => ({
    key,
    icon: Icon,
    title: t(`whyChoose.items.${key}.title`),
    description: t(`whyChoose.items.${key}.description`),
  }));

  return (
    <section id="why-choose" className="py-24 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-secondary/30" />
      <div className="absolute bottom-0 right-0 w-[600px] h-[400px] bg-accent/10 rounded-full blur-3xl" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <span className="inline-block px-4 py-2 rounded-full bg-accent/10 border border-accent/20 text-sm text-accent mb-4">
            {t('whyChoose.badge')}
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-foreground mb-4">
            {t('whyChoose.title')}{' '}
            <span className="gradient-text">{t('whyChoose.titleHighlight')}</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {t('whyChoose.subtitle')}
          </p>
        </motion.div>

        {/* Grid */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {reasons.map((reason, index) => (
            <motion.div
              key={reason.key}
              initial={{ opacity: 0, x: index % 2 === 0 ? -30 : 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="flex gap-5 p-6 rounded-2xl glass-card hover:border-accent/30 transition-all duration-300 hover-lift"
            >
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-accent/20 to-primary/20 flex items-center justify-center flex-shrink-0">
                <reason.icon className="w-7 h-7 text-accent" />
              </div>
              <div>
                <h3 className="text-xl font-display font-semibold text-foreground mb-2">
                  {reason.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {reason.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}