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
    metaTitle: "Funciones — OCR, traductores y conversores de archivos gratis",
    metaDescription: "Qué hace Advance ImageToText: OCR de varias pasadas, traducción de imágenes, conversión de PDF, Word y Excel, y escáneres QR y de códigos de barras. Gratis.",
    keywords: "funciones ocr, funciones de imagen a texto, conversores de archivos gratis, conversores pdf, escáner qr, traductor de imágenes",
    ogTitle: "Qué puede hacer Advance ImageToText",
    ogDescription: "OCR de varias pasadas, traducción de imágenes, conversores de PDF, Word y Excel, y escáneres de QR y códigos de barras: herramientas gratis que se ejecutan en tu navegador.",
    twTitle: "Qué puede hacer Advance ImageToText",
    twDescription: "OCR, traducción y conversión de archivos gratis, más escáneres de QR y códigos de barras.",
    crumbName: "Funciones",
    h1: "Qué puede hacer este sitio en realidad",
    intro: "Un sitio, tres tipos de trabajo: leer texto de imágenes, traducirlo y convertir archivos entre formatos. Aquí va cada capacidad tal como funciona de verdad, incluidas sus limitaciones.",
    cards: [
      { title: "Lee texto de cualquier foto", text: "El extractor principal lee tu imagen varias veces con distintas preparaciones y diseños, y luego vota palabra por palabra sobre el resultado. La salida es el texto literal que leyó: nada se corrige ni se reescribe." },
      { title: "Traduce el texto que extraes", text: "El traductor de imágenes lee una foto, te deja editar las líneas extraídas y las traduce; luego pinta la traducción de vuelta sobre la propia imagen, así el resultado sirve como imagen, no solo como texto." },
      { title: "Convierte PDF en documentos de verdad", text: "PDF a Word reconstruye un archivo Word auténtico — fuentes, negritas y cursivas, enlaces en los que se puede hacer clic, tablas e imágenes incrustadas — en lugar de volcar texto plano en un .docx." },
      { title: "Word y Excel, en ambas direcciones", text: "Convierte archivos de Word a PDF, imágenes y hojas de cálculo, y hojas de cálculo a PDF, imágenes y CSV. Cada herramienta declara sus propios límites honestos en su página, como solo la primera hoja o celdas con valores de texto." },
      { title: "Convierte hasta 50 imágenes a la vez", text: "La herramienta por lotes acepta una carpeta entera de fotos — recibos, páginas, capturas de pantalla — y extrae el texto de cada una, así un trabajo de digitalización no se convierte en cincuenta subidas separadas." },
      { title: "Escanea códigos QR y de barras", text: "Apunta una cámara o sube una foto y lee el código en tu dispositivo: el contenido se muestra primero y un enlace nunca se abre hasta que lo tocas. Funciona en Chrome y Edge en escritorio y Android." },
      { title: "Crea un código QR en segundos", text: "Escribe un enlace o unas palabras y descarga un PNG nítido de 512x512 para un menú, un cartel o un paquete. La imagen la dibuja un servicio gratuito de imágenes QR a partir del texto que escribes." },
      { title: "Privado por defecto", text: "Los conversores y escáneres se ejecutan en tu navegador, así que las conversiones normales nunca tocan un servidor. Las excepciones — el primer intento de OCR en servidor, las imágenes QR, el PDF a Word en la nube y el texto de traducción — están en la página de privacidad." },
      { title: "Nada que instalar", text: "Cada herramienta se abre en el navegador en un teléfono, una tableta o un ordenador. La mayoría no necesita cuenta; las cuentas existen solo para extras como el historial de conversiones." },
    ],
    specsH: "Los detalles prácticos",
    specs: [
      { title: "Qué puedes abrir", items: ["Fotos y capturas de pantalla: JPG, PNG, GIF, WebP y otros tipos de imagen comunes", "Archivos PDF de hasta 50 MB para la mayoría de las herramientas de PDF", "Archivos de Word .docx y Excel .xlsx de hasta 25 MB", "Archivos CSV de hasta 25 MB", "Archivos de PowerPoint .pptx de hasta 50 MB"] },
      { title: "El extractor principal", items: ["Imágenes de hasta 10 MB cada una", "Herramienta por lotes: hasta 50 imágenes a la vez", "La salida es texto literal: nada se corrige ortográficamente", "Un modo de escritura a mano para letras ordenadas y separadas", "Las fotos claras y bien iluminadas se leen mejor; el desenfoque y los reflejos causan errores"] },
    ],
    faqs: [
      { q: "¿Qué hace Advance ImageToText en realidad?", a: "Tres cosas: extrae texto de imágenes con un motor OCR de varias pasadas, traduce el texto de las imágenes y convierte archivos entre los formatos PDF, Word, Excel, imagen y código. Unas treinta herramientas gratuitas cubren esos trabajos, cada una con su propia página." },
      { q: "¿Mis documentos son privados aquí?", a: "En su mayoría, sí. Los conversores y escáneres se ejecutan en tu navegador, así que esos archivos nunca salen de tu dispositivo. Las excepciones son el primer intento de OCR del extractor principal en el servidor (si falla, recurre a un motor local), las imágenes de códigos QR dibujadas por un servicio externo, la conversión de PDF a Word en la nube y las líneas de texto enviadas a los proveedores de traducción. La página de privacidad enumera cada una." },
      { q: "¿Admite escritura a mano?", a: "Hay un modo de escritura a mano y se las arregla con letras ordenadas y separadas. La cursiva ligada, las fuentes decorativas y el texto fotografiado en ángulo contendrán errores: revisa esos resultados antes de fiarte de ellos." },
    ],
  },
  fr: {
    metaTitle: "Fonctionnalités — OCR, traducteurs et convertisseurs gratuits",
    metaDescription: "Ce que fait Advance ImageToText : OCR multi-passes, traduction d'images, conversion PDF, Word et Excel, scan QR et codes-barres. Gratuit, sans installation.",
    keywords: "fonctionnalités ocr, fonctionnalités image en texte, convertisseurs de fichiers gratuits, convertisseurs pdf, scanner qr, traducteur d'images",
    ogTitle: "Ce que peut faire Advance ImageToText",
    ogDescription: "OCR en plusieurs passes, traduction d'images, convertisseurs PDF, Word et Excel, et scanners QR et codes-barres — des outils gratuits qui tournent dans votre navigateur.",
    twTitle: "Ce que peut faire Advance ImageToText",
    twDescription: "OCR, traduction et conversion de fichiers gratuits, plus des scanners QR et codes-barres.",
    crumbName: "Fonctionnalités",
    h1: "Ce que ce site peut vraiment faire",
    intro: "Un site, trois sortes de travail : lire le texte des images, le traduire, et convertir les fichiers d'un format à l'autre. Voici chaque capacité telle qu'elle fonctionne vraiment — y compris là où elle s'arrête.",
    cards: [
      { title: "Lire le texte de n'importe quelle photo", text: "L'extracteur principal lit votre image plusieurs fois avec différentes préparations et mises en page, puis vote mot par mot sur le résultat. La sortie est le texte littéral qu'il a lu — rien n'est corrigé ni réécrit." },
      { title: "Traduire le texte que vous extrayez", text: "Le traducteur d'images lit une photo, vous laisse modifier les lignes extraites et les traduit — puis repeint la traduction sur l'image elle-même, pour que le résultat soit utilisable comme image, et pas seulement comme texte." },
      { title: "Transformer les PDF en vrais documents", text: "PDF en Word reconstruit un vrai fichier Word — polices, passages en gras et en italique, liens cliquables, tableaux et images intégrées — au lieu de déverser du texte brut dans un .docx." },
      { title: "Word et Excel, dans les deux sens", text: "Convertissez les fichiers Word en PDF, images et feuilles de calcul, et les feuilles de calcul en PDF, images et CSV. Chaque outil indique ses propres limites honnêtes sur sa page, comme première feuille seulement ou cellules à valeurs textuelles." },
      { title: "Convertir jusqu'à 50 images à la fois", text: "L'outil par lots prend tout un dossier de photos — reçus, pages, captures d'écran — et extrait le texte de chacune, pour qu'un travail de numérisation ne devienne pas cinquante téléversements séparés." },
      { title: "Scanner les codes QR et les codes-barres", text: "Pointez une caméra ou téléversez une photo et lisez le code sur votre appareil — le contenu s'affiche d'abord et un lien ne s'ouvre jamais avant que vous le touchiez. Fonctionne dans Chrome et Edge sur bureau et Android." },
      { title: "Faire un code QR en quelques secondes", text: "Tapez un lien ou quelques mots et téléchargez un PNG net de 512x512 pour un menu, une affiche ou un colis. L'image est dessinée par un service gratuit d'images QR à partir du texte que vous tapez." },
      { title: "Privé par défaut", text: "Les convertisseurs et scanners tournent dans votre navigateur, donc les conversions ordinaires ne touchent jamais un serveur. Les exceptions — la première tentative OCR côté serveur, les images QR, le PDF en Word dans le cloud et le texte de traduction — sont listées sur la page de confidentialité." },
      { title: "Rien à installer", text: "Chaque outil s'ouvre dans le navigateur sur téléphone, tablette ou bureau. La plupart n'ont besoin d'aucun compte ; les comptes n'existent que pour des extras comme l'historique des conversions." },
    ],
    specsH: "Les détails pratiques",
    specs: [
      { title: "Ce que vous pouvez ouvrir", items: ["Photos et captures d'écran : JPG, PNG, GIF, WebP et autres types d'image courants", "Fichiers PDF jusqu'à 50 Mo pour la plupart des outils PDF", "Fichiers Word .docx et Excel .xlsx jusqu'à 25 Mo", "Fichiers CSV jusqu'à 25 Mo", "Fichiers PowerPoint .pptx jusqu'à 50 Mo"] },
      { title: "L'extracteur principal", items: ["Images jusqu'à 10 Mo chacune", "Outil par lots : jusqu'à 50 images à la fois", "La sortie est du texte littéral — rien n'est corrigé", "Un mode écriture manuscrite pour les lettres soignées et séparées", "Les photos nettes et bien éclairées se lisent le mieux ; le flou et les reflets causent des erreurs"] },
    ],
    faqs: [
      { q: "Que fait vraiment Advance ImageToText ?", a: "Trois choses : il extrait le texte des images avec un moteur OCR en plusieurs passes, il traduit le texte des images, et il convertit les fichiers entre les formats PDF, Word, Excel, image et code. Une trentaine d'outils gratuits couvrent ces tâches, chacun avec sa propre page." },
      { q: "Mes documents sont-ils privés ici ?", a: "Pour la plupart, oui. Les convertisseurs et scanners tournent dans votre navigateur, donc ces fichiers ne quittent jamais votre appareil. Les exceptions sont la première tentative OCR côté serveur de l'extracteur principal (il retombe sur un moteur local si elle échoue), les images de codes QR dessinées par un service extérieur, la conversion PDF en Word dans le cloud, et les lignes de texte envoyées aux fournisseurs de traduction. La page de confidentialité les liste toutes." },
      { q: "Gère-t-il l'écriture manuscrite ?", a: "Il y a un mode écriture manuscrite et il se débrouille avec les lettres soignées et séparées. La cursive liée, les polices décoratives et le texte photographié en angle contiendront des erreurs — relisez ces résultats avant de vous y fier." },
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
