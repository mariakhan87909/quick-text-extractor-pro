import React, { useState, memo, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Menu, X, Home, FileUp, Images, LogIn, Crown, Check } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import PricingModal from './PricingModal';
import LanguageSelector from './LanguageSelector';
import AuthModal from './AuthModal';

const Header = memo(() => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [accountLabel, setAccountLabel] = useState<string | null>(null);
  const [pricingOpen, setPricingOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setAccountLabel(session?.user?.email ? session.user.email.split('@')[0] : null);
    });
    supabase.auth.getUser().then(({ data }) => {
      setAccountLabel(data.user?.email ? data.user.email.split('@')[0] : null);
    });
    // Allow other components (e.g. HomePricing) to open the pricing modal via custom event.
    const openPricing = () => setPricingOpen(true);
    window.addEventListener('open-pricing-modal', openPricing);
    return () => {
      sub.subscription.unsubscribe();
      window.removeEventListener('open-pricing-modal', openPricing);
    };
  }, []);

  
  const toggleMenu = useCallback(() => {
    setIsMenuOpen(prev => !prev);
  }, []);
  
  const closeMenu = useCallback(() => {
    setIsMenuOpen(false);
  }, []);
  return <header className="bg-white shadow-sm border-b border-border">
      <div className="container mx-auto px-2 sm:px-4">
        <div className="flex items-center justify-between h-14 sm:h-16">
          {/* Logo */}
          <Link to="/" onClick={() => window.location.href = '/'} className="flex items-center space-x-1 sm:space-x-2">
            <div className="bg-primary text-primary-foreground rounded-lg p-1.5 sm:p-2">
              <FileText className="h-4 w-4 sm:h-6 sm:w-6" />
            </div>
            <span className="text-sm sm:text-xl font-bold text-foreground hidden xs:block">Advance ImageToText </span>
            <span className="text-xs font-bold text-foreground block xs:hidden">​Advanced ImageToText    </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <nav className="flex items-center space-x-6">
              <Link to="/" className="font-medium text-foreground hover:text-primary transition-colors flex items-center space-x-2">
                <Home className="h-4 w-4" />
                <span>Home</span>
              </Link>
              <Link to="/pdf-to-text" className="font-medium text-muted-foreground hover:text-primary transition-colors flex items-center space-x-2">
                <FileUp className="h-4 w-4" />
                <span>PDF to Text</span>
              </Link>
              <Link to="/pdf-to-image" className="font-medium text-muted-foreground hover:text-primary transition-colors flex items-center space-x-2">
                <Images className="h-4 w-4" />
                <span>Extract Images</span>
              </Link>
            </nav>
            <LanguageSelector />
            <button
              type="button"
              onClick={() => setPricingOpen(true)}
              className="flex items-center gap-2 font-medium text-sm text-foreground hover:text-[#7D1AE8] transition-colors"
            >
              <Crown className="h-4 w-4 text-[#7D1AE8]" />
              <span>Pricing</span>
            </button>
            {accountLabel ? (
              <Link
                to="/account"
                className="flex items-center gap-2 font-medium text-sm text-foreground hover:text-[#7D1AE8] transition-colors max-w-[180px]"
              >
                <span className="relative shrink-0">
                  <LogIn className="h-4 w-4" />
                  <span className="absolute -top-1.5 -right-1.5 h-3 w-3 rounded-full bg-green-500 flex items-center justify-center">
                    <Check className="h-2 w-2 text-white" strokeWidth={4} />
                  </span>
                </span>
                <span className="truncate">Account</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="flex items-center gap-2 font-medium text-sm text-foreground hover:text-[#7D1AE8] transition-colors"
              >
                <LogIn className="h-4 w-4" />
                <span>Login</span>
              </button>
            )}
          </div>

          {/* Mobile Menu - Language and Hamburger */}
          <div className="md:hidden flex items-center space-x-2">
            <LanguageSelector />
            <button onClick={toggleMenu} className="p-2 rounded-md hover:bg-accent transition-colors">
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && <div className="md:hidden py-4 border-t border-border">
            <nav className="flex flex-col space-y-4">
              <Link to="/" className="font-medium text-foreground hover:text-primary transition-colors flex items-center space-x-3 px-2 py-2 rounded-md hover:bg-accent" onClick={closeMenu}>
                <Home className="h-5 w-5" />
                <span>Home</span>
              </Link>
              <Link to="/pdf-to-text" className="font-medium text-muted-foreground hover:text-primary transition-colors flex items-center space-x-3 px-2 py-2 rounded-md hover:bg-accent" onClick={closeMenu}>
                <FileUp className="h-5 w-5" />
                <span>PDF to Text</span>
              </Link>
              <Link to="/pdf-to-image" className="font-medium text-muted-foreground hover:text-primary transition-colors flex items-center space-x-3 px-2 py-2 rounded-md hover:bg-accent" onClick={closeMenu}>
                <Images className="h-5 w-5" />
                <span>Extract Images</span>
              </Link>
              <button type="button" className="font-medium text-muted-foreground hover:text-primary transition-colors flex items-center space-x-3 px-2 py-2 rounded-md hover:bg-accent" onClick={() => { closeMenu(); setPricingOpen(true); }}>
                <Crown className="h-5 w-5 text-[#7D1AE8]" />
                <span>Pricing</span>
              </button>
              {accountLabel ? (
                <Link to="/account" className="font-medium text-muted-foreground hover:text-primary transition-colors flex items-center space-x-3 px-2 py-2 rounded-md hover:bg-accent" onClick={closeMenu}>
                  <span className="relative">
                    <LogIn className="h-5 w-5" />
                    <span className="absolute -top-1.5 -right-1.5 h-3 w-3 rounded-full bg-green-500 flex items-center justify-center">
                      <Check className="h-2 w-2 text-white" strokeWidth={4} />
                    </span>
                  </span>
                  <span>Account</span>
                </Link>
              ) : (
                <button type="button" className="font-medium text-muted-foreground hover:text-primary transition-colors flex items-center space-x-3 px-2 py-2 rounded-md hover:bg-accent" onClick={() => { closeMenu(); setAuthOpen(true); }}>
                  <LogIn className="h-5 w-5" />
                  <span>Login</span>
                </button>
              )}
            </nav>
          </div>}
      </div>

      <PricingModal
        placement="home"
        open={pricingOpen}
        onOpenChange={setPricingOpen}
        onSubscribe={() => {
          setPricingOpen(false);
          if (!accountLabel) setAuthOpen(true);
        }}
      />
      <AuthModal open={authOpen} onOpenChange={setAuthOpen} />
    </header>;
});

Header.displayName = 'Header';

export default Header;