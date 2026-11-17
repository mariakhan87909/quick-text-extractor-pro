/** Contact page copy per locale. metaTitle/metaDescription: single-line, no double quotes. */
export interface ContactCopy {
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  ogTitle: string;
  ogDescription: string;
  twTitle: string;
  twDescription: string;
  crumbName: string;
  pageName: string;
  pageDesc: string;
  h1: string;
  intro: string;
  cards: { title: string; line: string; linkText?: string; linkHref?: string; plainValue?: string; address?: string[] }[];
  formTitle: string;
  nameLabel: string;
  namePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  subjectLabel: string;
  subjectPlaceholder: string;
  messageLabel: string;
  messagePlaceholder: string;
  submit: string;
  toastTitle: string;
  toastDesc: string;
  faqCardTitle: string;
  bodyFaqs: { q: string; a: string }[];
  faqs: { q: string; a: string }[];
}

export const CONTACT_COPY: Record<string, ContactCopy> = {
  en: {
    metaTitle: "Contact Advance ImageToText — Email Support and Bug Reports",
    metaDescription: "Contact Advance ImageToText by email for help, bug reports and wrong extractions. There is no phone line or live chat — email is how you reach us.",
    keywords: "contact support, OCR help, report wrong extraction, image to text support, bug report",
    ogTitle: "Contact Advance ImageToText Support",
    ogDescription: "Email support for Advance ImageToText: help with tools, bug reports and wrong extractions. No phone or live chat.",
    twTitle: "Contact Advance ImageToText",
    twDescription: "Email support for OCR and converter help, bug reports and feedback.",
    crumbName: "Contact",
    pageName: "Contact Us",
    pageDesc: "Email support for Advance ImageToText — help, bug reports and feedback.",
    h1: "Contact Us",
    intro: "Questions about a tool, a wrong extraction or a bug? Email is how you reach us. There is no phone line or live chat, so a message sent to the address below is the one channel that is actually staffed.",
    cards: [
      { title: "Email Us", line: "For general inquiries, support and bug reports", linkText: "support@advimagetotext.com", linkHref: "mailto:support@advimagetotext.com" },
      { title: "Get a faster answer", line: "Include these three things in your message", plainValue: "The tool you used, the file type, and what went wrong — a wrong extraction is easiest to fix when the original image is attached." },
    ],
    formTitle: "Send us a Message",
    nameLabel: "Name *",
    namePlaceholder: "Your full name",
    emailLabel: "Email *",
    emailPlaceholder: "your.email@example.com",
    subjectLabel: "Subject *",
    subjectPlaceholder: "What's this about?",
    messageLabel: "Message *",
    messagePlaceholder: "Tell us which tool you used and what happened...",
    submit: "Send Message",
    toastTitle: "Thank you for your message",
    toastDesc: "If you need a guaranteed reply, email support@advimagetotext.com directly.",
    faqCardTitle: "Frequently Asked Questions",
    bodyFaqs: [
      { q: "How accurate is the text extraction?", a: "On clear, well-lit images with standard fonts it is highly accurate, because several OCR passes vote on the result. Accuracy drops with blur, glare, decorative fonts and handwriting — always proofread anything important." },
      { q: "Are my images stored on your servers?", a: "Most tools run locally in your browser and those files never leave your device. The main extractor first tries a server-side read, and a few tools use outside services — see the privacy page for the full list." },
      { q: "What file formats are supported?", a: "The main extractor takes JPG, PNG, GIF, WebP, BMP and TIFF images. Each converter page states its own accepted formats, such as PDF, Word .docx or Excel .xlsx." },
      { q: "Is there a file size limit?", a: "The main extractor accepts images up to 10MB each. Other tools have their own limits, shown on their pages — for example 50MB for most PDF tools and 25MB for Word and Excel tools." },
    ],
    faqs: [
      { q: "How accurate is the text extraction?", a: "On clear, well-lit images with standard fonts it is highly accurate, because several OCR passes read the image and vote word-by-word on the result. Accuracy varies with image quality, font type and text complexity, and handwriting needs careful proofreading." },
      { q: "Are my images stored on your servers?", a: "For most tools, no: conversion runs locally in your browser using WebAssembly and JavaScript. The exceptions are the main extractor's first server-side OCR attempt, QR code images, cloud PDF-to-Word conversion and translation text lines — all listed on the privacy page." },
      { q: "What file formats are supported?", a: "The main extractor supports JPG/JPEG, PNG, GIF, WebP, BMP and TIFF images up to 10MB each. Converter pages accept PDF, Word, Excel, CSV, PowerPoint, images and codes, each with its own stated limits." },
      { q: "Is there a phone number or live chat?", a: "No. Email is the only support channel. Write to support@advimagetotext.com with the tool you used, the file type and what went wrong, and attach the original file when the problem is a wrong extraction." },
    ],
  },
  es: {
    metaTitle: "Contacto con Advance ImageToText — Soporte por correo y errores",
    metaDescription: "Contacta con Advance ImageToText por correo para pedir ayuda o avisar de errores y extracciones incorrectas. No hay teléfono ni chat en vivo.",
    keywords: "contacto soporte, ayuda OCR, avisar extracción incorrecta, soporte de imagen a texto, informe de error",
    ogTitle: "Contactar con el soporte de Advance ImageToText",
    ogDescription: "Soporte por correo para Advance ImageToText: ayuda con las herramientas, informes de errores y extracciones incorrectas. Sin teléfono ni chat en vivo.",
    twTitle: "Contactar con Advance ImageToText",
    twDescription: "Soporte por correo para ayuda con OCR y conversores, informes de errores y comentarios.",
    crumbName: "Contacto",
    pageName: "Contáctanos",
    pageDesc: "Soporte por correo para Advance ImageToText: ayuda, informes de errores y comentarios.",
    h1: "Contáctanos",
    intro: "¿Preguntas sobre una herramienta, una extracción incorrecta o un error? El correo es la vía para contactarnos. No hay teléfono ni chat en vivo, así que un mensaje enviado a la dirección de abajo es el único canal que realmente se atiende.",
    cards: [
      { title: "Escríbenos", line: "Para consultas generales, soporte e informes de errores", linkText: "support@advimagetotext.com", linkHref: "mailto:support@advimagetotext.com" },
      { title: "Obtén una respuesta más rápida", line: "Incluye estas tres cosas en tu mensaje", plainValue: "La herramienta que usaste, el tipo de archivo y qué salió mal: una extracción incorrecta se corrige más fácil cuando se adjunta la imagen original." },
    ],
    formTitle: "Envíanos un mensaje",
    nameLabel: "Nombre *",
    namePlaceholder: "Tu nombre completo",
    emailLabel: "Correo electrónico *",
    emailPlaceholder: "tu.correo@ejemplo.com",
    subjectLabel: "Asunto *",
    subjectPlaceholder: "¿De qué se trata?",
    messageLabel: "Mensaje *",
    messagePlaceholder: "Cuéntanos qué herramienta usaste y qué pasó...",
    submit: "Enviar mensaje",
    toastTitle: "Gracias por tu mensaje",
    toastDesc: "Si necesitas una respuesta garantizada, escribe directamente a support@advimagetotext.com.",
    faqCardTitle: "Preguntas frecuentes",
    bodyFaqs: [
      { q: "¿Qué precisión tiene la extracción de texto?", a: "En imágenes claras y bien iluminadas con fuentes estándar es muy precisa, porque varias pasadas OCR votan sobre el resultado. La precisión baja con el desenfoque, el resplandor, las fuentes decorativas y la escritura a mano: revisa siempre cualquier cosa importante." },
      { q: "¿Mis imágenes se guardan en sus servidores?", a: "La mayoría de las herramientas corre en tu navegador y esos archivos nunca salen de tu dispositivo. El extractor principal primero intenta una lectura en el servidor, y algunas herramientas usan servicios externos: la página de privacidad tiene la lista completa." },
      { q: "¿Qué formatos de archivo son compatibles?", a: "El extractor principal admite imágenes JPG, PNG, GIF, WebP, BMP y TIFF. Cada página de conversor indica sus propios formatos aceptados, como PDF, Word .docx o Excel .xlsx." },
      { q: "¿Hay un límite de tamaño de archivo?", a: "El extractor principal admite imágenes de hasta 10 MB cada una. Las demás herramientas tienen sus propios límites, indicados en sus páginas: por ejemplo, 50 MB para la mayoría de las herramientas de PDF y 25 MB para las de Word y Excel." },
    ],
    faqs: [
      { q: "¿Qué precisión tiene la extracción de texto?", a: "En imágenes claras y bien iluminadas con fuentes estándar es muy precisa, porque varias pasadas OCR leen la imagen y votan palabra por palabra sobre el resultado. La precisión varía con la calidad de la imagen, el tipo de fuente y la complejidad del texto, y la escritura a mano necesita una revisión cuidadosa." },
      { q: "¿Mis imágenes se guardan en sus servidores?", a: "En la mayoría de las herramientas, no: la conversión corre en tu navegador usando WebAssembly y JavaScript. Las excepciones son el primer intento de OCR en el servidor del extractor principal, las imágenes de códigos QR, la conversión de PDF a Word en la nube y las líneas de texto de traducción: todas están en la página de privacidad." },
      { q: "¿Qué formatos de archivo son compatibles?", a: "El extractor principal admite imágenes JPG/JPEG, PNG, GIF, WebP, BMP y TIFF de hasta 10 MB cada una. Las páginas de conversores aceptan PDF, Word, Excel, CSV, PowerPoint, imágenes y códigos, cada una con sus propios límites indicados." },
      { q: "¿Hay un número de teléfono o un chat en vivo?", a: "No. El correo es el único canal de soporte. Escribe a support@advimagetotext.com con la herramienta que usaste, el tipo de archivo y qué salió mal, y adjunta el archivo original cuando el problema sea una extracción incorrecta." },
    ],
  },
  fr: {
    metaTitle: "Contact Advance ImageToText — Aide par e-mail et signalements",
    metaDescription: "Contactez Advance ImageToText par e-mail pour de l'aide, des signalements de bugs et des extractions erronées. Pas de téléphone ni de chat en direct.",
    keywords: "contacter l'assistance, aide OCR, signaler une extraction erronée, assistance image en texte, signalement de bug",
    ogTitle: "Contacter l'assistance Advance ImageToText",
    ogDescription: "Assistance par e-mail pour Advance ImageToText : aide avec les outils, signalements de bugs et extractions erronées. Pas de téléphone ni de chat en direct.",
    twTitle: "Contacter Advance ImageToText",
    twDescription: "Assistance par e-mail pour l'aide OCR et convertisseurs, les signalements de bugs et les retours.",
    crumbName: "Contact",
    pageName: "Contactez-nous",
    pageDesc: "Assistance par e-mail pour Advance ImageToText — aide, signalements de bugs et retours.",
    h1: "Contactez-nous",
    intro: "Une question sur un outil, une extraction erronée ou un bug ? L'e-mail est le moyen de nous joindre. Il n'y a ni téléphone ni chat en direct, donc un message envoyé à l'adresse ci-dessous est le seul canal qui soit vraiment suivi.",
    cards: [
      { title: "Écrivez-nous", line: "Pour les demandes générales, l'assistance et les signalements de bugs", linkText: "support@advimagetotext.com", linkHref: "mailto:support@advimagetotext.com" },
      { title: "Obtenez une réponse plus rapide", line: "Incluez ces trois choses dans votre message", plainValue: "L'outil que vous avez utilisé, le type de fichier et ce qui s'est mal passé : une extraction erronée se corrige plus facilement quand l'image d'origine est jointe." },
    ],
    formTitle: "Envoyez-nous un message",
    nameLabel: "Nom *",
    namePlaceholder: "Votre nom complet",
    emailLabel: "E-mail *",
    emailPlaceholder: "votre.email@exemple.com",
    subjectLabel: "Objet *",
    subjectPlaceholder: "De quoi s'agit-il ?",
    messageLabel: "Message *",
    messagePlaceholder: "Dites-nous quel outil vous avez utilisé et ce qui s'est passé...",
    submit: "Envoyer le message",
    toastTitle: "Merci pour votre message",
    toastDesc: "Si vous avez besoin d'une réponse garantie, écrivez directement à support@advimagetotext.com.",
    faqCardTitle: "Questions fréquentes",
    bodyFaqs: [
      { q: "Quelle est la précision de l'extraction de texte ?", a: "Sur des images nettes et bien éclairées avec des polices standard, elle est très précise, car plusieurs passes OCR votent sur le résultat. La précision baisse avec le flou, les reflets, les polices décoratives et l'écriture manuscrite : relisez toujours tout ce qui est important." },
      { q: "Mes images sont-elles stockées sur vos serveurs ?", a: "La plupart des outils tournent en local dans votre navigateur et ces fichiers ne quittent jamais votre appareil. L'extracteur principal essaie d'abord une lecture côté serveur, et quelques outils utilisent des services externes : la page de confidentialité a la liste complète." },
      { q: "Quels formats de fichiers sont pris en charge ?", a: "L'extracteur principal accepte les images JPG, PNG, GIF, WebP, BMP et TIFF. Chaque page de convertisseur indique ses propres formats acceptés, comme PDF, Word .docx ou Excel .xlsx." },
      { q: "Y a-t-il une limite de taille de fichier ?", a: "L'extracteur principal accepte des images jusqu'à 10 Mo chacune. Les autres outils ont leurs propres limites, indiquées sur leurs pages : par exemple 50 Mo pour la plupart des outils PDF et 25 Mo pour les outils Word et Excel." },
    ],
    faqs: [
      { q: "Quelle est la précision de l'extraction de texte ?", a: "Sur des images nettes et bien éclairées avec des polices standard, elle est très précise, car plusieurs passes OCR lisent l'image et votent mot à mot sur le résultat. La précision varie avec la qualité de l'image, le type de police et la complexité du texte, et l'écriture manuscrite demande une relecture attentive." },
      { q: "Mes images sont-elles stockées sur vos serveurs ?", a: "Pour la plupart des outils, non : la conversion tourne en local dans votre navigateur avec WebAssembly et JavaScript. Les exceptions sont la première tentative OCR côté serveur de l'extracteur principal, les images de codes QR, la conversion PDF en Word dans le cloud et les lignes de texte de traduction : toutes sont sur la page de confidentialité." },
      { q: "Quels formats de fichiers sont pris en charge ?", a: "L'extracteur principal prend en charge les images JPG/JPEG, PNG, GIF, WebP, BMP et TIFF jusqu'à 10 Mo chacune. Les pages de convertisseurs acceptent PDF, Word, Excel, CSV, PowerPoint, images et codes, chacune avec ses propres limites indiquées." },
      { q: "Y a-t-il un numéro de téléphone ou un chat en direct ?", a: "Non. L'e-mail est le seul canal d'assistance. Écrivez à support@advimagetotext.com avec l'outil que vous avez utilisé, le type de fichier et ce qui s'est mal passé, et joignez le fichier d'origine quand le problème est une extraction erronée." },
    ],
  },
  pt: {
    metaTitle: "Fale conosco - Ajuda e suporte | Advance ImageToText",
    metaDescription: "Entre em contato com o ImageToText Pro para suporte técnico, dúvidas ou comentários. Suporte por e-mail, chat ao vivo e telefone disponível.",
    keywords: "contato suporte, ajuda OCR, suporte técnico, atendimento ao cliente, suporte de imagem para texto",
    ogTitle: "Fale com o suporte do Advance ImageToText",
    ogDescription: "Obtenha ajuda com nossa ferramenta de OCR. Suporte por e-mail, chat ao vivo e telefone disponível de segunda a sexta, das 9h às 18h EST.",
    twTitle: "Fale com o ImageToText Pro",
    twDescription: "Obtenha ajuda com nossa ferramenta de OCR. Vários canais de suporte disponíveis.",
    crumbName: "Contato",
    pageName: "Fale conosco",
    pageDesc: "Entre em contato com a equipe de suporte do Advance ImageToText",
    h1: "Fale conosco",
    intro: "Tem dúvidas sobre nossa ferramenta de OCR? Precisa de suporte técnico? Estamos aqui para ajudar!",
    cards: [
      { title: "Envie um e-mail", line: "Para consultas gerais e suporte", linkText: "support@advimagetotext.com", linkHref: "mailto:support@advimagetotext.com" },
      { title: "Chat ao vivo", line: "Disponível de segunda a sexta", plainValue: "9:00 AM - 6:00 PM EST" },
      { title: "Suporte por telefone", line: "Para problemas técnicos urgentes", linkText: "+1 (555) OCR-HELP", linkHref: "tel:+1-555-OCR-HELP" },
      { title: "Endereço do escritório", line: "", address: ["123 Innovation Drive", "Tech Valley, CA 94000", "United States"] },
    ],
    formTitle: "Envie-nos uma mensagem",
    nameLabel: "Nome *",
    namePlaceholder: "Seu nome completo",
    emailLabel: "E-mail *",
    emailPlaceholder: "seu.email@exemplo.com",
    subjectLabel: "Assunto *",
    subjectPlaceholder: "Sobre o que é?",
    messageLabel: "Mensagem *",
    messagePlaceholder: "Conte-nos como podemos ajudar...",
    submit: "Enviar mensagem",
    toastTitle: "Mensagem enviada com sucesso!",
    toastDesc: "Obrigado pelo contato. Responderemos em até 24 horas.",
    faqCardTitle: "Perguntas frequentes",
    bodyFaqs: [
      { q: "Qual é a precisão da extração de texto?", a: "Nossa tecnologia OCR alcança mais de 95% de precisão em imagens nítidas e bem iluminadas com fontes padrão. A precisão pode variar conforme a qualidade da imagem e a complexidade do texto." },
      { q: "Minhas imagens ficam armazenadas nos seus servidores?", a: "Não, todo o processamento é feito localmente no seu navegador. Suas imagens nunca saem do seu dispositivo, garantindo privacidade e segurança completas." },
      { q: "Quais formatos de arquivo são aceitos?", a: "Aceitamos todos os principais formatos de imagem, incluindo arquivos JPG, PNG, GIF, WebP, BMP e TIFF." },
      { q: "Existe um limite de tamanho de arquivo?", a: "Sim, atualmente aceitamos imagens de até 10 MB para velocidade e desempenho de processamento ideais." },
    ],
    faqs: [
      { q: "Qual é a precisão da extração de texto?", a: "Nossa tecnologia OCR alcança mais de 95% de precisão em imagens nítidas e bem iluminadas com fontes padrão. A precisão pode variar conforme a qualidade da imagem, o tipo de fonte e a complexidade do texto. A IA aceita texto impresso e manuscrito." },
      { q: "Minhas imagens ficam armazenadas nos seus servidores?", a: "Não, todo o processamento de OCR é feito localmente no seu navegador usando WebAssembly e JavaScript no lado do cliente. Suas imagens nunca saem do seu dispositivo, garantindo privacidade e segurança completas." },
      { q: "Quais formatos de arquivo são aceitos?", a: "Aceitamos todos os principais formatos de imagem, incluindo arquivos JPG/JPEG, PNG, GIF, WebP, BMP e TIFF de até 10 MB." },
      { q: "Existe um limite de tamanho de arquivo?", a: "Sim, atualmente aceitamos imagens de até 10 MB para velocidade e desempenho de processamento ideais. Imagens com resolução de até 4K são aceitas." },
    ],
  },
  ru: {
    metaTitle: "Свяжитесь с нами - помощь и поддержка | Advance ImageToText",
    metaDescription: "Свяжитесь с ImageToText Pro для технической поддержки, вопросов или отзывов. Доступна поддержка по почте, в живом чате и по телефону.",
    keywords: "контакты поддержки, помощь OCR, техническая поддержка, обслуживание клиентов, поддержка «изображение в текст»",
    ogTitle: "Свяжитесь с поддержкой Advance ImageToText",
    ogDescription: "Получите помощь с нашим инструментом OCR. Поддержка по почте, в живом чате и по телефону доступна с понедельника по пятницу с 9:00 до 18:00 EST.",
    twTitle: "Свяжитесь с ImageToText Pro",
    twDescription: "Получите помощь с нашим инструментом OCR. Доступно несколько каналов поддержки.",
    crumbName: "Контакты",
    pageName: "Свяжитесь с нами",
    pageDesc: "Свяжитесь с командой поддержки Advance ImageToText",
    h1: "Свяжитесь с нами",
    intro: "Есть вопросы о нашем инструменте OCR? Нужна техническая поддержка? Мы здесь, чтобы помочь!",
    cards: [
      { title: "Напишите нам", line: "Для общих вопросов и поддержки", linkText: "support@advimagetotext.com", linkHref: "mailto:support@advimagetotext.com" },
      { title: "Живой чат", line: "Доступен с понедельника по пятницу", plainValue: "9:00 AM - 6:00 PM EST" },
      { title: "Поддержка по телефону", line: "Для срочных технических проблем", linkText: "+1 (555) OCR-HELP", linkHref: "tel:+1-555-OCR-HELP" },
      { title: "Адрес офиса", line: "", address: ["123 Innovation Drive", "Tech Valley, CA 94000", "United States"] },
    ],
    formTitle: "Отправьте нам сообщение",
    nameLabel: "Имя *",
    namePlaceholder: "Ваше полное имя",
    emailLabel: "Электронная почта *",
    emailPlaceholder: "vasha.pochta@primer.com",
    subjectLabel: "Тема *",
    subjectPlaceholder: "О чём это?",
    messageLabel: "Сообщение *",
    messagePlaceholder: "Расскажите, чем мы можем помочь...",
    submit: "Отправить сообщение",
    toastTitle: "Сообщение успешно отправлено!",
    toastDesc: "Спасибо за обращение. Мы ответим вам в течение 24 часов.",
    faqCardTitle: "Часто задаваемые вопросы",
    bodyFaqs: [
      { q: "Насколько точно извлечение текста?", a: "Наша технология OCR достигает точности более 95% на чётких, хорошо освещённых изображениях со стандартными шрифтами. Точность может варьироваться в зависимости от качества изображения и сложности текста." },
      { q: "Хранятся ли мои изображения на ваших серверах?", a: "Нет, вся обработка выполняется локально в вашем браузере. Ваши изображения никогда не покидают ваше устройство, что обеспечивает полную приватность и безопасность." },
      { q: "Какие форматы файлов поддерживаются?", a: "Мы поддерживаем все основные форматы изображений, включая файлы JPG, PNG, GIF, WebP, BMP и TIFF." },
      { q: "Есть ли ограничение размера файла?", a: "Да, в настоящее время мы поддерживаем изображения размером до 10 МБ для оптимальной скорости и производительности обработки." },
    ],
    faqs: [
      { q: "Насколько точно извлечение текста?", a: "Наша технология OCR достигает точности более 95% на чётких, хорошо освещённых изображениях со стандартными шрифтами. Точность может варьироваться в зависимости от качества изображения, типа шрифта и сложности текста. ИИ поддерживает как печатный, так и рукописный текст." },
      { q: "Хранятся ли мои изображения на ваших серверах?", a: "Нет, вся обработка OCR выполняется локально в вашем браузере с использованием клиентских WebAssembly и JavaScript. Ваши изображения никогда не покидают ваше устройство, что обеспечивает полную приватность и безопасность." },
      { q: "Какие форматы файлов поддерживаются?", a: "Мы поддерживаем все основные форматы изображений, включая файлы JPG/JPEG, PNG, GIF, WebP, BMP и TIFF размером до 10 МБ." },
      { q: "Есть ли ограничение размера файла?", a: "Да, в настоящее время мы поддерживаем изображения размером до 10 МБ для оптимальной скорости и производительности обработки. Поддерживаются изображения с разрешением до 4K." },
    ],
  },
};
