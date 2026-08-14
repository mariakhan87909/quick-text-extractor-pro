import React, { useState, memo, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Menu, X, Home, FileUp, Images, User } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

import LanguageSelector from './LanguageSelector';

const Header = memo(() => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [accountLabel, setAccountLabel] = useState<string | null>(null);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setAccountLabel(session?.user?.email ? session.user.email.split('@')[0] : null);
    });
    supabase.auth.getUser().then(({ data }) => {
      setAccountLabel(data.user?.email ? data.user.email.split('@')[0] : null);
    });
    return () => sub.subscription.unsubscribe();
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
              <Link to="/" className="text-foreground hover:text-primary transition-colors flex items-center space-x-2">
                <Home className="h-4 w-4" />
                <span>Home</span>
              </Link>
              <Link to="/pdf-to-text" className="text-muted-foreground hover:text-primary transition-colors flex items-center space-x-2">
                <FileUp className="h-4 w-4" />
                <span>PDF to Text</span>
              </Link>
              <Link to="/pdf-to-image" className="text-muted-foreground hover:text-primary transition-colors flex items-center space-x-2">
                <Images className="h-4 w-4" />
                <span>Extract Images</span>
              </Link>
            </nav>
            <Link
              to="/account"
              className="flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm text-foreground hover:border-[#5500C0] hover:text-[#5500C0] transition-colors max-w-[180px]"
            >
              <User className="h-4 w-4 shrink-0" />
              <span className="truncate">{accountLabel ?? 'Sign in'}</span>
            </Link>
            <LanguageSelector />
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
              <Link to="/" className="text-foreground hover:text-primary transition-colors flex items-center space-x-3 px-2 py-2 rounded-md hover:bg-accent" onClick={closeMenu}>
                <Home className="h-5 w-5" />
                <span>Home</span>
              </Link>
              <Link to="/pdf-to-text" className="text-muted-foreground hover:text-primary transition-colors flex items-center space-x-3 px-2 py-2 rounded-md hover:bg-accent" onClick={closeMenu}>
                <FileUp className="h-5 w-5" />
                <span>PDF to Text</span>
              </Link>
              <Link to="/pdf-to-image" className="text-muted-foreground hover:text-primary transition-colors flex items-center space-x-3 px-2 py-2 rounded-md hover:bg-accent" onClick={closeMenu}>
                <Images className="h-5 w-5" />
                <span>Extract Images</span>
              </Link>
              <Link to="/account" className="text-muted-foreground hover:text-primary transition-colors flex items-center space-x-3 px-2 py-2 rounded-md hover:bg-accent" onClick={closeMenu}>
                <User className="h-5 w-5" />
                <span>{accountLabel ? `Account (${accountLabel})` : 'Sign in'}</span>
              </Link>
            </nav>
          </div>}
      </div>
    </header>;
});

Header.displayName = 'Header';

export default Header;