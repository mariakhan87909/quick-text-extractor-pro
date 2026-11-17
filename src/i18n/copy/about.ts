/** About page copy per locale. metaTitle/metaDescription: single-line, no double quotes. */
export interface AboutCopy {
  metaTitle: string;
  metaDescription: string;
  ogTitle: string;
  ogDescription: string;
  twTitle: string;
  twDescription: string;
  crumbName: string;
  orgDescription: string;
  h1: string;
  intro: string;
  whyH: string;
  whyParas: string[];
  cards: { title: string; text: string }[];
  howH: string;
  howParas: string[];
  limitsH: string;
  limits: { title: string; text: string }[];
  talk: { title: string; pre: string; post: string };
  faqs: { q: string; a: string }[];
}

export const ABOUT_COPY: Record<string, AboutCopy> = {
  en: {
    metaTitle: "About Advance ImageToText — How Our OCR and Converters Work",
    metaDescription: "Advance ImageToText is a free OCR and file-conversion site. Most tools run in your browser; this page explains how the reading works and where it struggles.",
    ogTitle: "About Advance ImageToText — OCR that keeps files local where possible",
    ogDescription: "Free image-to-text and converter tools, mostly processed in your browser. How the multi-pass OCR works, what it sends elsewhere, and what its limits are.",
    twTitle: "About Advance ImageToText",
    twDescription: "Browser-first OCR and converters: how the reading works and where it struggles.",
    crumbName: "About",
    orgDescription: "Free browser-first OCR and file conversion tools. Most conversion runs locally on the visitor's device; the exceptions are listed on the privacy page.",
    h1: "About Advance ImageToText",
    intro: "A free OCR and file-conversion site built around one idea: your documents should not have to travel to a stranger's server just to be read or converted. Wherever the browser can do the work, it does.",
    whyH: "Why we built it this way",
    whyParas: [
      "Most free converter sites work the same way: you upload a document to a server you know nothing about, wait, and download the result. For a screenshot of a meme that is fine. For an invoice, a payslip, an ID card or a page from a contract, it is a privacy trade most people make without ever being asked.",
      "Modern browsers are powerful enough to do most of this work themselves. So the converters and scanners on this site run on your own device, using the Tesseract OCR engine and pdf.js compiled to WebAssembly. The main extractor first tries a server-side read and, if that is unavailable, falls back to the same multi-pass engine running locally — and the few tools that genuinely need an outside service, like QR code images and cloud PDF-to-Word conversion, are named on the privacy page instead of hidden.",
    ],
    cards: [
      { title: "Private by default", text: "Most tools have no upload step at all, so there is nothing to leak, sell or breach. Privacy here is a technical property wherever the browser can carry it, not just a promise." },
      { title: "Accuracy by redundancy", text: "Instead of one read, the engine prepares your image several ways and runs multiple OCR passes, then votes word-by-word on the result." },
      { title: "Nothing to install", text: "No downloads, no sign-up wall for the tools themselves. Open the page, drop a file, copy the result." },
      { title: "Honest limits", text: "OCR is not magic. We say plainly where it struggles instead of promising 100% accuracy nobody can deliver." },
    ],
    howH: "How the text extraction actually works",
    howParas: [
      "A single OCR read makes single-read mistakes: a chart squiggle becomes the letters Wm, a 0 becomes an O. Our engine reads every image up to twelve times. The picture is first prepared in several versions — contrast-normalised, converted to pure black-and-white in two different ways, and extra-sharpened — and each version is read with different page-layout settings.",
      "The passes then vote. Every word is matched by its position on the page, and the reading most passes agree on wins. Words that only one pass saw — usually decorations, logos or chart lines being misread as letters — are discarded rather than printed. Number rows such as prices get one extra, numbers-only re-read, because that is where 0/O and 1/l confusions actually cost people money. The output is the literal text the engine read: nothing is spell-corrected or rewritten, because quietly fixing a document is how a 49 becomes a 94.",
      "The same browser-first approach powers the other tools. PDF to Word rebuilds a real Word document on your device — fonts, bold and italic runs, clickable links, tables and the pictures embedded in the PDF. When the cloud converter is used for that tool instead, the file travels over an encrypted connection and is deleted right after conversion.",
    ],
    limitsH: "Where it struggles",
    limits: [
      { title: "Handwriting and decorative fonts", text: "There is a handwriting mode, and it copes with neat, separated letters. Joined-up cursive, novelty display fonts and text photographed at an angle will produce errors — proofread those results carefully." },
      { title: "Very poor images", text: "Heavy blur, glare, deep shadow and tiny text defeat every OCR engine, ours included. A straighter, better-lit photo almost always beats any software trick." },
      { title: "Complex PDF layouts", text: "Multi-column magazines, forms and heavy design work convert imperfectly: text order and spacing may shift even when every word is right. For anything legally binding, compare against the original." },
    ],
    talk: {
      title: "Talk to us",
      pre: "Advance ImageToText is an independent web project. Bug reports, wrong extractions and feature requests genuinely shape what gets fixed next — write to ",
      post: ".",
    },
    faqs: [
      { q: "What is Advance ImageToText?", a: "A free website for extracting text from images (OCR) and converting files — PDF, Word, Excel and images — where most conversions run inside your own browser instead of on a server." },
      { q: "Are my files uploaded anywhere?", a: "For most tools, no: the converters and scanners run locally in the browser using WebAssembly and JavaScript. The exceptions are the main extractor's first server-side OCR attempt (it falls back to a local engine when that is unavailable), QR code images drawn by a free image service, cloud PDF-to-Word conversion, and text lines sent to translation providers. The privacy page lists each exception." },
      { q: "How accurate is the OCR?", a: "On clear, well-lit images with ordinary fonts it is highly accurate, because several OCR passes read the image and vote word-by-word on the result. Blurry photos, decorative fonts and handwriting will contain errors — always proofread anything important." },
      { q: "Is Advance ImageToText free?", a: "Yes. The tools are free and most need no account. Optional accounts exist for extras such as conversion history." },
    ],
  },
  es: {
    metaTitle: "Sobre Advance ImageToText — Cómo funcionan el OCR y los conversores",
    metaDescription: "Advance ImageToText: OCR y conversión de archivos gratis. La mayoría de las herramientas corre en tu navegador; aquí, cómo lee y dónde falla.",
    ogTitle: "Sobre Advance ImageToText — OCR que mantiene los archivos en tu dispositivo cuando puede",
    ogDescription: "Herramientas gratuitas de imagen a texto y conversión, procesadas sobre todo en tu navegador. Cómo funciona el OCR de varias pasadas, qué envía a otro lugar y cuáles son sus límites.",
    twTitle: "Sobre Advance ImageToText",
    twDescription: "OCR y conversores desde el navegador: cómo funciona la lectura y dónde falla.",
    crumbName: "Sobre nosotros",
    orgDescription: "Herramientas gratuitas de OCR y conversión de archivos desde el navegador. La mayoría de las conversiones corre en el dispositivo del visitante; las excepciones están en la página de privacidad.",
    h1: "Sobre Advance ImageToText",
    intro: "Un sitio gratuito de OCR y conversión de archivos construido en torno a una idea: tus documentos no deberían tener que viajar al servidor de un desconocido solo para ser leídos o convertidos. Donde el navegador puede hacer el trabajo, lo hace.",
    whyH: "Por qué lo construimos así",
    whyParas: [
      "La mayoría de los sitios de conversión gratuitos funciona igual: subes un documento a un servidor del que no sabes nada, esperas y descargas el resultado. Para una captura de un meme, está bien. Para una factura, una nómina, un documento de identidad o una página de un contrato, es una cesión de privacidad que la mayoría de la gente hace sin que nadie se lo pregunte.",
      "Los navegadores modernos son lo bastante potentes como para hacer la mayor parte de este trabajo ellos mismos. Por eso los conversores y escáneres de este sitio corren en tu propio dispositivo, usando el motor OCR Tesseract y pdf.js compilados a WebAssembly. El extractor principal primero intenta una lectura en el servidor y, si no está disponible, recurre al mismo motor de varias pasadas ejecutado en local; y las pocas herramientas que de verdad necesitan un servicio externo, como las imágenes de códigos QR y la conversión de PDF a Word en la nube, están nombradas en la página de privacidad en lugar de escondidas.",
    ],
    cards: [
      { title: "Privado por defecto", text: "La mayoría de las herramientas no tiene ningún paso de subida, así que no hay nada que filtrar, vender o vulnerar. Aquí la privacidad es una propiedad técnica donde el navegador puede sostenerla, no solo una promesa." },
      { title: "Precisión por redundancia", text: "En lugar de una sola lectura, el motor prepara tu imagen de varias maneras y ejecuta varias pasadas OCR, luego vota palabra por palabra sobre el resultado." },
      { title: "Nada que instalar", text: "Sin descargas, sin muro de registro para las herramientas. Abre la página, suelta un archivo, copia el resultado." },
      { title: "Límites honestos", text: "El OCR no es magia. Decimos con claridad dónde tiene dificultades en lugar de prometer una precisión del 100% que nadie puede ofrecer." },
    ],
    howH: "Cómo funciona realmente la extracción de texto",
    howParas: [
      "Una sola lectura OCR comete errores de una sola lectura: un garabato de un gráfico se convierte en las letras Wm, un 0 se convierte en una O. Nuestro motor lee cada imagen hasta doce veces. Primero se prepara la imagen en varias versiones —contraste normalizado, convertida a blanco y negro puro de dos maneras distintas y con nitidez extra— y cada versión se lee con ajustes de diseño de página diferentes.",
      "Después las pasadas votan. Cada palabra se empareja por su posición en la página, y gana la lectura con la que coinciden más pasadas. Las palabras que solo una pasada vio —normalmente decoraciones, logotipos o líneas de gráficos mal leídas como letras— se descartan en lugar de imprimirse. Las filas de números, como los precios, reciben una relectura extra solo de números, porque ahí es donde las confusiones 0/O y 1/l realmente cuestan dinero. La salida es el texto literal que leyó el motor: nada se corrige ortográficamente ni se reescribe, porque corregir un documento en silencio es como un 49 se convierte en un 94.",
      "El mismo enfoque local primero impulsa las demás herramientas. PDF a Word reconstruye un documento Word real en tu dispositivo: fuentes, fragmentos en negrita y cursiva, enlaces clicables, tablas y las imágenes incrustadas en el PDF. Cuando en su lugar se usa el conversor en la nube para esa herramienta, el archivo viaja por una conexión cifrada y se elimina justo después de la conversión.",
    ],
    limitsH: "Dónde tiene dificultades",
    limits: [
      { title: "Escritura a mano y fuentes decorativas", text: "Hay un modo de escritura a mano, y se defiende con letras claras y separadas. La cursiva ligada, las fuentes decorativas de fantasía y el texto fotografiado en ángulo producirán errores: revisa esos resultados con cuidado." },
      { title: "Imágenes muy pobres", text: "El desenfoque fuerte, el resplandor, la sombra profunda y el texto diminuto derrotan a cualquier motor OCR, incluido el nuestro. Una foto más recta y mejor iluminada casi siempre gana a cualquier truco de software." },
      { title: "Diseños de PDF complejos", text: "Las revistas de varias columnas, los formularios y los trabajos de diseño pesado se convierten de forma imperfecta: el orden del texto y el espaciado pueden cambiar aunque cada palabra sea correcta. Para cualquier cosa con valor legal, compáralo con el original." },
    ],
    talk: {
      title: "Habla con nosotros",
      pre: "Advance ImageToText es un proyecto web independiente. Los informes de errores, las extracciones incorrectas y las solicitudes de funciones realmente determinan qué se corrige después: escríbenos a ",
      post: ".",
    },
    faqs: [
      { q: "¿Qué es Advance ImageToText?", a: "Un sitio web gratuito para extraer texto de imágenes (OCR) y convertir archivos —PDF, Word, Excel e imágenes— donde la mayoría de las conversiones se ejecuta dentro de tu propio navegador en lugar de en un servidor." },
      { q: "¿Mis archivos se suben a algún sitio?", a: "En la mayoría de las herramientas, no: los conversores y escáneres corren en el navegador usando WebAssembly y JavaScript. Las excepciones son el primer intento de OCR en el servidor del extractor principal (recurre a un motor local cuando no está disponible), las imágenes de códigos QR dibujadas por un servicio gratuito de imágenes, la conversión de PDF a Word en la nube y las líneas de texto enviadas a los proveedores de traducción. La página de privacidad enumera cada excepción." },
      { q: "¿Qué precisión tiene el OCR?", a: "En imágenes claras y bien iluminadas con fuentes normales es muy preciso, porque varias pasadas OCR leen la imagen y votan palabra por palabra sobre el resultado. Las fotos borrosas, las fuentes decorativas y la escritura a mano contendrán errores: revisa siempre cualquier cosa importante." },
      { q: "¿Advance ImageToText es gratis?", a: "Sí. Las herramientas son gratuitas y la mayoría no necesita cuenta. Existen cuentas opcionales para extras como el historial de conversiones." },
    ],
  },
  fr: {
    metaTitle: "À propos — Comment fonctionnent l'OCR et les convertisseurs",
    metaDescription: "Advance ImageToText : OCR et conversion gratuits. La plupart des outils tournent dans votre navigateur ; voici comment la lecture fonctionne et où elle peine.",
    ogTitle: "À propos d'Advance ImageToText — un OCR qui garde les fichiers en local quand c'est possible",
    ogDescription: "Des outils gratuits d'image en texte et de conversion, traités pour l'essentiel dans votre navigateur. Comment fonctionne l'OCR multipasse, ce qu'il envoie ailleurs et quelles sont ses limites.",
    twTitle: "À propos d'Advance ImageToText",
    twDescription: "OCR et convertisseurs d'abord dans le navigateur : comment fonctionne la lecture et où elle peine.",
    crumbName: "À propos",
    orgDescription: "Des outils gratuits d'OCR et de conversion de fichiers, d'abord dans le navigateur. La plupart des conversions tournent en local sur l'appareil du visiteur ; les exceptions sont listées sur la page de confidentialité.",
    h1: "À propos d'Advance ImageToText",
    intro: "Un site gratuit d'OCR et de conversion de fichiers construit autour d'une idée : vos documents ne devraient pas avoir à voyager jusqu'au serveur d'un inconnu juste pour être lus ou convertis. Partout où le navigateur peut faire le travail, il le fait.",
    whyH: "Pourquoi nous l'avons construit ainsi",
    whyParas: [
      "La plupart des sites de conversion gratuits fonctionnent de la même façon : vous téléversez un document sur un serveur dont vous ne savez rien, vous attendez et vous téléchargez le résultat. Pour une capture d'écran d'un mème, ça va. Pour une facture, un bulletin de paie, une carte d'identité ou une page de contrat, c'est un compromis sur la vie privée que la plupart des gens font sans qu'on le leur ait jamais demandé.",
      "Les navigateurs modernes sont assez puissants pour faire l'essentiel de ce travail eux-mêmes. Les convertisseurs et les scanners de ce site tournent donc sur votre propre appareil, avec le moteur OCR Tesseract et pdf.js compilés en WebAssembly. L'extracteur principal essaie d'abord une lecture côté serveur et, si elle n'est pas disponible, retombe sur le même moteur multipasse exécuté en local — et les quelques outils qui ont vraiment besoin d'un service externe, comme les images de codes QR et la conversion PDF en Word dans le cloud, sont nommés sur la page de confidentialité au lieu d'être cachés.",
    ],
    cards: [
      { title: "Privé par défaut", text: "La plupart des outils n'ont aucune étape de téléversement, donc il n'y a rien à fuiter, vendre ou pirater. Ici, la confidentialité est une propriété technique partout où le navigateur peut la porter, pas seulement une promesse." },
      { title: "Précision par redondance", text: "Au lieu d'une seule lecture, le moteur prépare votre image de plusieurs façons et exécute plusieurs passes OCR, puis vote mot à mot sur le résultat." },
      { title: "Rien à installer", text: "Aucun téléchargement, aucun mur d'inscription pour les outils eux-mêmes. Ouvrez la page, déposez un fichier, copiez le résultat." },
      { title: "Des limites honnêtes", text: "L'OCR n'est pas magique. Nous disons clairement où il a du mal au lieu de promettre une précision de 100 % que personne ne peut tenir." },
    ],
    howH: "Comment fonctionne réellement l'extraction de texte",
    howParas: [
      "Une seule lecture OCR commet des erreurs de lecture unique : un gribouillis de graphique devient les lettres Wm, un 0 devient un O. Notre moteur lit chaque image jusqu'à douze fois. L'image est d'abord préparée en plusieurs versions — contraste normalisé, convertie en noir et blanc pur de deux manières différentes, et netteté renforcée — et chaque version est lue avec des paramètres de mise en page différents.",
      "Ensuite, les passes votent. Chaque mot est apparié par sa position sur la page, et la lecture sur laquelle le plus de passes s'accordent gagne. Les mots qu'une seule passe a vus — habituellement des décorations, des logos ou des lignes de graphique mal lues comme des lettres — sont écartés plutôt qu'imprimés. Les lignes de nombres comme les prix bénéficient d'une relecture supplémentaire réservée aux chiffres, car c'est là que les confusions 0/O et 1/l coûtent vraiment de l'argent aux gens. Le résultat est le texte littéral que le moteur a lu : rien n'est corrigé orthographiquement ni réécrit, car corriger un document en silence est la façon dont un 49 devient un 94.",
      "La même approche locale d'abord alimente les autres outils. PDF en Word reconstruit un vrai document Word sur votre appareil — polices, fragments en gras et en italique, liens cliquables, tableaux et images intégrées au PDF. Quand c'est plutôt le convertisseur cloud qui est utilisé pour cet outil, le fichier voyage par une connexion chiffrée et est supprimé juste après la conversion.",
    ],
    limitsH: "Où il a du mal",
    limits: [
      { title: "Écriture manuscrite et polices décoratives", text: "Il existe un mode écriture manuscrite, et il se débrouille avec des lettres nettes et séparées. La cursive liée, les polices d'affichage fantaisie et le texte photographié en angle produiront des erreurs — relisez ces résultats attentivement." },
      { title: "Images très médiocres", text: "Le flou prononcé, les reflets, l'ombre profonde et le texte minuscule défont tous les moteurs OCR, le nôtre inclus. Une photo plus droite et mieux éclairée bat presque toujours n'importe quelle astuce logicielle." },
      { title: "Mises en page PDF complexes", text: "Les magazines multicolonnes, les formulaires et les travaux de design lourds se convertissent imparfaitement : l'ordre du texte et l'espacement peuvent bouger même quand chaque mot est juste. Pour tout ce qui a valeur légale, comparez avec l'original." },
    ],
    talk: {
      title: "Parlez-nous",
      pre: "Advance ImageToText est un projet web indépendant. Les rapports de bugs, les extractions erronées et les demandes de fonctionnalités déterminent vraiment ce qui est corrigé ensuite — écrivez à ",
      post: ".",
    },
    faqs: [
      { q: "Qu'est-ce qu'Advance ImageToText ?", a: "Un site web gratuit pour extraire le texte d'images (OCR) et convertir des fichiers — PDF, Word, Excel et images — où la plupart des conversions s'exécutent dans votre propre navigateur plutôt que sur un serveur." },
      { q: "Mes fichiers sont-ils téléversés quelque part ?", a: "Pour la plupart des outils, non : les convertisseurs et les scanners tournent en local dans le navigateur avec WebAssembly et JavaScript. Les exceptions sont la première tentative OCR côté serveur de l'extracteur principal (il retombe sur un moteur local quand elle n'est pas disponible), les images de codes QR dessinées par un service d'images gratuit, la conversion PDF en Word dans le cloud et les lignes de texte envoyées aux fournisseurs de traduction. La page de confidentialité énumère chaque exception." },
      { q: "Quelle est la précision de l'OCR ?", a: "Sur des images nettes et bien éclairées avec des polices ordinaires, il est très précis, car plusieurs passes OCR lisent l'image et votent mot à mot sur le résultat. Les photos floues, les polices décoratives et l'écriture manuscrite contiendront des erreurs — relisez toujours tout ce qui est important." },
      { q: "Advance ImageToText est-il gratuit ?", a: "Oui. Les outils sont gratuits et la plupart ne nécessitent aucun compte. Des comptes facultatifs existent pour des extras comme l'historique des conversions." },
    ],
  },
  pt: {
    metaTitle: "Sobre nós — Como funciona nosso OCR no navegador | Advance ImageToText",
    metaDescription: "O Advance ImageToText é um site gratuito de OCR e conversão de arquivos que roda inteiramente no seu navegador — seus arquivos nunca saem do seu dispositivo.",
    ogTitle: "Sobre o Advance ImageToText — OCR que nunca envia seus arquivos",
    ogDescription: "Ferramentas gratuitas de imagem para texto e conversão que processam tudo localmente no seu navegador. Como funciona o OCR de várias passagens e quais são seus limites.",
    twTitle: "Sobre o Advance ImageToText",
    twDescription: "OCR e conversores pelo navegador: seus arquivos ficam no seu dispositivo. Veja como funciona.",
    crumbName: "Sobre nós",
    orgDescription: "Ferramentas gratuitas de OCR e conversão de arquivos pelo navegador. Toda a conversão roda localmente no dispositivo do visitante — os arquivos nunca são enviados.",
    h1: "Sobre o Advance ImageToText",
    intro: "Um site gratuito de OCR e conversão de arquivos com uma decisão de design incomum: tudo roda no seu navegador, então seus arquivos nunca saem do seu dispositivo.",
    whyH: "Por que construímos assim",
    whyParas: [
      "A maioria dos sites gratuitos de conversão funciona do mesmo jeito: você envia um documento para um servidor sobre o qual não sabe nada, espera e baixa o resultado. Para uma captura de um meme, tudo bem. Para uma fatura, um contracheque, um documento de identidade ou uma página de um contrato, é uma troca de privacidade que a maioria das pessoas faz sem que ninguém tenha perguntado.",
      "Os navegadores modernos são poderosos o bastante para fazer esse trabalho sozinhos. Então o Advance ImageToText lê e converte no seu próprio dispositivo, usando o mecanismo OCR Tesseract e o pdf.js compilados para WebAssembly. Sua imagem é aberta pela página, lida pelo seu computador e some quando você fecha a aba. Não conseguiríamos olhar seus arquivos nem se quiséssemos — por design, eles nunca chegam até nós.",
    ],
    cards: [
      { title: "Privado por design", text: "Não existe nenhuma etapa de envio, então não há nada para vazar, vender ou violar. Aqui, privacidade é uma propriedade técnica, não uma promessa." },
      { title: "Precisão por redundância", text: "Em vez de uma única leitura, o mecanismo prepara sua imagem de várias maneiras e executa várias passagens de OCR, depois vota palavra por palavra no resultado." },
      { title: "Nada para instalar", text: "Sem downloads, sem parede de cadastro para as próprias ferramentas. Abra a página, solte um arquivo, copie o resultado." },
      { title: "Limites honestos", text: "OCR não é mágica. Dizemos claramente onde ele tem dificuldades em vez de prometer uma precisão de 100% que ninguém pode entregar." },
    ],
    howH: "Como a extração de texto realmente funciona",
    howParas: [
      "Uma única leitura de OCR comete erros de leitura única: um rabisco de gráfico vira as letras Wm, um 0 vira um O. Nosso mecanismo lê cada imagem até doze vezes. A imagem é primeiro preparada em várias versões — contraste normalizado, convertida para preto e branco puro de duas maneiras diferentes e com nitidez extra — e cada versão é lida com configurações de layout de página diferentes.",
      "Depois, as passagens votam. Cada palavra é combinada pela sua posição na página, e a leitura com a qual mais passagens concordam vence. Palavras que só uma passagem viu — geralmente decorações, logotipos ou linhas de gráfico mal lidas como letras — são descartadas em vez de impressas. Linhas de números, como preços, ganham uma releitura extra só de números, porque é aí que as confusões 0/O e 1/l realmente custam dinheiro às pessoas. A saída é o texto literal que o mecanismo leu: nada é corrigido ortograficamente nem reescrito, porque corrigir um documento em silêncio é como um 49 vira um 94.",
      "A mesma abordagem local primeiro alimenta as outras ferramentas. PDF para Word reconstrói um documento Word de verdade no seu dispositivo — fontes, trechos em negrito e itálico, links clicáveis, tabelas e as imagens incorporadas no PDF — em vez de pedir a um servidor que faça isso.",
    ],
    limitsH: "Onde ele tem dificuldades",
    limits: [
      { title: "Escrita à mão e fontes decorativas", text: "Existe um modo de escrita à mão, e ele lida bem com letras claras e separadas. Cursiva ligada, fontes decorativas de fantasia e texto fotografado em ângulo produzirão erros — revise esses resultados com cuidado." },
      { title: "Imagens muito ruins", text: "Desfoque pesado, reflexo, sombra profunda e texto minúsculo derrotam qualquer mecanismo de OCR, inclusive o nosso. Uma foto mais reta e melhor iluminada quase sempre vence qualquer truque de software." },
      { title: "Layouts de PDF complexos", text: "Revistas de várias colunas, formulários e trabalhos de design pesado convertem de forma imperfeita: a ordem do texto e o espaçamento podem mudar mesmo quando cada palavra está certa. Para qualquer coisa com valor legal, compare com o original." },
    ],
    talk: {
      title: "Fale conosco",
      pre: "O Advance ImageToText é um projeto web independente. Relatos de bugs, extrações erradas e pedidos de recursos realmente moldam o que é corrigido em seguida — escreva para ",
      post: ".",
    },
    faqs: [
      { q: "O que é o Advance ImageToText?", a: "Um site gratuito para extrair texto de imagens (OCR) e converter arquivos — PDF, Word, Excel e imagens — onde cada conversão roda dentro do seu próprio navegador em vez de em um servidor." },
      { q: "Meus arquivos são enviados para algum lugar?", a: "Não. O mecanismo de OCR e os conversores rodam localmente no navegador usando WebAssembly e JavaScript. Os arquivos que você abre com as ferramentas nunca saem do seu dispositivo." },
      { q: "Qual é a precisão do OCR?", a: "Em imagens nítidas e bem iluminadas com fontes comuns, ele é muito preciso, porque várias passagens de OCR leem a imagem e votam palavra por palavra no resultado. Fotos borradas, fontes decorativas e escrita à mão conterão erros — revise sempre qualquer coisa importante." },
      { q: "O Advance ImageToText é gratuito?", a: "Sim. As ferramentas são gratuitas e a maioria não precisa de conta. Existem contas opcionais para extras como o histórico de conversões." },
    ],
  },
  ru: {
    metaTitle: "О нас — как работает наш OCR в браузере | Advance ImageToText",
    metaDescription: "Advance ImageToText — это бесплатный сайт OCR и конвертации файлов, который работает полностью в вашем браузере — ваши файлы никогда не покидают ваше…",
    ogTitle: "Об Advance ImageToText — OCR, который никогда не загружает ваши файлы",
    ogDescription: "Бесплатные инструменты «изображение в текст» и конвертеры, которые обрабатывают всё локально в вашем браузере. Как работает многопроходный OCR и каковы его пределы.",
    twTitle: "Об Advance ImageToText",
    twDescription: "OCR и конвертеры в браузере: ваши файлы остаются на вашем устройстве. Вот как это работает.",
    crumbName: "О нас",
    orgDescription: "Бесплатные инструменты OCR и конвертации файлов в браузере. Вся конвертация выполняется локально на устройстве посетителя — файлы никогда не загружаются.",
    h1: "Об Advance ImageToText",
    intro: "Бесплатный сайт OCR и конвертации файлов с одним необычным проектным решением: всё работает в вашем браузере, поэтому ваши файлы никогда не покидают ваше устройство.",
    whyH: "Почему мы сделали именно так",
    whyParas: [
      "Большинство бесплатных сайтов конвертации работают одинаково: вы загружаете документ на сервер, о котором ничего не знаете, ждёте и скачиваете результат. Для скриншота мема это нормально. Для счёта, расчётного листка, удостоверения личности или страницы договора это компромисс с приватностью, на который большинство людей идёт, даже не будучи спрошенными.",
      "Современные браузеры достаточно мощны, чтобы делать эту работу сами. Поэтому Advance ImageToText читает и конвертирует на вашем собственном устройстве, используя OCR-движок Tesseract и pdf.js, скомпилированные в WebAssembly. Ваше изображение открывает страница, читает ваш компьютер, и оно исчезает, когда вы закрываете вкладку. Мы не смогли бы посмотреть ваши файлы, даже если бы захотели, — по замыслу они никогда до нас не доходят.",
    ],
    cards: [
      { title: "Приватность по замыслу", text: "Шага загрузки не существует, поэтому нечему утекать, продаваться или взламываться. Здесь приватность — техническое свойство, а не обещание." },
      { title: "Точность через избыточность", text: "Вместо одного чтения движок готовит ваше изображение несколькими способами и запускает несколько проходов OCR, а затем голосует по словам за результат." },
      { title: "Нечего устанавливать", text: "Никаких загрузок, никакой стены регистрации для самих инструментов. Откройте страницу, перетащите файл, скопируйте результат." },
      { title: "Честные пределы", text: "OCR — это не магия. Мы прямо говорим, где ему трудно, вместо того чтобы обещать 100% точность, которую никто не может обеспечить." },
    ],
    howH: "Как на самом деле работает извлечение текста",
    howParas: [
      "Одно чтение OCR совершает ошибки одного чтения: закорючка графика становится буквами Wm, 0 становится O. Наш движок читает каждое изображение до двенадцати раз. Картинка сначала готовится в нескольких версиях — с нормализованным контрастом, преобразованная в чисто чёрно-белую двумя разными способами и с дополнительной резкостью — и каждая версия читается с разными настройками макета страницы.",
      "Затем проходы голосуют. Каждое слово сопоставляется по его позиции на странице, и побеждает чтение, с которым согласны большинство проходов. Слова, которые видел только один проход, — обычно украшения, логотипы или линии графиков, ошибочно прочитанные как буквы, — отбрасываются, а не печатаются. Строки чисел, такие как цены, получают одно дополнительное перечитывание только чисел, потому что именно там путаница 0/O и 1/l реально стоит людям денег. Результат — буквальный текст, который прочитал движок: ничего не исправляется орфографически и не переписывается, потому что тихое «исправление» документа — это то, как 49 становится 94.",
      "Тот же локально-первый подход питает остальные инструменты. PDF в Word пересобирает настоящий документ Word на вашем устройстве — шрифты, фрагменты жирным и курсивом, кликабельные ссылки, таблицы и картинки, встроенные в PDF, — вместо того чтобы просить сервер сделать это.",
    ],
    limitsH: "Где ему трудно",
    limits: [
      { title: "Рукописный текст и декоративные шрифты", text: "Есть режим рукописного ввода, и он справляется с аккуратными, раздельными буквами. Слитная скоропись, декоративные шрифты и текст, сфотографированный под углом, будут давать ошибки — проверяйте такие результаты внимательно." },
      { title: "Очень плохие изображения", text: "Сильное размытие, блики, глубокая тень и крошечный текст побеждают любой OCR-движок, включая наш. Более ровная, лучше освещённая фотография почти всегда побеждает любой программный трюк." },
      { title: "Сложные макеты PDF", text: "Многоколоночные журналы, формы и работы с тяжёлым дизайном конвертируются несовершенно: порядок текста и интервалы могут сдвигаться, даже когда каждое слово верно. Для всего, что имеет юридическую силу, сравнивайте с оригиналом." },
    ],
    talk: {
      title: "Свяжитесь с нами",
      pre: "Advance ImageToText — независимый веб-проект. Сообщения об ошибках, неверные извлечения и запросы функций действительно определяют, что будет исправлено следующим, — пишите на ",
      post: ".",
    },
    faqs: [
      { q: "Что такое Advance ImageToText?", a: "Бесплатный сайт для извлечения текста из изображений (OCR) и конвертации файлов — PDF, Word, Excel и изображений, — где каждая конвертация выполняется внутри вашего собственного браузера, а не на сервере." },
      { q: "Загружаются ли мои файлы куда-нибудь?", a: "Нет. OCR-движок и конвертеры работают локально в браузере, используя WebAssembly и JavaScript. Файлы, которые вы открываете инструментами, никогда не покидают ваше устройство." },
      { q: "Насколько точен OCR?", a: "На чётких, хорошо освещённых изображениях с обычными шрифтами он очень точен, потому что несколько проходов OCR читают изображение и голосуют по словам за результат. Размытые фотографии, декоративные шрифты и рукописный текст будут содержать ошибки — всегда проверяйте всё важное." },
      { q: "Advance ImageToText бесплатен?", a: "Да. Инструменты бесплатны, и большинству не нужна учётная запись. Дополнительные учётные записи существуют для таких возможностей, как история конвертаций." },
    ],
  },
};
