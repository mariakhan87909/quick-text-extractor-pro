import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Check, Crown } from 'lucide-react';
import { usePricingPlans } from '@/hooks/usePricingPlans';

const HomePricing: React.FC = () => {
  const { plans, loading } = usePricingPlans('home');
  const [selectedPlan, setSelectedPlan] = useState<string>('');

  useEffect(() => {
    if (plans.length && !plans.some((p) => p.id === selectedPlan)) {
      const preferred = plans.find((p) => p.highlighted) ?? plans[0];
      setSelectedPlan(preferred.id);
    }
  }, [plans, selectedPlan]);

  if (loading || plans.length === 0) return null;

  const active = plans.find((p) => p.id === selectedPlan) ?? plans[0];
  const features = active.features?.length ? active.features : [];

  return (
    <section className="py-10 sm:py-16 bg-background">
      <div className="container mx-auto px-2 sm:px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-6 sm:mb-8">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-sm font-semibold mb-3">
              <Crown className="h-4 w-4" />
              Premium Plans
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-2">
              Unlock Unlimited OCR Power
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto">
              Choose the plan that fits your needs and start converting images at scale.
            </p>
          </div>

          <div className="bg-card border border-border rounded-2xl shadow-sm p-5 sm:p-8">
            <div className="grid gap-6 sm:gap-8 sm:grid-cols-2">
              {/* Plans */}
              <div className="space-y-3">
                {plans.map((plan) => (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedPlan(plan.id)}
                    className={`w-full flex items-center justify-between rounded-xl border-2 px-4 py-3 text-left transition-all ${
                      selectedPlan === plan.id
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50 hover:bg-muted/30'
                    }`}
                  >
                    <span>
                      <span className="text-xl sm:text-2xl font-bold text-foreground">{plan.price}</span>{' '}
                      <span className="text-sm text-muted-foreground">{plan.period_label}</span>
                      {plan.description && (
                        <span className="block text-xs text-muted-foreground">{plan.description}</span>
                      )}
                    </span>
                    <span
                      className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                        selectedPlan === plan.id ? 'border-primary' : 'border-muted-foreground/40'
                      }`}
                    >
                      {selectedPlan === plan.id && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
                    </span>
                  </button>
                ))}
              </div>

              {/* Features */}
              <div>
                <h3 className="font-semibold text-foreground mb-3">Premium Features</h3>
                <ul className="space-y-2">
                  {features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm text-foreground">
                      <Check className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="border-t mt-6 pt-5 flex flex-col sm:flex-row justify-end gap-3">
              <Button
                variant="outline"
                className="w-full sm:w-auto h-11 px-6 border-border"
                onClick={() => {
                  const tool = document.getElementById('image-to-text-tool');
                  tool?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Continue as Free
              </Button>
              <Button
                className="w-full sm:w-auto h-11 px-6 text-white border-0 hover:brightness-110 transition-all"
                style={{ backgroundImage: 'linear-gradient(135deg, #43CBFF 10%, #9708CC 100%)' }}
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('open-pricing-modal'));
                }}
              >
                Subscribe Now
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomePricing;
