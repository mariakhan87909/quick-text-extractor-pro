import React, { useState } from 'react';
import { Lock } from 'lucide-react';
import { toast } from 'sonner';
import PricingModal from '@/components/PricingModal';
import AuthModal from '@/components/AuthModal';
import { useAuth } from '@/hooks/useAuth';
import { useBulkAccess } from '@/hooks/useBulkAccess';

interface Props {
  children: React.ReactNode;
}

/**
 * When the admin has switched on "Bulk requires payment" and the visitor is not
 * on a paid plan, any interaction with the tool (upload, paste, drop, convert)
 * is blocked and the pricing plans open instantly.
 */
const BulkPaywallGate: React.FC<Props> = ({ children }) => {
  const { locked } = useBulkAccess();
  const { user } = useAuth();
  const [pricingOpen, setPricingOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  const block = (e: React.SyntheticEvent) => {
    if (!locked) return;
    e.preventDefault();
    e.stopPropagation();
    setPricingOpen(true);
  };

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
        className="relative"
        onClickCapture={block}
        onKeyDownCapture={block}
        onDropCapture={block}
        onPasteCapture={block}
        onChangeCapture={block}
      >
        {children}

        {locked && (
          <div className="absolute inset-0 z-20 cursor-pointer" onClick={() => setPricingOpen(true)}>
            <div className="absolute top-2 right-2 flex items-center gap-1.5 rounded-full bg-[#5500C0] text-white text-xs font-medium px-3 py-1.5">
              <Lock className="h-3.5 w-3.5" />
              Premium feature
            </div>
          </div>
        )}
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

export default BulkPaywallGate;
