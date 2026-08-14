import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Check, AlertTriangle } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { usePricingPlans } from '@/hooks/usePricingPlans';

interface LimitExceedModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  limit: number;
  onSubscribe: (plan: string) => void;
}

const LimitExceedModal: React.FC<LimitExceedModalProps> = ({ open, onOpenChange, limit, onSubscribe }) => {
  const { pathname } = useLocation();
  const isBulk = pathname.includes('bulk');
  const { plans } = usePricingPlans(isBulk ? 'limit_bulk' : 'limit');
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
      <DialogContent className="sm:max-w-xl">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-yellow-500" />
          <h2 className="text-xl font-bold text-foreground">Limit Exceed</h2>
        </div>
        <p className="text-sm text-muted-foreground -mt-2">
          Free users can convert {limit} image{limit === 1 ? '' : 's'} per submission.
        </p>

        <div className="border-t pt-4 grid gap-5 sm:grid-cols-2">
          <div className="space-y-3">
            {plans.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelected(p.id)}
                className={`w-full flex items-center justify-between rounded-xl border-2 px-4 py-3 text-left transition-colors ${
                  selected === p.id ? 'border-primary' : 'border-border'
                }`}
              >
                <span>
                  <span className="text-xl font-bold text-foreground">{p.price}</span>{' '}
                  <span className="text-sm text-muted-foreground">{p.period_label}</span>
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
          <div>
            <h3 className="font-semibold text-foreground mb-2">Premium Features</h3>
            <ul className="space-y-1.5">
              {features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm text-foreground">
                  <Check className="h-4 w-4 text-green-600 mt-0.5 shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t pt-4 flex flex-col sm:flex-row justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Continue as Free
          </Button>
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

export default LimitExceedModal;
