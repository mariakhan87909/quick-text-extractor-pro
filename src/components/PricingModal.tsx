import React, { useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Check, Layers } from 'lucide-react';

interface PricingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubscribe: (plan: 'monthly' | 'yearly') => void;
}

const FEATURES = [
  '1000 Images per Batch',
  '5X Faster Conversion',
  '1,200,000 Total Credits',
  'No Daily Limit',
  'File size up to 30 MB',
  'No ads & captcha',
];

const PricingModal: React.FC<PricingModalProps> = ({ open, onOpenChange, onSubscribe }) => {
  const [plan, setPlan] = useState<'monthly' | 'yearly'>('yearly');

  const PlanCard = ({ id, price, label }: { id: 'monthly' | 'yearly'; price: string; label: string }) => (
    <button
      type="button"
      onClick={() => setPlan(id)}
      className={`flex-1 flex items-center justify-between rounded-xl border-2 px-4 py-3 text-left transition-colors ${
        plan === id ? 'border-primary' : 'border-border'
      }`}
    >
      <span>
        <span className="text-xl sm:text-2xl font-bold text-foreground">{price}</span>{' '}
        <span className="text-sm text-muted-foreground">/{label}</span>
      </span>
      <span
        className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
          plan === id ? 'border-primary' : 'border-muted-foreground/40'
        }`}
      >
        {plan === id && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
      </span>
    </button>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg p-0 overflow-hidden gap-0">
        <div className="bg-primary text-primary-foreground px-5 py-5 sm:px-6 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <Layers className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold">Batch Image to Text</h2>
            <p className="text-sm opacity-90">Unlock this feature with a subscription</p>
          </div>
        </div>

        <div className="px-5 py-5 sm:px-6">
          <h3 className="font-semibold text-foreground mb-3">Choose Plan</h3>
          <div className="flex flex-col sm:flex-row gap-3">
            <PlanCard id="monthly" price="$40" label="monthly" />
            <PlanCard id="yearly" price="$200" label="yearly" />
          </div>

          <h3 className="font-semibold text-foreground mt-5 mb-3">Premium Features</h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
            {FEATURES.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm text-foreground">
                <Check className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                {f}
              </li>
            ))}
          </ul>
        </div>

        <div className="px-5 pb-5 sm:px-6 flex justify-end border-t pt-4">
          <Button onClick={() => onSubscribe(plan)} className="px-6">
            Subscribe Now
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PricingModal;
