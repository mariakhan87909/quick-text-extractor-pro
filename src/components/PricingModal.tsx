import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Check, Layers } from 'lucide-react';
import { usePricingPlans } from '@/hooks/usePricingPlans';

interface PricingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubscribe: (plan: string) => void;
  /** Which admin-managed plan set to show. 'home' = site-wide plans, 'modal' = bulk/batch plans. */
  placement?: 'home' | 'modal';
}

const PricingModal: React.FC<PricingModalProps> = ({ open, onOpenChange, onSubscribe, placement = 'modal' }) => {
  const { plans } = usePricingPlans(placement);
  const [selected, setSelected] = useState<string>('');

  useEffect(() => {
    if (plans.length && !plans.some((p) => p.id === selected)) {
      setSelected((plans.find((p) => p.highlighted) ?? plans[0]).id);
    }
  }, [plans, selected]);

  const active = plans.find((p) => p.id === selected) ?? plans[0];
  const features = active?.features ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg p-0 overflow-hidden gap-0">
        <div className="bg-primary text-primary-foreground px-5 py-5 sm:px-6 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <Layers className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold">{placement === 'home' ? 'Premium Plans' : 'Batch Image to Text'}</h2>
            <p className="text-sm opacity-90">Unlock this feature with a subscription</p>
          </div>
        </div>

        <div className="px-5 py-5 sm:px-6">
          <h3 className="font-semibold text-foreground mb-3">Choose Plan</h3>
          <div className="flex flex-col sm:flex-row gap-3">
            {plans.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelected(p.id)}
                className={`flex-1 flex items-center justify-between rounded-xl border-2 px-4 py-3 text-left transition-colors ${
                  selected === p.id ? 'border-primary' : 'border-border'
                }`}
              >
                <span>
                  <span className="text-xl sm:text-2xl font-bold text-foreground">{p.price}</span>{' '}
                  <span className="text-sm text-muted-foreground">/{p.period_label}</span>
                </span>
                <span
                  className={`h-5 w-5 rounded-full border-2 flex items-center justify-center ${
                    selected === p.id ? 'border-primary' : 'border-muted-foreground/40'
                  }`}
                >
                  {selected === p.id && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
                </span>
              </button>
            ))}
          </div>

          <h3 className="font-semibold text-foreground mt-5 mb-3">Premium Features</h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
            {features.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm text-foreground">
                <Check className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                {f}
              </li>
            ))}
          </ul>
        </div>

        <div className="px-5 pb-5 sm:px-6 flex justify-end border-t pt-4">
          <Button
            onClick={() => onSubscribe(active?.plan_key ?? 'monthly')}
            className="px-6 text-white border-0 hover:brightness-110 transition-all"
            style={{ backgroundImage: 'linear-gradient(135deg, #43CBFF 10%, #9708CC 100%)' }}
          >
            Subscribe Now
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PricingModal;
