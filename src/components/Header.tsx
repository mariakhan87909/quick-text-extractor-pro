
import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, Menu, X, Home, Star, BookOpen, Info, Phone } from 'lucide-react';
import { useState } from 'react';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="bg-white shadow-sm border-b border-border">
      <div className="container mx-auto px-2 sm:px-4">
        <div className="flex items-center justify-between h-14 sm:h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-1 sm:space-x-2">
            <div className="bg-primary text-primary-foreground rounded-lg p-1.5 sm:p-2">
              <FileText className="h-4 w-4 sm:h-6 sm:w-6" />
            </div>
            <span className="text-sm sm:text-xl font-bold text-foreground hidden xs:block">ImageToText Pro</span>
            <span className="text-xs font-bold text-foreground block xs:hidden">ITP</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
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
            <Link to="/privacy" className="text-muted-foreground hover:text-primary transition-colors flex items-center space-x-2">
              <BookOpen className="h-4 w-4" />
              <span>Privacy</span>
            </Link>
            <Link to="/contact" className="text-muted-foreground hover:text-primary transition-colors flex items-center space-x-2">
              <Phone className="h-4 w-4" />
              <span>Contact</span>
            </Link>
          </nav>

          {/* Tablet Navigation - Icons only */}
          <nav className="hidden md:flex lg:hidden items-center space-x-4">
            <Link to="/" className="text-foreground hover:text-primary transition-colors p-2" title="Home">
              <Home className="h-5 w-5" />
            </Link>
            <Link to="/features" className="text-muted-foreground hover:text-primary transition-colors p-2" title="Features">
              <Star className="h-5 w-5" />
            </Link>
            <Link to="/about" className="text-muted-foreground hover:text-primary transition-colors p-2" title="About">
              <Info className="h-5 w-5" />
            </Link>
            <Link to="/privacy" className="text-muted-foreground hover:text-primary transition-colors p-2" title="Privacy">
              <BookOpen className="h-5 w-5" />
            </Link>
            <Link to="/contact" className="text-muted-foreground hover:text-primary transition-colors p-2" title="Contact">
              <Phone className="h-5 w-5" />
            </Link>
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 rounded-md hover:bg-accent"
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-border">
            <nav className="flex flex-col space-y-4">
              <Link
                to="/"
                className="text-foreground hover:text-primary transition-colors flex items-center space-x-3 px-2"
                onClick={() => setIsMenuOpen(false)}
              >
                <Home className="h-5 w-5" />
                <span>Home</span>
              </Link>
              <Link
                to="/features"
                className="text-muted-foreground hover:text-primary transition-colors flex items-center space-x-3 px-2"
                onClick={() => setIsMenuOpen(false)}
              >
                <Star className="h-5 w-5" />
                <span>Features</span>
              </Link>
              <Link
                to="/about"
                className="text-muted-foreground hover:text-primary transition-colors flex items-center space-x-3 px-2"
                onClick={() => setIsMenuOpen(false)}
              >
                <Info className="h-5 w-5" />
                <span>About</span>
              </Link>
              <Link
                to="/privacy"
                className="text-muted-foreground hover:text-primary transition-colors flex items-center space-x-3 px-2"
                onClick={() => setIsMenuOpen(false)}
              >
                <BookOpen className="h-5 w-5" />
                <span>Privacy</span>
              </Link>
              <Link
                to="/contact"
                className="text-muted-foreground hover:text-primary transition-colors flex items-center space-x-3 px-2"
                onClick={() => setIsMenuOpen(false)}
              >
                <Phone className="h-5 w-5" />
                <span>Contact</span>
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
