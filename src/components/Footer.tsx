import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, Twitter, Facebook, Linkedin, Mail, Home, Info, Shield, Phone, Star, BookOpen, FileUp, Images, FileImage, FileType } from 'lucide-react';
const Footer = () => {
  return <footer className="bg-muted/50 border-t border-border mt-8 sm:mt-16">
      <div className="container mx-auto px-2 sm:px-4 py-8 sm:py-12">
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-5 gap-6 sm:gap-8">
          {/* Brand */}
          <div className="col-span-2 sm:col-span-2 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="bg-primary text-primary-foreground rounded-lg p-2">
                <FileText className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <span className="text-lg sm:text-xl font-bold text-foreground">Advance ImageToText         </span>
            </div>
            <p className="text-sm sm:text-base text-muted-foreground mb-4 max-w-md">
              Advanced AI-powered image to text extraction tool. Extract text from images, 
              PDF documents, and photos with high accuracy using cutting-edge latest OCR technology.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Twitter className="h-4 w-4 sm:h-5 sm:w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Facebook className="h-4 w-4 sm:h-5 sm:w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Linkedin className="h-4 w-4 sm:h-5 sm:w-5" />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Mail className="h-4 w-4 sm:h-5 sm:w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-foreground mb-4 text-sm sm:text-base">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-muted-foreground hover:text-primary transition-colors flex items-center text-sm">
                  <Home className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                  Home
                </Link>
              </li>
              <li>
                <Link to="/features" className="text-muted-foreground hover:text-primary transition-colors flex items-center text-sm">
                  <Star className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                  Features
                </Link>
              </li>
              <li>
                <Link to="/blog" className="text-muted-foreground hover:text-primary transition-colors flex items-center text-sm">
                  <BookOpen className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                  Blog
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-muted-foreground hover:text-primary transition-colors flex items-center text-sm">
                  <Info className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-muted-foreground hover:text-primary transition-colors flex items-center text-sm">
                  <Phone className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="text-muted-foreground hover:text-primary transition-colors flex items-center text-sm">
                  <Shield className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                  Privacy Policy
                </Link>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-primary transition-colors flex items-center text-sm">
                  <Info className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                  FAQ
                </a>
              </li>
            </ul>
          </div>


          {/* Tools */}
          <div>
            <h3 className="font-semibold text-foreground mb-4 text-sm sm:text-base">Tools</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/pdf-to-text" className="text-muted-foreground hover:text-primary transition-colors flex items-center text-sm">
                  <FileUp className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                  PDF to Text
                </Link>
              </li>
              <li>
                <Link to="/pdf-to-word" className="text-muted-foreground hover:text-primary transition-colors flex items-center text-sm">
                  <FileType className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                  PDF to Word
                </Link>
              </li>
              <li>
                <Link to="/pdf-to-image" className="text-muted-foreground hover:text-primary transition-colors flex items-center text-sm">
                  <Images className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                  PDF to Image
                </Link>
              </li>
              <li>
                <Link to="/image-to-pdf" className="text-muted-foreground hover:text-primary transition-colors flex items-center text-sm">
                  <FileImage className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                  Image to PDF
                </Link>
              </li>
            </ul>
          </div>

          {/* Languages */}
          <div>
            <h3 className="font-semibold text-foreground mb-4 text-sm sm:text-base">Languages</h3>
            <ul className="space-y-2">
              <li><Link to="/" className="text-muted-foreground hover:text-primary transition-colors text-sm">English</Link></li>
              <li><Link to="/es" className="text-muted-foreground hover:text-primary transition-colors text-sm">Español</Link></li>
              <li><Link to="/fr" className="text-muted-foreground hover:text-primary transition-colors text-sm">Français</Link></li>
              <li><Link to="/ru" className="text-muted-foreground hover:text-primary transition-colors text-sm">Русский</Link></li>
              <li><Link to="/pt" className="text-muted-foreground hover:text-primary transition-colors text-sm">Português</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-4 text-sm sm:text-base">Support</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/contact" className="text-muted-foreground hover:text-primary transition-colors flex items-center text-sm">
                  <Phone className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="text-muted-foreground hover:text-primary transition-colors flex items-center text-sm">
                  <Shield className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                  Privacy Policy
                </Link>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-primary transition-colors flex items-center text-sm">
                  <Info className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                  FAQ
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-6 sm:mt-8 pt-6 sm:pt-8 text-center">
          <p className="text-xs sm:text-sm text-muted-foreground">
            © 2026 Advanced ImageToText . All rights reserved. Built with advanced AI-OCR technology.
          </p>
        </div>
      </div>
    </footer>;
};
export default Footer;
