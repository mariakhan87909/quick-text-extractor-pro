import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FileText, Twitter, Facebook, Linkedin, Instagram } from 'lucide-react';
import LanguageSelector from './LanguageSelector';
import { bestPath, splitPath } from '@/i18n/locales';

const linkClass = "text-footer-muted hover:text-white transition-colors text-sm";
const headingClass = "font-bold text-footer-foreground mb-4 text-sm uppercase tracking-wide";

const STR: Record<string, {
  blurb: string; otherTools: string; quickLinks: string; resources: string; selectLanguage: string;
  features: string; blogs: string; privacy: string; about: string; terms: string; contact: string;
}> = {
  en: {
    blurb: 'We present an online OCR (Optical Character Recognition) service to extract text from images.',
    otherTools: 'Other Tools', quickLinks: 'Quick Links', resources: 'Resources', selectLanguage: 'Select Language',
    features: 'Features', blogs: 'Blogs', privacy: 'Privacy Policy', about: 'About Us', terms: 'Terms & Conditions', contact: 'Contact Us',
  },
  es: {
    blurb: 'Presentamos un servicio OCR (reconocimiento óptico de caracteres) en línea para extraer texto de imágenes.',
    otherTools: 'Otras herramientas', quickLinks: 'Enlaces rápidos', resources: 'Recursos', selectLanguage: 'Seleccionar idioma',
    features: 'Funciones', blogs: 'Blogs', privacy: 'Política de privacidad', about: 'Sobre nosotros', terms: 'Términos y condiciones', contact: 'Contáctanos',
  },
  fr: {
    blurb: 'Nous présentons un service OCR (reconnaissance optique de caractères) en ligne pour extraire le texte des images.',
    otherTools: 'Autres outils', quickLinks: 'Liens rapides', resources: 'Ressources', selectLanguage: 'Choisir la langue',
    features: 'Fonctionnalités', blogs: 'Blogs', privacy: 'Politique de confidentialité', about: 'À propos', terms: 'Conditions générales', contact: 'Contactez-nous',
  },
  pt: {
    blurb: 'Apresentamos um serviço de OCR (reconhecimento óptico de caracteres) on-line para extrair texto de imagens.',
    otherTools: 'Outras ferramentas', quickLinks: 'Links rápidos', resources: 'Recursos', selectLanguage: 'Selecionar idioma',
    features: 'Recursos', blogs: 'Blogs', privacy: 'Política de privacidade', about: 'Sobre nós', terms: 'Termos e condições', contact: 'Fale conosco',
  },
  ru: {
    blurb: 'Мы представляем онлайн-сервис OCR (оптического распознавания символов) для извлечения текста из изображений.',
    otherTools: 'Другие инструменты', quickLinks: 'Быстрые ссылки', resources: 'Ресурсы', selectLanguage: 'Выбрать язык',
    features: 'Возможности', blogs: 'Блоги', privacy: 'Политика конфиденциальности', about: 'О нас', terms: 'Условия использования', contact: 'Свяжитесь с нами',
  },
};

const Footer = () => {
  const location = useLocation();
  const { locale } = splitPath(location.pathname);
  const t = STR[locale] ?? STR.en;
  const bp = (slug: string) => bestPath(locale, slug);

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
              {t.blurb}
            </p>
          </div>

          {/* Other Tools */}
          <div>
            <h3 className={headingClass}>{t.otherTools}</h3>
            <ul className="space-y-3">
              <li><Link to={bp('/bulk-image-to-text')} className={linkClass}>Bulk Image To Text</Link></li>
              <li><Link to={bp('/pdf-to-text')} className={linkClass}>Pdf To Text</Link></li>
              <li><Link to={bp('/pdf-to-word')} className={linkClass}>Pdf To Word</Link></li>
              <li><Link to={bp('/pdf-to-image')} className={linkClass}>Pdf To Image</Link></li>
              <li><Link to={bp('/image-to-pdf')} className={linkClass}>Image To Pdf</Link></li>
              <li><Link to={bp('/features')} className={linkClass}>{t.features}</Link></li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className={headingClass}>{t.quickLinks}</h3>
            <ul className="space-y-3">
              <li><Link to="/blog" className={linkClass}>{t.blogs}</Link></li>
              <li><Link to={bp('/privacy')} className={linkClass}>{t.privacy}</Link></li>
              <li><Link to={bp('/about')} className={linkClass}>{t.about}</Link></li>
              <li><Link to={bp('/terms')} className={linkClass}>{t.terms}</Link></li>
              <li><Link to={bp('/contact')} className={linkClass}>{t.contact}</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className={headingClass}>{t.resources}</h3>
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
            <h3 className={headingClass}>{t.selectLanguage}</h3>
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
