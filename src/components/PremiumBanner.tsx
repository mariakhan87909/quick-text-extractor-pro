import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Lock } from 'lucide-react';
import PricingModal from '@/components/PricingModal';
import AuthModal from '@/components/AuthModal';
import { useAuth } from '@/hooks/useAuth';
import batchIcon from '@/assets/batch-icon.png.asset.json';

interface PremiumBannerProps {
  title?: string;
  subtitle?: string;
  cta?: string;
  className?: string;
}

const PremiumBanner: React.FC<PremiumBannerProps> = ({
  title = 'Batch Image to Text',
  subtitle = 'Convert up to 1,000 Images at once.',
  cta = 'Get Started',
  className = '',
}) => {
  const { user } = useAuth();
  const [pricingOpen, setPricingOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  const handleSubscribe = () => {
    setPricingOpen(false);
    if (user) {
      toast.success('You are signed in. Checkout is coming soon.');
      return;
    }
    setAuthOpen(true);
  };

  return (
    <>
      <div
        className={`rounded-2xl bg-gradient-to-r from-[#2b1152] to-[#5500C0] text-white px-4 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center gap-4 ${className}`}
      >
        <img
          src={batchIcon.url}
          alt="Batch image to text icon"
          className="h-12 w-14 object-contain shrink-0"
          loading="lazy"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-lg sm:text-xl font-bold">{title}</h2>
            <span className="text-[11px] uppercase tracking-wide border border-white/40 rounded-full px-2 py-0.5">
              • Live
            </span>
          </div>
          <p className="text-sm text-white/80">{subtitle}</p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 w-full sm:w-auto shrink-0">
          <span className="inline-flex items-center gap-1.5 bg-[#5500C0] text-white text-xs font-medium rounded-full px-3 py-1.5 shadow-sm">
            <Lock className="h-3.5 w-3.5" />
            Premium feature
          </span>
          <Button
            variant="secondary"
            onClick={() => setPricingOpen(true)}
            className="w-full sm:w-auto shrink-0"
          >
            {cta}
          </Button>
        </div>
      </div>

      <PricingModal open={pricingOpen} onOpenChange={setPricingOpen} onSubscribe={handleSubscribe} />
      <AuthModal
        open={authOpen}
        onOpenChange={setAuthOpen}
        onSuccess={() => toast.success('Signed in — checkout is coming soon.')}
      />
    </>
  );
};

export default PremiumBanner;
