import React, { useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Check, AlertTriangle } from 'lucide-react';

interface LimitExceedModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  limit: number;
  onSubscribe: (plan: 'monthly' | 'yearly') => void;
}

const FEATURES = [
  '1000 images per submission',
  '1,200,000 Total Credits',
  'File size upto 30 MB',
  'No Daily Limit',
  '5X faster conversion',
  'No ads & captcha',
];

const LimitExceedModal: React.FC<LimitExceedModalProps> = ({ open, onOpenChange, limit, onSubscribe }) => {
  const [plan, setPlan] = useState<'monthly' | 'yearly'>('monthly');

  const PlanCard = ({ id, price, label }: { id: 'monthly' | 'yearly'; price: string; label: string }) => (
    <button
      type="button"
      onClick={() => setPlan(id)}
      className={`w-full flex items-center justify-between rounded-xl border-2 px-4 py-3 text-left transition-colors ${
        plan === id ? 'border-primary' : 'border-border'
      }`}
    >
      <span>
        <span className="text-xl font-bold text-foreground">{price}</span>{' '}
        <span className="text-sm text-muted-foreground">{label}</span>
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
            <PlanCard id="monthly" price="$40" label="monthly" />
            <PlanCard id="yearly" price="$200" label="yearly" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-2">Premium Features</h3>
            <ul className="space-y-1.5">
              {FEATURES.map((f) => (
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
          <Button onClick={() => onSubscribe(plan)} className="px-6">
            Subscribe Now
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LimitExceedModal;
