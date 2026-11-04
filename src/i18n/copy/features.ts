/** Features page copy per locale. metaTitle/metaDescription: single-line, no double quotes. */
export interface FeaturesCopy {
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  ogTitle: string;
  ogDescription: string;
  twTitle: string;
  twDescription: string;
  crumbName: string;
  h1: string;
  intro: string;
  cards: { title: string; text: string }[];
  specsH: string;
  specs: { title: string; items: string[] }[];
  faqs: { q: string; a: string }[];
}

export const FEATURES_COPY: Record<string, FeaturesCopy> = {
  en: {
    metaTitle: "Features — Free OCR, Translators and File Converters",
    metaDescription: "What Advance ImageToText actually does: multi-pass OCR, image translation, PDF, Word and Excel conversion, and QR and barcode scanning — free, no install.",
    keywords: "OCR features, image to text features, free file converters, PDF converters, QR scanner, image translator",
    ogTitle: "What Advance ImageToText Can Do",
    ogDescription: "Multi-pass OCR, image translation, PDF, Word and Excel converters, and QR and barcode scanners — free tools that run in your browser.",
    twTitle: "What Advance ImageToText Can Do",
    twDescription: "Free OCR, translation and file conversion tools, plus QR and barcode scanners.",
    crumbName: "Features",
    h1: "What This Site Can Actually Do",
    intro: "One site, three kinds of work: read text out of pictures, translate it, and convert files between formats. Here is each capability as it really works — including where it stops.",
    cards: [
      { title: "Read text from any photo", text: "The main extractor reads your image several times with different preparations and layouts, then votes word-by-word on the result. The output is the literal text it read — nothing is spell-corrected or rewritten." },
      { title: "Translate the text you extract", text: "The image translator reads a photo, lets you edit the extracted lines, and translates them — then paints the translation back onto the image itself, so the result is usable as a picture, not just as text." },
      { title: "Turn PDFs into real documents", text: "PDF to Word rebuilds a genuine Word file — fonts, bold and italic runs, clickable links, tables and embedded pictures — instead of dumping plain text into a .docx." },
      { title: "Word and Excel, both directions", text: "Convert Word files to PDF, images and spreadsheets, and spreadsheets to PDF, images and CSV. Each tool states its own honest limits on its page, like first-sheet-only or text-valued cells." },
      { title: "Convert up to 50 images at once", text: "The bulk tool takes a whole folder of photos — receipts, pages, screenshots — and extracts the text from each one, so a digitising job does not become fifty separate uploads." },
      { title: "Scan QR codes and barcodes", text: "Point a camera or upload a photo and read the code on your device — the content is shown first and a link never opens until you tap it. Works in Chrome and Edge on desktop and Android." },
      { title: "Make a QR code in seconds", text: "Type a link or a few words and download a sharp 512x512 PNG for a menu, poster or parcel. The image is drawn by a free QR image service from the text you type." },
      { title: "Private by default", text: "The converters and scanners run in your browser, so ordinary conversions never touch a server. The exceptions — the first OCR server attempt, QR images, cloud PDF-to-Word and translation text — are listed on the privacy page." },
      { title: "Nothing to install", text: "Every tool opens in the browser on a phone, tablet or desktop. Most need no account at all; accounts exist only for extras such as conversion history." },
    ],
    specsH: "The Practical Details",
    specs: [
      { title: "What you can open", items: ["Photos and screenshots: JPG, PNG, GIF, WebP and other common image types", "PDF files up to 50MB for most PDF tools", "Word .docx and Excel .xlsx files up to 25MB", "CSV files up to 25MB", "PowerPoint .pptx files up to 50MB"] },
      { title: "The main extractor", items: ["Images up to 10MB each", "Bulk tool: up to 50 images at once", "Output is literal text — nothing spell-corrected", "A handwriting mode for neat, separated letters", "Clear, well-lit photos read best; blur and glare cause errors"] },
    ],
    faqs: [
      { q: "What does Advance ImageToText actually do?", a: "Three things: it extracts text from images with a multi-pass OCR engine, it translates the text from images, and it converts files between PDF, Word, Excel, image and code formats. Around thirty free tools cover those jobs, each with its own page." },
      { q: "Are my documents private here?", a: "Mostly, yes. The converters and scanners run in your browser, so those files never leave your device. The exceptions are the main extractor's first server-side OCR attempt (it falls back to a local engine if that fails), QR code images drawn by an outside service, cloud PDF-to-Word conversion, and text lines sent to translation providers. The privacy page lists each one." },
      { q: "Does it handle handwriting?", a: "There is a handwriting mode and it copes with neat, separated letters. Joined-up cursive, decorative fonts and text photographed at an angle will contain errors — proofread those results before relying on them." },
    ],
  },
  es: {
    metaTitle: "Funciones OCR - Capacidades de imagen a texto con IA | Advance ImageToText",
    metaDescription: "Explora nuestras funciones avanzadas de OCR: extracción de texto con IA con más del 95% de precisión, compatibilidad con más de 100 idiomas, procesamiento…",
    keywords: "funciones OCR, extracción de texto con IA, OCR multilingüe, procesamiento por lotes, OCR seguro, OCR móvil",
    ogTitle: "Funciones avanzadas de OCR - ImageToText Pro",
    ogDescription: "Explora funciones potentes como OCR con IA, compatibilidad multilingüe, procesamiento por lotes y extracción de texto centrada en la privacidad.",
    twTitle: "Funciones avanzadas de OCR - ImageToText Pro",
    twDescription: "OCR con IA con compatibilidad multilingüe, procesamiento por lotes y extracción de texto centrada en la privacidad.",
    crumbName: "Funciones",
    h1: "Funciones potentes",
    intro: "Descubre todas las capacidades avanzadas de nuestra herramienta de extracción de imagen a texto con IA",
    cards: [
      { title: "Procesamiento ultrarrápido", text: "Nuestros algoritmos avanzados de IA procesan imágenes en segundos, ofreciendo una extracción de texto rápida y precisa sin comprometer la calidad. Perfecto para el procesamiento en masa y las tareas urgentes." },
      { title: "Tecnología OCR avanzada", text: "Impulsada por modelos de aprendizaje automático de última generación que pueden manejar diseños complejos, fuentes diferentes e incluso texto manuscrito con una precisión notable." },
      { title: "Compatibilidad multilingüe", text: "Extrae texto en más de 100 idiomas, incluidos inglés, español, francés, alemán, chino, japonés, árabe y muchos más, con alta precisión." },
      { title: "Privacidad y seguridad", text: "Tus imágenes se procesan localmente en tu navegador y nunca se suben a nuestros servidores. Privacidad y seguridad completas para documentos sensibles e información personal." },
      { title: "Varias opciones de exportación", text: "Descarga el texto extraído como archivos TXT, cópialo al portapapeles o edítalo directamente en nuestra interfaz. Opciones de salida flexibles para cualquier flujo de trabajo." },
      { title: "Optimizado para móviles", text: "Diseño totalmente adaptable que funciona perfectamente en teléfonos, tabletas y ordenadores. Extrae texto sobre la marcha, desde cualquier lugar." },
      { title: "Varios formatos de archivo", text: "Compatibilidad con JPG, PNG, GIF, WebP y otros formatos de imagen populares. Funciona con fotos, capturas de pantalla, documentos escaneados y más." },
      { title: "Procesamiento de texto inteligente", text: "Formato automático del texto, detección de saltos de línea y conservación de la estructura. Mantiene el diseño y el formato originales de tus documentos." },
      { title: "Procesamiento por lotes", text: "Procesa varias imágenes de forma eficiente para proyectos de extracción de texto a gran escala. Ideal para digitalizar documentos y materiales de archivo." },
    ],
    specsH: "Especificaciones técnicas",
    specs: [
      { title: "Tipos de imagen compatibles", items: ["Imágenes JPEG/JPG", "Imágenes PNG", "Imágenes GIF", "Imágenes WebP", "Imágenes BMP", "Imágenes TIFF"] },
      { title: "Capacidades de procesamiento", items: ["Tamaño máximo de archivo: 10 MB", "Resolución: imágenes hasta 4K", "Tiempo de procesamiento: 2-10 segundos", "Tasa de precisión: más del 95% para texto claro", "Idiomas: más de 100 compatibles", "Tipos de texto: impreso y manuscrito"] },
    ],
    faqs: [
      { q: "¿Qué funciones OCR ofrece Advance ImageToText?", a: "Advance ImageToText ofrece OCR con IA con más del 95% de precisión, compatibilidad con más de 100 idiomas, procesamiento de imágenes por lotes, varios formatos de exportación (TXT, portapapeles), procesamiento local en el navegador para tu privacidad, una interfaz optimizada para móviles y compatibilidad con los formatos JPG, PNG, GIF, WebP, BMP y TIFF hasta 10 MB." },
      { q: "¿La herramienta OCR admite texto manuscrito?", a: "Sí, nuestro motor OCR con IA puede reconocer tanto texto impreso como manuscrito. Utiliza redes neuronales avanzadas entrenadas con millones de muestras de texto para una mayor precisión en el contenido manuscrito." },
      { q: "¿Qué tan rápido es el procesamiento de imagen a texto?", a: "Nuestra herramienta OCR procesa las imágenes en 2-10 segundos, según el tamaño y la complejidad de la imagen. Todo el procesamiento ocurre localmente en tu navegador, por lo que la velocidad también depende de la potencia de procesamiento de tu dispositivo." },
    ],
  },
  fr: {
    metaTitle: "Fonctionnalités OCR - Capacités image en texte par IA | Advance ImageToText",
    metaDescription: "Découvrez nos fonctionnalités OCR avancées : extraction de texte par IA avec plus de 95 % de précision, prise en charge de plus de 100 langues, traitement…",
    keywords: "fonctionnalités OCR, extraction de texte par IA, OCR multilingue, traitement par lots, OCR sécurisé, OCR mobile",
    ogTitle: "Fonctionnalités OCR avancées - ImageToText Pro",
    ogDescription: "Découvrez des fonctionnalités puissantes : OCR par IA, prise en charge multilingue, traitement par lots et extraction de texte axée sur la confidentialité.",
    twTitle: "Fonctionnalités OCR avancées - ImageToText Pro",
    twDescription: "OCR par IA avec prise en charge multilingue, traitement par lots et extraction de texte axée sur la confidentialité.",
    crumbName: "Fonctionnalités",
    h1: "Des fonctionnalités puissantes",
    intro: "Découvrez toutes les capacités avancées de notre outil d'extraction d'image en texte alimenté par l'IA",
    cards: [
      { title: "Traitement ultra-rapide", text: "Nos algorithmes d'IA avancés traitent les images en quelques secondes, offrant une extraction de texte rapide et précise sans compromettre la qualité. Parfait pour le traitement en masse et les tâches urgentes." },
      { title: "Technologie OCR avancée", text: "Alimentée par des modèles d'apprentissage automatique de pointe capables de gérer des mises en page complexes, des polices différentes et même le texte manuscrit avec une précision remarquable." },
      { title: "Prise en charge multilingue", text: "Extrayez du texte dans plus de 100 langues, dont l'anglais, l'espagnol, le français, l'allemand, le chinois, le japonais, l'arabe et bien d'autres, avec une grande précision." },
      { title: "Confidentialité et sécurité", text: "Vos images sont traitées localement dans votre navigateur et ne sont jamais téléversées sur nos serveurs. Confidentialité et sécurité complètes pour les documents sensibles et les informations personnelles." },
      { title: "Plusieurs options d'exportation", text: "Téléchargez le texte extrait en fichiers TXT, copiez-le dans le presse-papiers ou modifiez-le directement dans notre interface. Des options de sortie flexibles pour tout flux de travail." },
      { title: "Optimisé pour mobile", text: "Un design entièrement adaptatif qui fonctionne parfaitement sur smartphones, tablettes et ordinateurs. Extrayez du texte en déplacement, de n'importe où." },
      { title: "Plusieurs formats de fichiers", text: "Prise en charge de JPG, PNG, GIF, WebP et d'autres formats d'image populaires. Fonctionne avec les photos, captures d'écran, documents scannés et plus encore." },
      { title: "Traitement de texte intelligent", text: "Mise en forme automatique du texte, détection des sauts de ligne et conservation de la structure. Conserve la mise en page et le formatage d'origine de vos documents." },
      { title: "Traitement par lots", text: "Traitez plusieurs images efficacement pour des projets d'extraction de texte à grande échelle. Idéal pour numériser des documents et des matériaux d'archive." },
    ],
    specsH: "Spécifications techniques",
    specs: [
      { title: "Types d'images pris en charge", items: ["Images JPEG/JPG", "Images PNG", "Images GIF", "Images WebP", "Images BMP", "Images TIFF"] },
      { title: "Capacités de traitement", items: ["Taille maximale de fichier : 10 Mo", "Résolution : images jusqu'à 4K", "Temps de traitement : 2 à 10 secondes", "Taux de précision : plus de 95 % pour le texte net", "Langues : plus de 100 prises en charge", "Types de texte : imprimé et manuscrit"] },
    ],
    faqs: [
      { q: "Quelles fonctionnalités OCR offre Advance ImageToText ?", a: "Advance ImageToText offre un OCR par IA avec plus de 95 % de précision, la prise en charge de plus de 100 langues, le traitement d'images par lots, plusieurs formats d'exportation (TXT, presse-papiers), le traitement local dans le navigateur pour la confidentialité, une interface optimisée pour mobile et la prise en charge des formats JPG, PNG, GIF, WebP, BMP, TIFF jusqu'à 10 Mo." },
      { q: "L'outil OCR prend-il en charge le texte manuscrit ?", a: "Oui, notre moteur OCR par IA peut reconnaître le texte imprimé comme le texte manuscrit. Il utilise des réseaux de neurones avancés entraînés sur des millions d'échantillons de texte pour une meilleure précision sur le contenu manuscrit." },
      { q: "À quelle vitesse se fait le traitement d'image en texte ?", a: "Notre outil OCR traite les images en 2 à 10 secondes selon la taille et la complexité de l'image. Tout le traitement se fait localement dans votre navigateur, donc la vitesse dépend aussi de la puissance de traitement de votre appareil." },
    ],
  },
  pt: {
    metaTitle: "Recursos de OCR - Capacidades de imagem para texto com IA | Advance ImageToText",
    metaDescription: "Explore nossos recursos avançados de OCR: extração de texto com IA com mais de 95% de precisão, suporte a mais de 100 idiomas, processamento em lote,…",
    keywords: "recursos de OCR, extração de texto com IA, OCR multilíngue, processamento em lote, OCR seguro, OCR móvel",
    ogTitle: "Recursos avançados de OCR - ImageToText Pro",
    ogDescription: "Explore recursos poderosos, incluindo OCR com IA, suporte multilíngue, processamento em lote e extração de texto focada em privacidade.",
    twTitle: "Recursos avançados de OCR - ImageToText Pro",
    twDescription: "OCR com IA com suporte multilíngue, processamento em lote e extração de texto focada em privacidade.",
    crumbName: "Recursos",
    h1: "Recursos poderosos",
    intro: "Descubra todas as capacidades avançadas da nossa ferramenta de extração de imagem para texto com IA",
    cards: [
      { title: "Processamento ultrarrápido", text: "Nossos algoritmos avançados de IA processam imagens em segundos, entregando extração de texto rápida e precisa sem comprometer a qualidade. Perfeito para processamento em massa e tarefas urgentes." },
      { title: "Tecnologia OCR avançada", text: "Alimentada por modelos de aprendizado de máquina de última geração que lidam com layouts complexos, fontes diferentes e até texto manuscrito com precisão notável." },
      { title: "Suporte multilíngue", text: "Extraia texto em mais de 100 idiomas, incluindo inglês, espanhol, francês, alemão, chinês, japonês, árabe e muitos outros, com alta precisão." },
      { title: "Privacidade e segurança", text: "Suas imagens são processadas localmente no seu navegador e nunca enviadas aos nossos servidores. Privacidade e segurança completas para documentos sensíveis e informações pessoais." },
      { title: "Várias opções de exportação", text: "Baixe o texto extraído como arquivos TXT, copie para a área de transferência ou edite diretamente na nossa interface. Opções de saída flexíveis para qualquer fluxo de trabalho." },
      { title: "Otimizado para dispositivos móveis", text: "Design totalmente responsivo que funciona perfeitamente em smartphones, tablets e desktops. Extraia texto em qualquer lugar." },
      { title: "Vários formatos de arquivo", text: "Suporte a JPG, PNG, GIF, WebP e outros formatos de imagem populares. Funciona com fotos, capturas de tela, documentos digitalizados e muito mais." },
      { title: "Processamento de texto inteligente", text: "Formatação automática de texto, detecção de quebras de linha e preservação da estrutura. Mantém o layout e a formatação originais dos seus documentos." },
      { title: "Processamento em lote", text: "Processe várias imagens com eficiência para projetos de extração de texto em grande escala. Ideal para digitalizar documentos e materiais de arquivo." },
    ],
    specsH: "Especificações técnicas",
    specs: [
      { title: "Tipos de imagem aceitos", items: ["Imagens JPEG/JPG", "Imagens PNG", "Imagens GIF", "Imagens WebP", "Imagens BMP", "Imagens TIFF"] },
      { title: "Capacidades de processamento", items: ["Tamanho máximo do arquivo: 10 MB", "Resolução: imagens até 4K", "Tempo de processamento: 2 a 10 segundos", "Taxa de precisão: mais de 95% para texto nítido", "Idiomas: mais de 100 aceitos", "Tipos de texto: impresso e manuscrito"] },
    ],
    faqs: [
      { q: "Quais recursos de OCR o Advance ImageToText oferece?", a: "O Advance ImageToText oferece OCR com IA com mais de 95% de precisão, suporte a mais de 100 idiomas, processamento de imagens em lote, vários formatos de exportação (TXT, área de transferência), processamento local no navegador para privacidade, interface otimizada para dispositivos móveis e suporte aos formatos JPG, PNG, GIF, WebP, BMP, TIFF de até 10 MB." },
      { q: "A ferramenta OCR aceita texto manuscrito?", a: "Sim, nosso mecanismo de OCR com IA reconhece texto impresso e manuscrito. Ele usa redes neurais avançadas treinadas em milhões de amostras de texto para maior precisão no conteúdo manuscrito." },
      { q: "Quão rápido é o processamento de imagem para texto?", a: "Nossa ferramenta OCR processa imagens em 2 a 10 segundos, dependendo do tamanho e da complexidade da imagem. Todo o processamento acontece localmente no seu navegador, então a velocidade também depende do poder de processamento do seu dispositivo." },
    ],
  },
  ru: {
    metaTitle: "Возможности OCR - функции «изображение в текст» с ИИ | Advance ImageToText",
    metaDescription: "Изучите наши продвинутые возможности OCR: извлечение текста с ИИ с точностью более 95%, поддержка более 100 языков, пакетная обработка, локальная обработка…",
    keywords: "возможности OCR, извлечение текста с ИИ, многоязычный OCR, пакетная обработка, безопасный OCR, мобильный OCR",
    ogTitle: "Продвинутые возможности OCR - ImageToText Pro",
    ogDescription: "Изучите мощные возможности: OCR с ИИ, многоязычная поддержка, пакетная обработка и извлечение текста с упором на приватность.",
    twTitle: "Продвинутые возможности OCR - ImageToText Pro",
    twDescription: "OCR с ИИ с многоязычной поддержкой, пакетной обработкой и извлечением текста с упором на приватность.",
    crumbName: "Возможности",
    h1: "Мощные возможности",
    intro: "Откройте все продвинутые возможности нашего инструмента извлечения текста из изображений на базе ИИ",
    cards: [
      { title: "Молниеносная обработка", text: "Наши продвинутые алгоритмы ИИ обрабатывают изображения за секунды, обеспечивая быстрое и точное извлечение текста без ущерба качеству. Идеально для массовой обработки и срочных задач." },
      { title: "Продвинутая технология OCR", text: "Работает на передовых моделях машинного обучения, которые справляются со сложными макетами, разными шрифтами и даже рукописным текстом с замечательной точностью." },
      { title: "Многоязычная поддержка", text: "Извлекайте текст более чем на 100 языках, включая английский, испанский, французский, немецкий, китайский, японский, арабский и многие другие, с высокой точностью." },
      { title: "Приватность и безопасность", text: "Ваши изображения обрабатываются локально в вашем браузере и никогда не загружаются на наши серверы. Полная приватность и безопасность для чувствительных документов и личной информации." },
      { title: "Несколько вариантов экспорта", text: "Скачивайте извлечённый текст в виде файлов TXT, копируйте в буфер обмена или редактируйте прямо в нашем интерфейсе. Гибкие варианты вывода для любого рабочего процесса." },
      { title: "Оптимизация для мобильных", text: "Полностью адаптивный дизайн, который отлично работает на смартфонах, планшетах и компьютерах. Извлекайте текст на ходу, откуда угодно." },
      { title: "Несколько форматов файлов", text: "Поддержка JPG, PNG, GIF, WebP и других популярных форматов изображений. Работает с фотографиями, скриншотами, отсканированными документами и многим другим." },
      { title: "Умная обработка текста", text: "Автоматическое форматирование текста, определение разрывов строк и сохранение структуры. Сохраняет исходный макет и форматирование ваших документов." },
      { title: "Пакетная обработка", text: "Эффективно обрабатывайте несколько изображений для крупномасштабных проектов извлечения текста. Идеально для оцифровки документов и архивных материалов." },
    ],
    specsH: "Технические характеристики",
    specs: [
      { title: "Поддерживаемые типы изображений", items: ["Изображения JPEG/JPG", "Изображения PNG", "Изображения GIF", "Изображения WebP", "Изображения BMP", "Изображения TIFF"] },
      { title: "Возможности обработки", items: ["Максимальный размер файла: 10 МБ", "Разрешение: изображения до 4K", "Время обработки: 2-10 секунд", "Точность: более 95% для чёткого текста", "Языки: поддерживается более 100", "Типы текста: печатный и рукописный"] },
    ],
    faqs: [
      { q: "Какие возможности OCR предлагает Advance ImageToText?", a: "Advance ImageToText предлагает OCR с ИИ с точностью более 95%, поддержку более 100 языков, пакетную обработку изображений, несколько форматов экспорта (TXT, буфер обмена), локальную обработку в браузере для приватности, интерфейс, оптимизированный для мобильных, и поддержку форматов JPG, PNG, GIF, WebP, BMP, TIFF до 10 МБ." },
      { q: "Поддерживает ли инструмент OCR рукописный текст?", a: "Да, наш OCR-движок с ИИ может распознавать как печатный, так и рукописный текст. Он использует продвинутые нейронные сети, обученные на миллионах образцов текста, для повышенной точности на рукописном содержимом." },
      { q: "Насколько быстра обработка «изображение в текст»?", a: "Наш инструмент OCR обрабатывает изображения за 2-10 секунд в зависимости от размера и сложности изображения. Вся обработка происходит локально в вашем браузере, поэтому скорость также зависит от вычислительной мощности вашего устройства." },
    ],
  },
};
