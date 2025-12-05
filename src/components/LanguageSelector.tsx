import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const languages = [
  { code: 'en', name: 'ENGLISH', flag: '🇺🇸', path: '/' },
  { code: 'es', name: 'SPANISH', flag: '🇪🇸', path: '/es' },
  { code: 'fr', name: 'FRANÇAIS', flag: '🇫🇷', path: '/fr' },
  { code: 'ru', name: 'РУССКИЙ', flag: '🇷🇺', path: '/ru' },
  { code: 'pt', name: 'PORTUGUÊS', flag: '🇧🇷', path: '/pt' },
];

const LanguageSelector = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  
  const getCurrentLanguage = () => {
    const path = location.pathname;
    const lang = languages.find(l => l.path === path || (l.path !== '/' && path.startsWith(l.path)));
    return lang || languages[0];
  };

  const currentLang = getCurrentLanguage();

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-3 py-2 rounded-md border border-border hover:bg-accent transition-colors"
      >
        <span className="text-lg">{currentLang.flag}</span>
        <span className="text-sm font-medium">{currentLang.name}</span>
        <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      
      {isOpen && (
        <div className="absolute right-0 mt-2 w-44 bg-background border border-border rounded-md shadow-lg z-50">
          {languages.map((lang) => (
            <Link
              key={lang.code}
              to={lang.path}
              onClick={() => setIsOpen(false)}
              className={`flex items-center space-x-3 px-4 py-2.5 hover:bg-accent transition-colors ${
                currentLang.code === lang.code ? 'bg-accent' : ''
              }`}
            >
              <span className="text-lg">{lang.flag}</span>
              <span className="text-sm font-medium">{lang.name}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default LanguageSelector;
