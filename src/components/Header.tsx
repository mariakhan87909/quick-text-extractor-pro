
import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, Menu, X, Home, Star, Info } from 'lucide-react';
import { useState } from 'react';
import ThemeToggle from './ThemeToggle';
import LanguageSelector from './LanguageSelector';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="bg-white dark:bg-gray-900 shadow-sm border-b border-border">
      <div className="container mx-auto px-2 sm:px-4">
        <div className="flex items-center justify-between h-14 sm:h-16">
          {/* Logo */}
          <Link to="/" onClick={() => window.location.href = '/'} className="flex items-center space-x-1 sm:space-x-2">
            <div className="bg-primary text-primary-foreground rounded-lg p-1.5 sm:p-2">
              <FileText className="h-4 w-4 sm:h-6 sm:w-6" />
            </div>
            <span className="text-sm sm:text-xl font-bold text-foreground hidden xs:block">ImageToText Pro</span>
            <span className="text-xs font-bold text-foreground block xs:hidden">ITP</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <nav className="flex items-center space-x-6">
              <Link to="/" className="text-foreground hover:text-primary transition-colors flex items-center space-x-2">
                <Home className="h-4 w-4" />
                <span>Home</span>
              </Link>
              <Link to="/features" className="text-muted-foreground hover:text-primary transition-colors flex items-center space-x-2">
                <Star className="h-4 w-4" />
                <span>Features</span>
              </Link>
              <Link to="/about" className="text-muted-foreground hover:text-primary transition-colors flex items-center space-x-2">
                <Info className="h-4 w-4" />
                <span>About</span>
              </Link>
            </nav>
            <LanguageSelector />
            <ThemeToggle />
          </div>

          {/* Mobile Menu - Theme Toggle, Language, and Hamburger */}
          <div className="md:hidden flex items-center space-x-2">
            <LanguageSelector />
            <ThemeToggle />
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-md hover:bg-accent transition-colors"
            >
              {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-border">
            <nav className="flex flex-col space-y-4">
              <Link
                to="/"
                className="text-foreground hover:text-primary transition-colors flex items-center space-x-3 px-2 py-2 rounded-md hover:bg-accent"
                onClick={() => setIsMenuOpen(false)}
              >
                <Home className="h-5 w-5" />
                <span>Home</span>
              </Link>
              <Link
                to="/features"
                className="text-muted-foreground hover:text-primary transition-colors flex items-center space-x-3 px-2 py-2 rounded-md hover:bg-accent"
                onClick={() => setIsMenuOpen(false)}
              >
                <Star className="h-5 w-5" />
                <span>Features</span>
              </Link>
              <Link
                to="/about"
                className="text-muted-foreground hover:text-primary transition-colors flex items-center space-x-3 px-2 py-2 rounded-md hover:bg-accent"
                onClick={() => setIsMenuOpen(false)}
              >
                <Info className="h-5 w-5" />
                <span>About</span>
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
