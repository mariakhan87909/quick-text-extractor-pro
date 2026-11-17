import type { LegalSection } from "../legal";

/** Privacy page copy per locale. metaTitle/metaDescription: single-line, no double quotes. */
export interface PrivacyCopy {
  metaTitle: string;
  metaDescription: string;
  ogTitle: string;
  ogDescription: string;
  twTitle: string;
  twDescription: string;
  crumbName: string;
  h1: string;
  intro: string;
  glanceH: string;
  glanceText: string;
  sections: LegalSection[];
  updatedLine: string;
  effectiveLine: string;
}

export const PRIVACY_COPY: Record<string, PrivacyCopy> = {
  en: {
    metaTitle: "Privacy Policy | Advance ImageToText",
    metaDescription: "How Advance ImageToText handles your files, accounts, cookies and analytics — including the few tools that use an outside service.",
    ogTitle: "Privacy Policy - Advance ImageToText",
    ogDescription: "What leaves your device and what does not: local conversion, the OCR server attempt, QR and cloud exceptions, cookies and analytics.",
    twTitle: "Privacy Policy - Advance ImageToText",
    twDescription: "How your files, accounts, cookies and analytics are handled.",
    crumbName: "Privacy Policy",
    h1: "Privacy Policy",
    intro: "Your privacy is important to us. This page says plainly what leaves your device, what does not, and why — including the exceptions, not just the reassuring parts.",
    glanceH: "Privacy at a Glance",
    glanceText: "Most tools run entirely in your browser, so your files never leave your device. The exceptions use an outside service: the main extractor's first server-side OCR attempt, QR code images, cloud PDF-to-Word conversion and translation text — plus aggregate visit analytics, explained below.",
    sections: [
      { h: "Information We Collect", blocks: [
        { h3: "What you do not provide" },
        { p: "We do not collect, store, or have access to the files you open with the local tools. Those files are processed in your browser and are gone when you close the tab." },
        { h3: "What the site itself records" },
        { ul: [
          { t: "Aggregate visit statistics through Google Analytics (pages visited, session length) — no images and no extracted text" },
          { t: "Account details you provide, only if you create an optional account" },
          { t: "Messages you send us by email" },
        ] },
      ] },
      { h: "How We Use Information", blocks: [
        { ul: [
          { t: "To provide and maintain the tools" },
          { t: "To understand, in aggregate, which tools are used and where they fail" },
          { t: "To detect and prevent technical issues" },
          { t: "To answer the messages you send us" },
        ] },
      ] },
      { h: "Data Storage and Processing", blocks: [
        { h3: "Your Files" },
        { p: "Files opened with the local tools are processed entirely within your browser using WebAssembly and JavaScript. They are never transmitted to our servers, third-party services, or stored anywhere outside of your device's temporary memory during processing." },
        { h3: "The Exceptions" },
        { p: "Four cases do send data elsewhere. The main extractor first tries a server-side OCR read, sending the image to our OCR service, and falls back to a fully local engine when that read is unavailable. The QR code generator sends the text you type to a free QR image service, which draws the code image. PDF-to-Word conversion through the cloud path uploads the file over an encrypted connection and deletes it right after conversion. The image translator sends extracted text lines — not the photo — to translation providers so they can be translated." },
        { h3: "Extracted Text" },
        { p: "Text extracted by the local tools remains in your browser's memory only. We do not access, store, or transmit it, except for the translator case above, where the text lines themselves are what gets translated." },
      ] },
      { h: "Third-Party Services", blocks: [
        { p: "We use a small number of third-party services to provide this site:" },
        { ul: [
          { b: "Analytics: ", t: "Google Analytics, for aggregate usage statistics only" },
          { b: "Hosting and delivery: ", t: "Infrastructure that serves the pages" },
          { b: "QR image service: ", t: "Draws QR code images from the text you type" },
          { b: "Cloud conversion: ", t: "Converts PDF to Word when the cloud path is used" },
          { b: "Translation providers: ", t: "Translate extracted text lines in the image translator" },
        ] },
        { p: "None of these services receive your files, except where stated in the Exceptions above." },
      ] },
      { h: "Your Rights", blocks: [
        { p: "Most tools work without an account, so there is usually nothing stored about you to access or delete. You can always:" },
        { ul: [
          { t: "Use the tools anonymously, without an account" },
          { t: "Clear your browser data at any time" },
          { t: "Contact us with privacy-related questions" },
          { t: "Ask what details are stored for your account, if you created one" },
        ] },
      ] },
      { h: "Security Measures", blocks: [
        { ul: [
          { t: "All connections to our service are encrypted using HTTPS" },
          { t: "Local processing means most files never leave your device" },
          { t: "No storage of files processed by the local tools" },
          { t: "Account access is protected by your login credentials" },
        ] },
      ] },
      { h: "Cookies and Local Storage", blocks: [
        { p: "We use cookies and local storage for:" },
        { ul: [
          { t: "Google Analytics cookies for aggregate visit statistics" },
          { t: "Remembering your preferences and tool settings" },
          { t: "Ensuring proper functionality" },
        ] },
        { p: "You can block analytics cookies in your browser settings without affecting the core conversion tools." },
      ] },
      { h: "Changes to This Policy", blocks: [
        { p: "We may update this privacy policy from time to time. Any changes will be posted on this page with an updated revision date. We encourage you to review this policy periodically." },
      ] },
      { h: "Contact Us", blocks: [
        { p: "If you have any questions about this privacy policy or our data practices, please contact us:" },
        { ul: [
          { b: "Email: ", t: "privacy@advimagetotext.com" },
        ], ulPlain: true },
      ] },
    ],
    updatedLine: "Last updated: November 4, 2026",
    effectiveLine: "Effective date: November 4, 2026",
  },
  es: {
    metaTitle: "Política de privacidad | Advance ImageToText",
    metaDescription: "Cómo trata Advance ImageToText tus archivos, cuentas, cookies y analítica, incluidas las pocas herramientas que usan un servicio externo.",
    ogTitle: "Política de privacidad - Advance ImageToText",
    ogDescription: "Qué sale de tu dispositivo y qué no: conversión local, el intento de OCR en el servidor, las excepciones de QR y nube, cookies y analítica.",
    twTitle: "Política de privacidad - Advance ImageToText",
    twDescription: "Cómo se tratan tus archivos, cuentas, cookies y analítica.",
    crumbName: "Política de privacidad",
    h1: "Política de privacidad",
    intro: "Tu privacidad es importante para nosotros. Esta página dice con claridad qué sale de tu dispositivo, qué no sale y por qué, incluidas las excepciones, no solo las partes tranquilizadoras.",
    glanceH: "La privacidad de un vistazo",
    glanceText: "La mayoría de las herramientas corre por completo en tu navegador, así que tus archivos nunca salen de tu dispositivo. Las excepciones usan un servicio externo: el primer intento de OCR en el servidor del extractor principal, las imágenes de códigos QR, la conversión de PDF a Word en la nube y el texto de traducción, además de la analítica agregada de visitas, que se explica abajo.",
    sections: [
      { h: "Información que recopilamos", blocks: [
        { h3: "Lo que no proporcionas" },
        { p: "No recopilamos, almacenamos ni tenemos acceso a los archivos que abres con las herramientas locales. Esos archivos se procesan en tu navegador y desaparecen cuando cierras la pestaña." },
        { h3: "Lo que el propio sitio registra" },
        { ul: [
          { t: "Estadísticas agregadas de visitas mediante Google Analytics (páginas visitadas, duración de la sesión), sin imágenes ni texto extraído" },
          { t: "Los datos de tu cuenta, solo si creas una cuenta opcional" },
          { t: "Los mensajes que nos envías por correo" },
        ] },
      ] },
      { h: "Cómo usamos la información", blocks: [
        { ul: [
          { t: "Para proporcionar y mantener las herramientas" },
          { t: "Para entender, en conjunto, qué herramientas se usan y dónde fallan" },
          { t: "Para detectar y prevenir problemas técnicos" },
          { t: "Para responder a los mensajes que nos envías" },
        ] },
      ] },
      { h: "Almacenamiento y procesamiento de datos", blocks: [
        { h3: "Tus archivos" },
        { p: "Los archivos abiertos con las herramientas locales se procesan por completo dentro de tu navegador usando WebAssembly y JavaScript. Nunca se transmiten a nuestros servidores, a servicios de terceros, ni se almacenan en ninguna parte fuera de la memoria temporal de tu dispositivo durante el procesamiento." },
        { h3: "Las excepciones" },
        { p: "Cuatro casos sí envían datos a otro lugar. El extractor principal primero intenta una lectura OCR en el servidor, enviando la imagen a nuestro servicio de OCR, y recurre a un motor totalmente local cuando esa lectura no está disponible. El generador de códigos QR envía el texto que escribes a un servicio gratuito de imágenes QR, que dibuja la imagen del código. La conversión de PDF a Word por la vía en la nube sube el archivo por una conexión cifrada y lo elimina justo después de la conversión. El traductor de imágenes envía las líneas de texto extraídas —no la foto— a los proveedores de traducción para que puedan traducirlas." },
        { h3: "Texto extraído" },
        { p: "El texto extraído por las herramientas locales permanece solo en la memoria de tu navegador. No accedemos a él, ni lo almacenamos ni lo transmitimos, salvo en el caso del traductor de arriba, donde las propias líneas de texto son lo que se traduce." },
      ] },
      { h: "Servicios de terceros", blocks: [
        { p: "Usamos un pequeño número de servicios de terceros para proporcionar este sitio:" },
        { ul: [
          { b: "Analítica: ", t: "Google Analytics, solo para estadísticas agregadas de uso" },
          { b: "Alojamiento y entrega: ", t: "La infraestructura que sirve las páginas" },
          { b: "Servicio de imágenes QR: ", t: "Dibuja imágenes de códigos QR a partir del texto que escribes" },
          { b: "Conversión en la nube: ", t: "Convierte PDF a Word cuando se usa la vía en la nube" },
          { b: "Proveedores de traducción: ", t: "Traducen las líneas de texto extraídas en el traductor de imágenes" },
        ] },
        { p: "Ninguno de estos servicios recibe tus archivos, salvo donde se indica en las excepciones anteriores." },
      ] },
      { h: "Tus derechos", blocks: [
        { p: "La mayoría de las herramientas funciona sin cuenta, así que normalmente no hay nada guardado sobre ti que consultar o eliminar. Siempre puedes:" },
        { ul: [
          { t: "Usar las herramientas de forma anónima, sin cuenta" },
          { t: "Borrar los datos de tu navegador en cualquier momento" },
          { t: "Contactarnos con preguntas relacionadas con la privacidad" },
          { t: "Preguntar qué datos están guardados para tu cuenta, si creaste una" },
        ] },
      ] },
      { h: "Medidas de seguridad", blocks: [
        { ul: [
          { t: "Todas las conexiones a nuestro servicio están cifradas mediante HTTPS" },
          { t: "El procesamiento local hace que la mayoría de los archivos nunca salga de tu dispositivo" },
          { t: "Sin almacenamiento de los archivos procesados por las herramientas locales" },
          { t: "El acceso a tu cuenta está protegido por tus credenciales de acceso" },
        ] },
      ] },
      { h: "Cookies y almacenamiento local", blocks: [
        { p: "Usamos cookies y almacenamiento local para:" },
        { ul: [
          { t: "Cookies de Google Analytics para estadísticas agregadas de visitas" },
          { t: "Recordar tus preferencias y los ajustes de las herramientas" },
          { t: "Garantizar el funcionamiento correcto" },
        ] },
        { p: "Puedes bloquear las cookies de analítica en los ajustes de tu navegador sin afectar a las herramientas principales de conversión." },
      ] },
      { h: "Cambios en esta política", blocks: [
        { p: "Podemos actualizar esta política de privacidad de vez en cuando. Cualquier cambio se publicará en esta página con una fecha de revisión actualizada. Te animamos a revisar esta política periódicamente." },
      ] },
      { h: "Contáctanos", blocks: [
        { p: "Si tienes alguna pregunta sobre esta política de privacidad o nuestras prácticas de datos, contáctanos:" },
        { ul: [
          { b: "Correo: ", t: "privacy@advimagetotext.com" },
        ], ulPlain: true },
      ] },
    ],
    updatedLine: "Última actualización: 11 de noviembre de 2026",
    effectiveLine: "Fecha de entrada en vigor: 11 de noviembre de 2026",
  },
  fr: {
    metaTitle: "Politique de confidentialité | Advance ImageToText",
    metaDescription: "Comment Advance ImageToText traite vos fichiers, vos comptes, vos cookies et vos statistiques — y compris les quelques outils qui utilisent un service externe.",
    ogTitle: "Politique de confidentialité - Advance ImageToText",
    ogDescription: "Ce qui quitte votre appareil et ce qui ne le quitte pas : conversion locale, tentative OCR côté serveur, exceptions QR et cloud, cookies et statistiques.",
    twTitle: "Politique de confidentialité - Advance ImageToText",
    twDescription: "Comment vos fichiers, vos comptes, vos cookies et vos statistiques sont traités.",
    crumbName: "Politique de confidentialité",
    h1: "Politique de confidentialité",
    intro: "Votre vie privée est importante pour nous. Cette page dit clairement ce qui quitte votre appareil, ce qui ne le quitte pas, et pourquoi — y compris les exceptions, pas seulement les parties rassurantes.",
    glanceH: "La confidentialité en un coup d'œil",
    glanceText: "La plupart des outils tournent entièrement dans votre navigateur, donc vos fichiers ne quittent jamais votre appareil. Les exceptions utilisent un service externe : la première tentative OCR côté serveur de l'extracteur principal, les images de codes QR, la conversion PDF en Word dans le cloud et le texte de traduction — plus les statistiques agrégées de visites, expliquées ci-dessous.",
    sections: [
      { h: "Informations que nous collectons", blocks: [
        { h3: "Ce que vous ne fournissez pas" },
        { p: "Nous ne collectons pas, ne stockons pas et n'avons pas accès aux fichiers que vous ouvrez avec les outils locaux. Ces fichiers sont traités dans votre navigateur et disparaissent quand vous fermez l'onglet." },
        { h3: "Ce que le site lui-même enregistre" },
        { ul: [
          { t: "Statistiques agrégées de visites via Google Analytics (pages visitées, durée de session), sans images ni texte extrait" },
          { t: "Les données de votre compte, seulement si vous créez un compte facultatif" },
          { t: "Les messages que vous nous envoyez par e-mail" },
        ] },
      ] },
      { h: "Comment nous utilisons les informations", blocks: [
        { ul: [
          { t: "Pour fournir et maintenir les outils" },
          { t: "Pour comprendre, globalement, quels outils sont utilisés et où ils échouent" },
          { t: "Pour détecter et prévenir les problèmes techniques" },
          { t: "Pour répondre aux messages que vous nous envoyez" },
        ] },
      ] },
      { h: "Stockage et traitement des données", blocks: [
        { h3: "Vos fichiers" },
        { p: "Les fichiers ouverts avec les outils locaux sont traités entièrement dans votre navigateur avec WebAssembly et JavaScript. Ils ne sont jamais transmis à nos serveurs, à des services tiers, ni stockés nulle part en dehors de la mémoire temporaire de votre appareil pendant le traitement." },
        { h3: "Les exceptions" },
        { p: "Quatre cas envoient bien des données ailleurs. L'extracteur principal essaie d'abord une lecture OCR côté serveur, en envoyant l'image à notre service OCR, et retombe sur un moteur entièrement local quand cette lecture n'est pas disponible. Le générateur de codes QR envoie le texte que vous tapez à un service gratuit d'images QR, qui dessine l'image du code. La conversion PDF en Word par la voie cloud téléverse le fichier par une connexion chiffrée et le supprime juste après la conversion. Le traducteur d'images envoie les lignes de texte extraites — pas la photo — aux fournisseurs de traduction pour qu'elles puissent être traduites." },
        { h3: "Texte extrait" },
        { p: "Le texte extrait par les outils locaux reste uniquement dans la mémoire de votre navigateur. Nous n'y accédons pas, ne le stockons pas et ne le transmettons pas, sauf dans le cas du traducteur ci-dessus, où les lignes de texte elles-mêmes sont ce qui est traduit." },
      ] },
      { h: "Services tiers", blocks: [
        { p: "Nous utilisons un petit nombre de services tiers pour fournir ce site :" },
        { ul: [
          { b: "Analytique : ", t: "Google Analytics, pour les statistiques agrégées d'utilisation uniquement" },
          { b: "Hébergement et diffusion : ", t: "L'infrastructure qui sert les pages" },
          { b: "Service d'images QR : ", t: "Dessine des images de codes QR à partir du texte que vous tapez" },
          { b: "Conversion dans le cloud : ", t: "Convertit PDF en Word quand la voie cloud est utilisée" },
          { b: "Fournisseurs de traduction : ", t: "Traduisent les lignes de texte extraites dans le traducteur d'images" },
        ] },
        { p: "Aucun de ces services ne reçoit vos fichiers, sauf où c'est indiqué dans les exceptions ci-dessus." },
      ] },
      { h: "Vos droits", blocks: [
        { p: "La plupart des outils fonctionnent sans compte, donc il n'y a généralement rien de stocké sur vous à consulter ou à supprimer. Vous pouvez toujours :" },
        { ul: [
          { t: "Utiliser les outils anonymement, sans compte" },
          { t: "Effacer les données de votre navigateur à tout moment" },
          { t: "Nous contacter pour des questions liées à la confidentialité" },
          { t: "Demander quelles données sont stockées pour votre compte, si vous en avez créé un" },
        ] },
      ] },
      { h: "Mesures de sécurité", blocks: [
        { ul: [
          { t: "Toutes les connexions à notre service sont chiffrées via HTTPS" },
          { t: "Le traitement local fait que la plupart des fichiers ne quittent jamais votre appareil" },
          { t: "Aucun stockage des fichiers traités par les outils locaux" },
          { t: "L'accès à votre compte est protégé par vos identifiants de connexion" },
        ] },
      ] },
      { h: "Cookies et stockage local", blocks: [
        { p: "Nous utilisons des cookies et du stockage local pour :" },
        { ul: [
          { t: "Cookies Google Analytics pour les statistiques agrégées de visites" },
          { t: "Mémoriser vos préférences et les réglages des outils" },
          { t: "Assurer le bon fonctionnement" },
        ] },
        { p: "Vous pouvez bloquer les cookies de statistiques dans les réglages de votre navigateur sans affecter les outils principaux de conversion." },
      ] },
      { h: "Modifications de cette politique", blocks: [
        { p: "Nous pouvons mettre à jour cette politique de confidentialité de temps à autre. Toute modification sera publiée sur cette page avec une date de révision mise à jour. Nous vous encourageons à consulter cette politique régulièrement." },
      ] },
      { h: "Contactez-nous", blocks: [
        { p: "Si vous avez des questions sur cette politique de confidentialité ou sur nos pratiques en matière de données, contactez-nous :" },
        { ul: [
          { b: "E-mail : ", t: "privacy@advimagetotext.com" },
        ], ulPlain: true },
      ] },
    ],
    updatedLine: "Dernière mise à jour : 17 novembre 2026",
    effectiveLine: "Date d'entrée en vigueur : 17 novembre 2026",
  },
  pt: {
    metaTitle: "Política de privacidade - Proteção de dados e segurança | Advance ImageToText",
    metaDescription: "Política de privacidade do ImageToText Pro. Todo o processamento de imagens acontece localmente no seu navegador.",
    ogTitle: "Política de privacidade - ImageToText Pro",
    ogDescription: "Saiba como protegemos sua privacidade. Todo o processamento é local — suas imagens nunca saem do seu dispositivo.",
    twTitle: "Política de privacidade - ImageToText Pro",
    twDescription: "O processamento local garante que suas imagens nunca saiam do seu dispositivo.",
    crumbName: "Política de privacidade",
    h1: "Política de privacidade",
    intro: "Sua privacidade é importante para nós. Saiba como protegemos seus dados.",
    glanceH: "Privacidade em resumo",
    glanceText: "O ImageToText Pro processa todas as imagens localmente no seu navegador. Suas imagens nunca são enviadas aos nossos servidores nem armazenadas em lugar algum. Isso garante privacidade e segurança completas para os seus documentos.",
    sections: [
      { h: "Informações que coletamos", blocks: [
        { h3: "Informações que você não fornece" },
        { p: "Queremos ser claros: não coletamos, armazenamos nem temos acesso às imagens que você processa. Todo o processamento de OCR acontece inteiramente no seu navegador usando tecnologia do lado do cliente." },
        { h3: "Informações coletadas automaticamente" },
        { ul: [
          { t: "Dados básicos de análise (visualizações de página, duração da sessão) por meio de análise focada em privacidade" },
          { t: "Informações técnicas (tipo de navegador, tipo de dispositivo) para fins de otimização" },
          { t: "Registros de erros para melhorar a confiabilidade do serviço (sem dados pessoais incluídos)" },
        ] },
      ] },
      { h: "Como usamos as informações", blocks: [
        { ul: [
          { t: "Para fornecer e manter nosso serviço de OCR" },
          { t: "Para entender como os usuários interagem com nossa ferramenta e melhorá-la" },
          { t: "Para detectar e prevenir problemas técnicos" },
          { t: "Para garantir a segurança e a integridade do nosso serviço" },
        ] },
      ] },
      { h: "Armazenamento e processamento de dados", blocks: [
        { h3: "Suas imagens" },
        { p: "Suas imagens são processadas inteiramente dentro do seu navegador usando WebAssembly e JavaScript. Elas nunca são transmitidas aos nossos servidores, a serviços de terceiros, nem armazenadas em qualquer lugar fora da memória temporária do seu dispositivo durante o processamento." },
        { h3: "Texto extraído" },
        { p: "O texto extraído das suas imagens permanece apenas na memória do seu navegador. Não acessamos, armazenamos nem transmitimos esses dados de texto." },
      ] },
      { h: "Serviços de terceiros", blocks: [
        { p: "Usamos um mínimo de serviços de terceiros para fornecer nossa funcionalidade:" },
        { ul: [
          { b: "Análise: ", t: "Análise focada em privacidade para entender os padrões de uso" },
          { b: "CDN: ", t: "Rede de entrega de conteúdo para tempos de carregamento mais rápidos" },
          { b: "Hospedagem: ", t: "Infraestrutura de hospedagem segura" },
        ] },
        { p: "Nenhum desses serviços tem acesso às suas imagens ou aos dados de texto extraídos." },
      ] },
      { h: "Seus direitos", blocks: [
        { p: "Como não armazenamos seus dados pessoais nem suas imagens, não há informações pessoais para acessar, modificar ou excluir. No entanto, você tem o direito de:" },
        { ul: [
          { t: "Usar nosso serviço de forma anônima" },
          { t: "Limpar os dados do seu navegador a qualquer momento" },
          { t: "Entrar em contato conosco com dúvidas relacionadas à privacidade" },
          { t: "Solicitar informações sobre nossas práticas de dados" },
        ] },
      ] },
      { h: "Medidas de segurança", blocks: [
        { ul: [
          { t: "Todas as conexões ao nosso serviço são criptografadas usando HTTPS" },
          { t: "O processamento do lado do cliente garante que seus dados nunca saiam do seu dispositivo" },
          { t: "Auditorias de segurança regulares da nossa infraestrutura" },
          { t: "Nenhum armazenamento de conteúdo gerado pelo usuário" },
        ] },
      ] },
      { h: "Cookies e armazenamento local", blocks: [
        { p: "Usamos um mínimo de cookies e armazenamento local para:" },
        { ul: [
          { t: "Lembrar suas preferências (opcional)" },
          { t: "Análise básica (anônima)" },
          { t: "Garantir o funcionamento adequado" },
        ] },
        { p: "Você pode desativar os cookies nas configurações do seu navegador sem afetar a funcionalidade principal de OCR." },
      ] },
      { h: "Alterações nesta política", blocks: [
        { p: "Podemos atualizar esta política de privacidade de tempos em tempos. Quaisquer alterações serão publicadas nesta página com uma data de revisão atualizada. Recomendamos que você revise esta política periodicamente." },
      ] },
      { h: "Fale conosco", blocks: [
        { p: "Se você tiver alguma dúvida sobre esta política de privacidade ou nossas práticas de dados, entre em contato conosco:" },
        { ul: [
          { b: "E-mail: ", t: "privacy@advimagetotext.com" },
          { b: "Endereço: ", t: "123 Privacy Street, Secure City, SC 12345" },
        ], ulPlain: true },
      ] },
    ],
    updatedLine: "Última atualização: 13 de junho de 2024",
    effectiveLine: "Data de vigência: 13 de junho de 2024",
  },
  ru: {
    metaTitle: "Политика конфиденциальности - защита данных и безопасность | Advance ImageToText",
    metaDescription: "Политика конфиденциальности ImageToText Pro. Вся обработка изображений происходит локально в вашем браузере.",
    ogTitle: "Политика конфиденциальности - ImageToText Pro",
    ogDescription: "Узнайте, как мы защищаем вашу конфиденциальность. Вся обработка локальна — ваши изображения никогда не покидают ваше устройство.",
    twTitle: "Политика конфиденциальности - ImageToText Pro",
    twDescription: "Локальная обработка гарантирует, что ваши изображения никогда не покинут ваше устройство.",
    crumbName: "Политика конфиденциальности",
    h1: "Политика конфиденциальности",
    intro: "Ваша конфиденциальность важна для нас. Узнайте, как мы защищаем ваши данные.",
    glanceH: "Конфиденциальность вкратце",
    glanceText: "ImageToText Pro обрабатывает все изображения локально в вашем браузере. Ваши изображения никогда не загружаются на наши серверы и не хранятся где-либо. Это обеспечивает полную конфиденциальность и безопасность ваших документов.",
    sections: [
      { h: "Информация, которую мы собираем", blocks: [
        { h3: "Информация, которую вы не предоставляете" },
        { p: "Мы хотим прояснить: мы не собираем, не храним и не имеем доступа к изображениям, которые вы обрабатываете. Вся обработка OCR происходит полностью в вашем браузере с использованием клиентской технологии." },
        { h3: "Информация, собираемая автоматически" },
        { ul: [
          { t: "Базовые аналитические данные (просмотры страниц, длительность сессии) через аналитику, ориентированную на конфиденциальность" },
          { t: "Техническая информация (тип браузера, тип устройства) для целей оптимизации" },
          { t: "Журналы ошибок для повышения надёжности сервиса (личные данные не включаются)" },
        ] },
      ] },
      { h: "Как мы используем информацию", blocks: [
        { ul: [
          { t: "Для предоставления и поддержания нашего сервиса OCR" },
          { t: "Чтобы понимать, как пользователи взаимодействуют с нашим инструментом, для его улучшения" },
          { t: "Для обнаружения и предотвращения технических проблем" },
          { t: "Для обеспечения безопасности и целостности нашего сервиса" },
        ] },
      ] },
      { h: "Хранение и обработка данных", blocks: [
        { h3: "Ваши изображения" },
        { p: "Ваши изображения обрабатываются полностью внутри вашего браузера с использованием WebAssembly и JavaScript. Они никогда не передаются на наши серверы, сторонним сервисам и не хранятся где-либо вне временной памяти вашего устройства во время обработки." },
        { h3: "Извлечённый текст" },
        { p: "Текст, извлечённый из ваших изображений, остаётся только в памяти вашего браузера. Мы не получаем доступ к этим текстовым данным, не храним и не передаём их." },
      ] },
      { h: "Сторонние сервисы", blocks: [
        { p: "Мы используем минимум сторонних сервисов для обеспечения нашей функциональности:" },
        { ul: [
          { b: "Аналитика: ", t: "Аналитика, ориентированная на конфиденциальность, для понимания паттернов использования" },
          { b: "CDN: ", t: "Сеть доставки контента для более быстрой загрузки" },
          { b: "Хостинг: ", t: "Безопасная хостинговая инфраструктура" },
        ] },
        { p: "Ни один из этих сервисов не имеет доступа к вашим изображениям или данным извлечённого текста." },
      ] },
      { h: "Ваши права", blocks: [
        { p: "Поскольку мы не храним ваши личные данные или изображения, личной информации для доступа, изменения или удаления нет. Тем не менее вы имеете право:" },
        { ul: [
          { t: "Использовать наш сервис анонимно" },
          { t: "Очищать данные браузера в любое время" },
          { t: "Связываться с нами по вопросам, связанным с конфиденциальностью" },
          { t: "Запрашивать информацию о наших практиках работы с данными" },
        ] },
      ] },
      { h: "Меры безопасности", blocks: [
        { ul: [
          { t: "Все соединения с нашим сервисом зашифрованы с использованием HTTPS" },
          { t: "Клиентская обработка гарантирует, что ваши данные никогда не покинут ваше устройство" },
          { t: "Регулярные аудиты безопасности нашей инфраструктуры" },
          { t: "Никакого хранения пользовательского контента" },
        ] },
      ] },
      { h: "Файлы cookie и локальное хранилище", blocks: [
        { p: "Мы используем минимум файлов cookie и локального хранилища для:" },
        { ul: [
          { t: "Запоминания ваших предпочтений (необязательно)" },
          { t: "Базовой аналитики (анонимной)" },
          { t: "Обеспечения правильной работы" },
        ] },
        { p: "Вы можете отключить файлы cookie в настройках браузера, не затрагивая основную функциональность OCR." },
      ] },
      { h: "Изменения в этой политике", blocks: [
        { p: "Мы можем время от времени обновлять эту политику конфиденциальности. Любые изменения будут опубликованы на этой странице с обновлённой датой редакции. Мы рекомендуем вам периодически просматривать эту политику." },
      ] },
      { h: "Свяжитесь с нами", blocks: [
        { p: "Если у вас есть вопросы об этой политике конфиденциальности или наших практиках работы с данными, свяжитесь с нами:" },
        { ul: [
          { b: "Почта: ", t: "privacy@advimagetotext.com" },
          { b: "Адрес: ", t: "123 Privacy Street, Secure City, SC 12345" },
        ], ulPlain: true },
      ] },
    ],
    updatedLine: "Последнее обновление: 13 июня 2024 г.",
    effectiveLine: "Дата вступления в силу: 13 июня 2024 г.",
  },
};
