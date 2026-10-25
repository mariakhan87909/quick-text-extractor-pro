import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { bestPath, type LocaleCode } from '@/i18n/locales';

export interface RelatedLink {
  to: string;
  label: string;
  description?: string;
}

interface RelatedLinksProps {
  title?: string;
  currentPath?: string;
  links?: RelatedLink[];
  locale?: LocaleCode;
}

const TITLES: Record<string, string> = {
  en: 'Related tools & resources',
  es: 'Herramientas y recursos relacionados',
  fr: 'Outils et ressources associés',
  pt: 'Ferramentas e recursos relacionados',
  ru: 'Связанные инструменты и ресурсы',
};

const DEFAULT_LINKS: Record<string, RelatedLink[]> = {
  en: [
    { to: '/', label: 'Image to Text Converter', description: 'Extract text from JPG, PNG & photos with AI OCR.' },
    { to: '/bulk-image-to-text', label: 'Bulk Image to Text', description: 'Batch OCR up to 50 images and download a ZIP.' },
    { to: '/pdf-to-text', label: 'PDF to Text', description: 'Convert PDF documents into editable plain text.' },
    { to: '/pdf-to-word', label: 'PDF to Word', description: 'Turn PDFs into fully editable DOCX files.' },
    { to: '/image-to-pdf', label: 'Image to PDF', description: 'Combine images into a single PDF document.' },
    { to: '/pdf-to-image', label: 'Extract Images from PDF', description: 'Pull every embedded image out of a PDF.' },
    { to: '/features', label: 'All Features', description: 'See everything Advance ImageToText can do.' },
    { to: '/blog', label: 'OCR Blog & Guides', description: 'Tips, tutorials and OCR best practices.' },
    { to: '/about', label: 'About Us', description: 'Learn more about our AI-powered OCR platform.' },
  ],
  es: [
    { to: '/', label: 'Conversor de imagen a texto', description: 'Extrae texto de JPG, PNG y fotos con OCR con IA.' },
    { to: '/bulk-image-to-text', label: 'Imagen a texto en masa', description: 'OCR por lotes de hasta 50 imágenes y descarga un ZIP.' },
    { to: '/pdf-to-text', label: 'PDF a texto', description: 'Convierte documentos PDF en texto plano editable.' },
    { to: '/pdf-to-word', label: 'PDF a Word', description: 'Convierte PDF en archivos DOCX totalmente editables.' },
    { to: '/image-to-pdf', label: 'Imagen a PDF', description: 'Combina imágenes en un solo documento PDF.' },
    { to: '/pdf-to-image', label: 'Extraer imágenes de PDF', description: 'Extrae cada imagen incrustada de un PDF.' },
    { to: '/features', label: 'Todas las funciones', description: 'Descubre todo lo que Advance ImageToText puede hacer.' },
    { to: '/blog', label: 'Blog y guías de OCR', description: 'Consejos, tutoriales y buenas prácticas de OCR.' },
    { to: '/about', label: 'Sobre nosotros', description: 'Conoce más sobre nuestra plataforma OCR con IA.' },
  ],
  fr: [
    { to: '/', label: "Convertisseur d'image en texte", description: 'Extrayez le texte de JPG, PNG et photos avec un OCR par IA.' },
    { to: '/bulk-image-to-text', label: 'Image en texte en masse', description: "OCR par lots jusqu'à 50 images et téléchargement d'un ZIP." },
    { to: '/pdf-to-text', label: 'PDF en texte', description: 'Convertissez des documents PDF en texte brut modifiable.' },
    { to: '/pdf-to-word', label: 'PDF en Word', description: 'Transformez les PDF en fichiers DOCX entièrement modifiables.' },
    { to: '/image-to-pdf', label: 'Image en PDF', description: 'Combinez des images en un seul document PDF.' },
    { to: '/pdf-to-image', label: 'Extraire les images de PDF', description: 'Extrayez chaque image intégrée d’un PDF.' },
    { to: '/features', label: 'Toutes les fonctionnalités', description: 'Découvrez tout ce que Advance ImageToText peut faire.' },
    { to: '/blog', label: 'Blog et guides OCR', description: 'Conseils, tutoriels et bonnes pratiques OCR.' },
    { to: '/about', label: 'À propos', description: 'En savoir plus sur notre plateforme OCR par IA.' },
  ],
  pt: [
    { to: '/', label: 'Conversor de imagem para texto', description: 'Extraia texto de JPG, PNG e fotos com OCR com IA.' },
    { to: '/bulk-image-to-text', label: 'Imagem para texto em massa', description: 'OCR em lote de até 50 imagens e download de um ZIP.' },
    { to: '/pdf-to-text', label: 'PDF para texto', description: 'Converta documentos PDF em texto simples editável.' },
    { to: '/pdf-to-word', label: 'PDF para Word', description: 'Transforme PDFs em arquivos DOCX totalmente editáveis.' },
    { to: '/image-to-pdf', label: 'Imagem para PDF', description: 'Combine imagens em um único documento PDF.' },
    { to: '/pdf-to-image', label: 'Extrair imagens de PDF', description: 'Retire cada imagem incorporada de um PDF.' },
    { to: '/features', label: 'Todos os recursos', description: 'Veja tudo o que o Advance ImageToText pode fazer.' },
    { to: '/blog', label: 'Blog e guias de OCR', description: 'Dicas, tutoriais e boas práticas de OCR.' },
    { to: '/about', label: 'Sobre nós', description: 'Saiba mais sobre nossa plataforma de OCR com IA.' },
  ],
  ru: [
    { to: '/', label: 'Конвертер изображений в текст', description: 'Извлекайте текст из JPG, PNG и фотографий с помощью OCR с ИИ.' },
    { to: '/bulk-image-to-text', label: 'Массовое «изображение в текст»', description: 'Пакетный OCR до 50 изображений и скачивание ZIP.' },
    { to: '/pdf-to-text', label: 'PDF в текст', description: 'Преобразуйте документы PDF в редактируемый обычный текст.' },
    { to: '/pdf-to-word', label: 'PDF в Word', description: 'Превращайте PDF в полностью редактируемые файлы DOCX.' },
    { to: '/image-to-pdf', label: 'Изображение в PDF', description: 'Объединяйте изображения в один документ PDF.' },
    { to: '/pdf-to-image', label: 'Извлечь изображения из PDF', description: 'Вытаскивайте каждое встроенное изображение из PDF.' },
    { to: '/features', label: 'Все возможности', description: 'Узнайте всё, что умеет Advance ImageToText.' },
    { to: '/blog', label: 'Блог и руководства по OCR', description: 'Советы, уроки и лучшие практики OCR.' },
    { to: '/about', label: 'О нас', description: 'Узнайте больше о нашей платформе OCR с ИИ.' },
  ],
};

const RelatedLinks: React.FC<RelatedLinksProps> = ({
  title,
  currentPath,
  links,
  locale = 'en',
}) => {
  const resolve = (to: string) =>
    to === '/' ? (locale === 'en' ? '/' : `/${locale}`) : bestPath(locale, to);
  const items = (links ?? DEFAULT_LINKS[locale] ?? DEFAULT_LINKS.en)
    .filter((l) => l.to !== currentPath)
    .slice(0, 6);

  return (
    <section className="py-8 sm:py-12">
      <div className="container mx-auto px-2 sm:px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-4 sm:mb-6 text-center">
            {title ?? TITLES[locale] ?? TITLES.en}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {items.map((link) => (
              <Link
                key={link.to}
                to={resolve(link.to)}
                onClick={() => window.scrollTo({ top: 0, behavior: 'instant' })}
                className="group bg-accent/30 hover:bg-accent/50 rounded-xl border border-border/50 hover:border-border hover:shadow-md transition-all duration-200 p-4 sm:p-5 flex items-start justify-between gap-3"
              >
                <div>
                  <h3 className="text-sm sm:text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                    {link.label}
                  </h3>
                  {link.description && (
                    <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                      {link.description}
                    </p>
                  )}
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary flex-shrink-0 mt-1" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default RelatedLinks;
