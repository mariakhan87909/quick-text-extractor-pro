import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, Twitter, Facebook, Linkedin, Instagram } from 'lucide-react';
import LanguageSelector from './LanguageSelector';

const linkClass = "text-footer-muted hover:text-white transition-colors text-sm";
const headingClass = "font-bold text-footer-foreground mb-4 text-sm uppercase tracking-wide";

const Footer = () => {
  return (
    <footer className="bg-footer text-footer-foreground border-t border-footer-border mt-8 sm:mt-16">
      <div className="container mx-auto px-4 py-10 sm:py-12">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <div className="flex items-center space-x-2 mb-4">
              <div className="bg-primary text-primary-foreground rounded-lg p-2">
                <FileText className="h-5 w-5" />
              </div>
              <span className="text-lg sm:text-xl font-bold text-footer-foreground">Image to Text</span>
            </div>
            <p className="text-sm text-footer-muted leading-relaxed max-w-xs">
              We present an online OCR (Optical Character Recognition) service to extract text from images.
            </p>
          </div>

          {/* Other Tools */}
          <div>
            <h3 className={headingClass}>Other Tools</h3>
            <ul className="space-y-3">
              <li><Link to="/bulk-image-to-text" className={linkClass}>Bulk Image To Text</Link></li>
              <li><Link to="/pdf-to-text" className={linkClass}>Pdf To Text</Link></li>
              <li><Link to="/pdf-to-word" className={linkClass}>Pdf To Word</Link></li>
              <li><Link to="/pdf-to-image" className={linkClass}>Pdf To Image</Link></li>
              <li><Link to="/image-to-pdf" className={linkClass}>Image To Pdf</Link></li>
              <li><Link to="/features" className={linkClass}>Features</Link></li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className={headingClass}>Quick Links</h3>
            <ul className="space-y-3">
              <li><Link to="/blog" className={linkClass}>Blogs</Link></li>
              <li><Link to="/privacy" className={linkClass}>Privacy Policy</Link></li>
              <li><Link to="/about" className={linkClass}>About Us</Link></li>
              <li><Link to="/terms" className={linkClass}>Terms &amp; Conditions</Link></li>
              <li><Link to="/contact" className={linkClass}>Contact Us</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className={headingClass}>Resources</h3>
            <ul className="space-y-3">
              <li><Link to="/" className={linkClass}>Image To Text</Link></li>
              <li><Link to="/es" className={linkClass}>Español</Link></li>
              <li><Link to="/fr" className={linkClass}>Français</Link></li>
              <li><Link to="/ru" className={linkClass}>Русский</Link></li>
              <li><Link to="/pt" className={linkClass}>Português</Link></li>
            </ul>
          </div>

          {/* Language + Email */}
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <h3 className={headingClass}>Select Language</h3>
            <div className="mb-6 max-w-[220px]">
              <LanguageSelector variant="footer" />
            </div>
            <h3 className={headingClass}>Email</h3>
            <a href="mailto:support@advimagetotext.com" className="text-sm font-semibold text-footer-foreground hover:text-primary transition-colors break-all">
              support@advimagetotext.com
            </a>
            <div className="flex gap-2 mt-4">
              {[Facebook, Twitter, Linkedin, Instagram].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  aria-label="Social link"
                  className="bg-primary text-primary-foreground rounded-md p-2 hover:opacity-90 transition-opacity"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-footer-border mt-8 pt-6 text-center">
          <p className="text-xs sm:text-sm text-footer-muted">
            Copyright © All rights reserved | Advanced ImageToText
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
