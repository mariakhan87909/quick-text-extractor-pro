import type { LocaleCode } from './locales';

/** Fixed ToolShell section strings per locale (the "chrome" around tool copy). */
export interface ShellChrome {
  home: string;
  whyUse: (titleLower: string) => string;
  howToUse: (titleLower: string) => string;
  faq: string;
  morePrefix: string;
  moreOr: string;
  moreSuffix: string;
  imgTool: string;
  pdfWord: string;
  bulk: string;
}

export const SHELL_CHROME: Record<LocaleCode, ShellChrome> = {
  en: {
    home: 'Home',
    whyUse: (t) => `Why use our ${t}?`,
    howToUse: (t) => `How to use the ${t}`,
    faq: 'Frequently asked questions',
    morePrefix: 'Looking for more? Try our',
    moreOr: 'or',
    moreSuffix: 'tools.',
    imgTool: 'image to text converter',
    pdfWord: 'PDF to Word',
    bulk: 'bulk image to text',
  },
  es: {
    home: 'Inicio',
    whyUse: (t) => `¿Por qué usar nuestro ${t}?`,
    howToUse: (t) => `Cómo usar el ${t}`,
    faq: 'Preguntas frecuentes',
    morePrefix: '¿Buscas más? Prueba nuestro',
    moreOr: 'o',
    moreSuffix: '.',
    imgTool: 'conversor de imagen a texto',
    pdfWord: 'PDF a Word',
    bulk: 'imagen a texto en lote',
  },
  fr: {
    home: 'Accueil',
    whyUse: (t) => `Pourquoi utiliser notre ${t} ?`,
    howToUse: (t) => `Comment utiliser le ${t}`,
    faq: 'Questions fréquentes',
    morePrefix: 'Vous en voulez plus ? Essayez notre',
    moreOr: 'ou',
    moreSuffix: '.',
    imgTool: 'convertisseur image en texte',
    pdfWord: 'PDF en Word',
    bulk: "conversion d'images en texte en lot",
  },
  pt: {
    home: 'Início',
    whyUse: (t) => `Por que usar nosso ${t}?`,
    howToUse: (t) => `Como usar o ${t}`,
    faq: 'Perguntas frequentes',
    morePrefix: 'Procurando mais? Experimente nosso',
    moreOr: 'ou',
    moreSuffix: '.',
    imgTool: 'conversor de imagem para texto',
    pdfWord: 'PDF para Word',
    bulk: 'imagem para texto em lote',
  },
  ru: {
    home: 'Главная',
    whyUse: (t) => `Почему стоит использовать наш ${t}?`,
    howToUse: (t) => `Как использовать ${t}`,
    faq: 'Часто задаваемые вопросы',
    morePrefix: 'Нужно ещё? Попробуйте наш',
    moreOr: 'или',
    moreSuffix: '.',
    imgTool: 'конвертер изображений в текст',
    pdfWord: 'PDF в Word',
    bulk: 'пакетное преобразование изображений в текст',
  },
};
