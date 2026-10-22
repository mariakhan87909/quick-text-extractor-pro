import React, { useState, useEffect, useRef, memo, useCallback, useMemo } from 'react';
import { ChevronDown } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { splitPath, localePath, isLocalized, type LocaleCode } from '@/i18n/locales';

const languages: { code: string; name: string; flagCode: string; path: string; locale: LocaleCode }[] = [
  { code: 'EN', name: 'ENGLISH', flagCode: 'us', path: '/', locale: 'en' },
  { code: 'ES', name: 'SPANISH', flagCode: 'es', path: '/es', locale: 'es' },
  { code: 'FR', name: 'FRANÇAIS', flagCode: 'fr', path: '/fr', locale: 'fr' },
  { code: 'RU', name: 'РУССКИЙ', flagCode: 'ru', path: '/ru', locale: 'ru' },
  { code: 'PT', name: 'PORTUGUÊS', flagCode: 'br', path: '/pt', locale: 'pt' },
];

// Same-page switching: if the current page exists in the target language,
// go to that version; otherwise fall back to that language's homepage.
const targetFor = (pathname: string, locale: LocaleCode, home: string) => {
  const { slug } = splitPath(pathname);
  return slug === '/' || isLocalized(slug, locale) ? localePath(locale, slug) : home;
};

const LanguageSelector = memo(({ variant = 'default' }: { variant?: 'default' | 'footer' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);
  
  const getCurrentLanguage = useCallback(() => {
    const path = location.pathname;
    const lang = languages.find(l => l.path === path || (l.path !== '/' && path.startsWith(l.path)));
    return lang || languages[0];
  }, [location.pathname]);

  const currentLang = useMemo(() => getCurrentLanguage(), [getCurrentLanguage]);
  
  const toggleOpen = useCallback(() => {
    setIsOpen(prev => !prev);
  }, []);
  
  const closeDropdown = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={toggleOpen}
        className={`flex items-center space-x-2 px-2 sm:px-3 py-2 rounded-md border transition-colors ${
          variant === 'footer'
            ? 'border-footer-border text-footer-foreground hover:bg-footer-border/40'
            : 'border-border hover:bg-accent'
        }`}
      >
        <img 
          src={`https://flagcdn.com/w40/${currentLang.flagCode}.png`} 
          alt={currentLang.name} 
          className="w-5 h-4 object-cover rounded-sm"
        />
        <span className="text-sm font-medium md:hidden">{currentLang.code}</span>
        <span className="text-sm font-medium hidden md:inline">{currentLang.name}</span>
        <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      
      {isOpen && (
        <div className="absolute right-0 mt-2 w-28 md:w-44 bg-background text-foreground border border-border rounded-md shadow-lg z-50">
          {languages.map((lang) => (
            <Link
              key={lang.code}
              to={targetFor(location.pathname, lang.locale, lang.path)}
              onClick={closeDropdown}
              className={`flex items-center space-x-3 px-3 md:px-4 py-2.5 text-foreground hover:bg-accent hover:text-accent-foreground transition-colors ${
                currentLang.code === lang.code ? 'bg-accent text-accent-foreground' : ''
              }`}
            >

              <img 
                src={`https://flagcdn.com/w40/${lang.flagCode}.png`} 
                alt={lang.name} 
                className="w-5 h-4 object-cover rounded-sm"
              />
              <span className="text-sm font-medium md:hidden">{lang.code}</span>
              <span className="text-sm font-medium hidden md:inline">{lang.name}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
});

LanguageSelector.displayName = 'LanguageSelector';

export default LanguageSelector;
