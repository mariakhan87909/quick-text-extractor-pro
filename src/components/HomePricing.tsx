import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Check, Crown } from 'lucide-react';

const PLANS = [
  { id: 'basic', price: '$6', label: 'monthly', featureSummary: 'Perfect for light users' },
  { id: 'pro', price: '$9', label: 'monthly', featureSummary: 'Best for professionals' },
  { id: 'premium', price: '$40', label: 'monthly', featureSummary: 'Maximum power' },
];

const FEATURES = [
  '70 images per submission',
  '100,000 Total Credits',
  'File size upto 30 MB',
  'No Daily Limit',
  '5X faster conversion',
  'No ads & captcha',
];

const HomePricing: React.FC = () => {
  const [selectedPlan, setSelectedPlan] = useState<string>('premium');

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
                {PLANS.map((plan) => (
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
                      <span className="text-sm text-muted-foreground">{plan.label}</span>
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
                  {FEATURES.map((feature) => (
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
                className="w-full sm:w-auto h-11 px-6 bg-gradient-to-r from-[#8B5CF6] to-[#7C3AED] hover:from-[#7C3AED] hover:to-[#6D28D9] text-white shadow-md border-0"
                onClick={() => {
                  // Open pricing modal or scroll to checkout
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
