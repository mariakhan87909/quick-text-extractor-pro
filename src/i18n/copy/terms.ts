import type { LegalSection } from "../legal";

/** Terms page copy per locale. metaTitle/metaDescription: single-line, no double quotes. */
export interface TermsCopy {
  metaTitle: string;
  metaDescription: string;
  ogTitle: string;
  ogDescription: string;
  twTitle: string;
  twDescription: string;
  crumbName: string;
  h1: string;
  intro: string;
  sections: LegalSection[];
}

export const TERMS_COPY: Record<string, TermsCopy> = {
  en: {
    metaTitle: "Terms & Conditions | Advance ImageToText",
    metaDescription: "Plain-language terms for Advance ImageToText: free OCR and file tools, what stays your responsibility, and the limits of conversion accuracy.",
    ogTitle: "Terms & Conditions | Advance ImageToText",
    ogDescription: "Plain-language terms for our free OCR and file tools.",
    twTitle: "Terms & Conditions | Advance ImageToText",
    twDescription: "Plain-language terms for our free OCR and file tools.",
    crumbName: "Terms & Conditions",
    h1: "Terms & Conditions",
    intro: "Last updated: November 4, 2026. Short version: the tools are free, most keep your files on your device, and you are responsible for checking the results before you rely on them.",
    sections: [
      { h: "1. What this site offers", blocks: [
        { p: "Advance ImageToText (advimagetotext.com) provides free online tools that run in your web browser: optical character recognition (OCR) that extracts text from images, an image translator, and a set of file converters for PDFs, Word documents, spreadsheets, images and codes. By using the site you accept these terms. If you do not agree with them, please do not use the tools." },
      ] },
      { h: "2. Your files stay yours — and mostly stay local", blocks: [
        { p: "Most converters and scanners on this site process files locally in your browser. The files you open with them are not uploaded to our servers, so we cannot see them, keep them, or claim any rights over them. You keep every right you already hold in your files and in the output the tools produce from them." },
        { p: "A few tools use an outside service, and those are listed on our Privacy Policy: the main extractor's first server-side OCR attempt, QR code images drawn by an image service, cloud PDF-to-Word conversion, and text lines sent to translation providers. Everything else stays on your device." },
        { p: "Because processing is mostly local, only convert documents you have the right to use. If a document belongs to someone else, it is your responsibility to make sure you are allowed to copy, convert or share it." },
      ] },
      { h: "3. Accuracy: check important results yourself", blocks: [
        { p: "OCR and file conversion are best-effort technologies. Recognition quality depends on the input: clear, well-lit images with standard fonts convert far better than blurry photos, unusual fonts or handwriting, and complex layouts may not survive conversion perfectly. We do not guarantee that any extraction or conversion is complete or error-free." },
        { p: "Always review the output before using it for anything that matters — and do not rely on it as the sole basis for legal, medical, financial or safety decisions. Numbers, names and dates deserve a second look; a misread digit is easy to miss and expensive to ship." },
      ] },
      { h: "4. Acceptable use", blocks: [
        { ul: [
          { t: "Do not use the tools to infringe anyone's copyright, privacy or other rights." },
          { t: "Do not use the tools to process content that is illegal in your jurisdiction." },
          { t: "Do not attempt to disrupt the site, bypass its limits, or hammer it with automated traffic that degrades the service for others." },
          { t: "Do not misrepresent converted output as an original document where that would deceive someone." },
        ] },
      ] },
      { h: "5. Accounts", blocks: [
        { p: "Most tools work without an account. Optional accounts exist for extras such as conversion history. If you create one, keep your login details to yourself and tell us at the contact address below if you think someone else has used your account. We may suspend accounts that abuse the service." },
      ] },
      { h: "6. The site itself", blocks: [
        { p: "The site's design, text and branding belong to Advance ImageToText and its licensors. You may link to our pages freely. The free tools are provided as is: we work to keep them available and accurate, but we may add, change or retire features, and the service may occasionally be unavailable — for maintenance, hosting problems or reasons outside our control." },
      ] },
      { h: "7. Liability", blocks: [
        { p: "To the extent the law allows, we are not liable for losses that come from using the tools or their output — including losses caused by conversion errors you did not check. Nothing in these terms removes liability that cannot legally be removed." },
      ] },
      { h: "8. Changes to these terms", blocks: [
        { p: "We may update these terms when the service changes. The version on this page is the one that applies, and the last updated date at the top will always show when it changed. Continuing to use the site after an update means you accept the new version." },
      ] },
      { h: "9. Contact", blocks: [
        { parts: [
          { t: "Questions about these terms? Email us at " },
          { t: "support@advimagetotext.com", mail: true },
          { t: ". For how we handle data, see our " },
          { t: "Privacy Policy", to: "/privacy" },
          { t: "." },
        ] },
      ] },
    ],
  },
  es: {
    metaTitle: "Términos y condiciones | Advance ImageToText",
    metaDescription: "Términos en lenguaje sencillo para Advance ImageToText: herramientas gratuitas de OCR y archivos, qué es tu responsabilidad y los límites de la precisión.",
    ogTitle: "Términos y condiciones | Advance ImageToText",
    ogDescription: "Términos en lenguaje sencillo para nuestras herramientas gratuitas de OCR y archivos.",
    twTitle: "Términos y condiciones | Advance ImageToText",
    twDescription: "Términos en lenguaje sencillo para nuestras herramientas gratuitas de OCR y archivos.",
    crumbName: "Términos y condiciones",
    h1: "Términos y condiciones",
    intro: "Última actualización: 11 de noviembre de 2026. Versión corta: las herramientas son gratuitas, la mayoría mantiene tus archivos en tu dispositivo y tú eres responsable de revisar los resultados antes de confiar en ellos.",
    sections: [
      { h: "1. Qué ofrece este sitio", blocks: [
        { p: "Advance ImageToText (advimagetotext.com) proporciona herramientas gratuitas en línea que se ejecutan en tu navegador web: reconocimiento óptico de caracteres (OCR) que extrae texto de imágenes, un traductor de imágenes y un conjunto de conversores de archivos para PDF, documentos de Word, hojas de cálculo, imágenes y códigos. Al usar el sitio aceptas estos términos. Si no estás de acuerdo con ellos, por favor no uses las herramientas." },
      ] },
      { h: "2. Tus archivos siguen siendo tuyos, y casi siempre se quedan en tu dispositivo", blocks: [
        { p: "La mayoría de los conversores y escáneres de este sitio procesa los archivos en tu navegador. Los archivos que abres con ellos no se suben a nuestros servidores, así que no podemos verlos, conservarlos ni reclamar ningún derecho sobre ellos. Conservas todos los derechos que ya tienes sobre tus archivos y sobre el resultado que las herramientas producen a partir de ellos." },
        { p: "Algunas herramientas usan un servicio externo, y están enumeradas en nuestra Política de privacidad: el primer intento de OCR en el servidor del extractor principal, las imágenes de códigos QR dibujadas por un servicio de imágenes, la conversión de PDF a Word en la nube y las líneas de texto enviadas a los proveedores de traducción. Todo lo demás se queda en tu dispositivo." },
        { p: "Como el procesamiento es mayormente local, convierte solo documentos que tengas derecho a usar. Si un documento pertenece a otra persona, es tu responsabilidad asegurarte de que tienes permiso para copiarlo, convertirlo o compartirlo." },
      ] },
      { h: "3. Precisión: revisa tú mismo los resultados importantes", blocks: [
        { p: "El OCR y la conversión de archivos son tecnologías de mejor esfuerzo. La calidad del reconocimiento depende de la entrada: las imágenes claras y bien iluminadas con fuentes estándar se convierten mucho mejor que las fotos borrosas, las fuentes inusuales o la escritura a mano, y los diseños complejos pueden no sobrevivir perfectamente a la conversión. No garantizamos que ninguna extracción o conversión sea completa o esté libre de errores." },
        { p: "Revisa siempre el resultado antes de usarlo para cualquier cosa que importe, y no lo uses como única base para decisiones legales, médicas, financieras o de seguridad. Los números, nombres y fechas merecen una segunda mirada; un dígito mal leído es fácil de pasar por alto y caro de enviar." },
      ] },
      { h: "4. Uso aceptable", blocks: [
        { ul: [
          { t: "No uses las herramientas para infringir los derechos de autor, la privacidad u otros derechos de nadie." },
          { t: "No uses las herramientas para procesar contenido que sea ilegal en tu jurisdicción." },
          { t: "No intentes interrumpir el sitio, eludir sus límites ni saturarlo con tráfico automatizado que degrade el servicio para los demás." },
          { t: "No presentes el resultado convertido como un documento original cuando eso engañaría a alguien." },
        ] },
      ] },
      { h: "5. Cuentas", blocks: [
        { p: "La mayoría de las herramientas funciona sin cuenta. Existen cuentas opcionales para extras como el historial de conversiones. Si creas una, guarda tus datos de acceso para ti y avísanos a la dirección de contacto de abajo si crees que otra persona ha usado tu cuenta. Podemos suspender las cuentas que abusen del servicio." },
      ] },
      { h: "6. El sitio en sí", blocks: [
        { p: "El diseño, el texto y la marca del sitio pertenecen a Advance ImageToText y a sus licenciantes. Puedes enlazar a nuestras páginas libremente. Las herramientas gratuitas se proporcionan tal cual: trabajamos para mantenerlas disponibles y precisas, pero podemos agregar, cambiar o retirar funciones, y el servicio puede estar ocasionalmente no disponible: por mantenimiento, problemas de alojamiento o razones fuera de nuestro control." },
      ] },
      { h: "7. Responsabilidad", blocks: [
        { p: "En la medida en que la ley lo permite, no somos responsables de las pérdidas derivadas del uso de las herramientas o de su resultado, incluidas las pérdidas causadas por errores de conversión que no revisaste. Nada en estos términos elimina la responsabilidad que legalmente no puede eliminarse." },
      ] },
      { h: "8. Cambios en estos términos", blocks: [
        { p: "Podemos actualizar estos términos cuando el servicio cambie. La versión de esta página es la que se aplica, y la fecha de última actualización en la parte superior siempre mostrará cuándo cambió. Seguir usando el sitio después de una actualización significa que aceptas la nueva versión." },
      ] },
      { h: "9. Contacto", blocks: [
        { parts: [
          { t: "¿Preguntas sobre estos términos? Escríbenos a " },
          { t: "support@advimagetotext.com", mail: true },
          { t: ". Para saber cómo tratamos los datos, consulta nuestra " },
          { t: "Política de privacidad", to: "/privacy" },
          { t: "." },
        ] },
      ] },
    ],
  },
  fr: {
    metaTitle: "Conditions générales | Advance ImageToText",
    metaDescription: "Conditions en langage simple pour Advance ImageToText : outils gratuits d'OCR et de fichiers, vos responsabilités et les limites de la précision.",
    ogTitle: "Conditions générales | Advance ImageToText",
    ogDescription: "Des conditions en langage simple pour nos outils gratuits d'OCR et de fichiers.",
    twTitle: "Conditions générales | Advance ImageToText",
    twDescription: "Des conditions en langage simple pour nos outils gratuits d'OCR et de fichiers.",
    crumbName: "Conditions générales",
    h1: "Conditions générales",
    intro: "Dernière mise à jour : 17 novembre 2026. Version courte : les outils sont gratuits, la plupart gardent vos fichiers sur votre appareil, et c'est à vous de vérifier les résultats avant de vous y fier.",
    sections: [
      { h: "1. Ce que ce site propose", blocks: [
        { p: "Advance ImageToText (advimagetotext.com) fournit des outils gratuits en ligne qui s'exécutent dans votre navigateur web : la reconnaissance optique de caractères (OCR) qui extrait le texte d'images, un traducteur d'images et un ensemble de convertisseurs de fichiers pour PDF, documents Word, feuilles de calcul, images et codes. En utilisant le site, vous acceptez ces conditions. Si vous n'êtes pas d'accord avec elles, veuillez ne pas utiliser les outils." },
      ] },
      { h: "2. Vos fichiers restent les vôtres — et restent le plus souvent sur votre appareil", blocks: [
        { p: "La plupart des convertisseurs et des scanners de ce site traitent les fichiers en local dans votre navigateur. Les fichiers que vous ouvrez avec eux ne sont pas téléversés sur nos serveurs, donc nous ne pouvons ni les voir, ni les conserver, ni revendiquer de droits dessus. Vous conservez tous les droits que vous détenez déjà sur vos fichiers et sur le résultat que les outils en produisent." },
        { p: "Quelques outils utilisent un service externe, et ils sont énumérés dans notre Politique de confidentialité : la première tentative OCR côté serveur de l'extracteur principal, les images de codes QR dessinées par un service d'images, la conversion PDF en Word dans le cloud et les lignes de texte envoyées aux fournisseurs de traduction. Tout le reste reste sur votre appareil." },
        { p: "Comme le traitement est majoritairement local, ne convertissez que les documents que vous avez le droit d'utiliser. Si un document appartient à quelqu'un d'autre, c'est à vous de vous assurer que vous êtes autorisé à le copier, le convertir ou le partager." },
      ] },
      { h: "3. Précision : vérifiez vous-même les résultats importants", blocks: [
        { p: "L'OCR et la conversion de fichiers sont des technologies au mieux des efforts. La qualité de reconnaissance dépend de l'entrée : les images nettes et bien éclairées avec des polices standard se convertissent bien mieux que les photos floues, les polices inhabituelles ou l'écriture manuscrite, et les mises en page complexes peuvent ne pas survivre parfaitement à la conversion. Nous ne garantissons pas qu'une extraction ou une conversion soit complète ou sans erreur." },
        { p: "Relisez toujours le résultat avant de l'utiliser pour quoi que ce soit d'important — et ne vous y fiez pas comme seule base pour des décisions légales, médicales, financières ou de sécurité. Les nombres, les noms et les dates méritent un second regard ; un chiffre mal lu est facile à manquer et coûteux à envoyer." },
      ] },
      { h: "4. Utilisation acceptable", blocks: [
        { ul: [
          { t: "N'utilisez pas les outils pour enfreindre les droits d'auteur, la vie privée ou d'autres droits de quiconque." },
          { t: "N'utilisez pas les outils pour traiter du contenu illégal dans votre juridiction." },
          { t: "N'essayez pas de perturber le site, de contourner ses limites ou de le marteler avec un trafic automatisé qui dégrade le service pour les autres." },
          { t: "Ne présentez pas un résultat converti comme un document original lorsque cela tromperait quelqu'un." },
        ] },
      ] },
      { h: "5. Comptes", blocks: [
        { p: "La plupart des outils fonctionnent sans compte. Des comptes facultatifs existent pour des extras comme l'historique des conversions. Si vous en créez un, gardez vos identifiants pour vous et prévenez-nous à l'adresse de contact ci-dessous si vous pensez que quelqu'un d'autre a utilisé votre compte. Nous pouvons suspendre les comptes qui abusent du service." },
      ] },
      { h: "6. Le site lui-même", blocks: [
        { p: "Le design, le texte et la marque du site appartiennent à Advance ImageToText et à ses concédants. Vous pouvez créer des liens vers nos pages librement. Les outils gratuits sont fournis en l'état : nous travaillons à les garder disponibles et précis, mais nous pouvons ajouter, modifier ou retirer des fonctionnalités, et le service peut occasionnellement être indisponible — pour maintenance, problèmes d'hébergement ou raisons hors de notre contrôle." },
      ] },
      { h: "7. Responsabilité", blocks: [
        { p: "Dans la mesure où la loi le permet, nous ne sommes pas responsables des pertes résultant de l'utilisation des outils ou de leur résultat — y compris les pertes causées par des erreurs de conversion que vous n'avez pas vérifiées. Rien dans ces conditions ne supprime une responsabilité qui ne peut légalement être supprimée." },
      ] },
      { h: "8. Modifications de ces conditions", blocks: [
        { p: "Nous pouvons mettre à jour ces conditions lorsque le service change. La version figurant sur cette page est celle qui s'applique, et la date de dernière mise à jour en haut indiquera toujours quand elle a changé. Continuer à utiliser le site après une mise à jour signifie que vous acceptez la nouvelle version." },
      ] },
      { h: "9. Contact", blocks: [
        { parts: [
          { t: "Des questions sur ces conditions ? Écrivez-nous à " },
          { t: "support@advimagetotext.com", mail: true },
          { t: ". Pour savoir comment nous traitons les données, consultez notre " },
          { t: "Politique de confidentialité", to: "/privacy" },
          { t: "." },
        ] },
      ] },
    ],
  },
  pt: {
    metaTitle: "Termos e condições | Advance ImageToText",
    metaDescription: "Os termos para usar o Advance ImageToText: ferramentas gratuitas de OCR e conversão de arquivos pelo navegador.",
    ogTitle: "Termos e condições | Advance ImageToText",
    ogDescription: "Termos em linguagem simples para nossas ferramentas gratuitas de OCR e arquivos pelo navegador.",
    twTitle: "Termos e condições | Advance ImageToText",
    twDescription: "Termos em linguagem simples para nossas ferramentas gratuitas de OCR e arquivos pelo navegador.",
    crumbName: "Termos e condições",
    h1: "Termos e condições",
    intro: "Última atualização: 20 de outubro de 2026. Versão resumida: as ferramentas são gratuitas, seus arquivos ficam no seu dispositivo e você é responsável por verificar os resultados antes de confiar neles.",
    sections: [
      { h: "1. O que este site oferece", blocks: [
        { p: "O Advance ImageToText (advimagetotext.com) fornece ferramentas on-line gratuitas que rodam no seu navegador web: reconhecimento óptico de caracteres (OCR) que extrai texto de imagens, um tradutor de imagens e um conjunto de conversores de arquivos para PDFs, documentos Word, planilhas, imagens e códigos. Ao usar o site, você aceita estes termos. Se você não concordar com eles, por favor não use as ferramentas." },
      ] },
      { h: "2. Seus arquivos continuam seus — e ficam locais", blocks: [
        { p: "Os conversores e a ferramenta de OCR processam os arquivos localmente no seu navegador. Os arquivos que você abre com eles não são enviados aos nossos servidores, então não podemos vê-los, mantê-los nem reivindicar qualquer direito sobre eles. Você mantém todos os direitos que já possui sobre seus arquivos e sobre o resultado que as ferramentas produzem a partir deles." },
        { p: "Como o processamento é local, converta apenas documentos que você tem o direito de usar. Se um documento pertence a outra pessoa, é sua responsabilidade garantir que você tem permissão para copiá-lo, convertê-lo ou compartilhá-lo." },
      ] },
      { h: "3. Precisão: verifique você mesmo os resultados importantes", blocks: [
        { p: "OCR e conversão de arquivos são tecnologias de melhor esforço. A qualidade do reconhecimento depende da entrada: imagens nítidas e bem iluminadas com fontes padrão convertem muito melhor do que fotos borradas, fontes incomuns ou escrita à mão, e layouts complexos podem não sobreviver perfeitamente à conversão. Não garantimos que qualquer extração ou conversão seja completa ou livre de erros." },
        { p: "Sempre revise o resultado antes de usá-lo para qualquer coisa que importe — e não o use como única base para decisões legais, médicas, financeiras ou de segurança. Números, nomes e datas merecem uma segunda olhada; um dígito mal lido é fácil de passar despercebido e caro de enviar." },
      ] },
      { h: "4. Uso aceitável", blocks: [
        { ul: [
          { t: "Não use as ferramentas para infringir direitos autorais, privacidade ou outros direitos de ninguém." },
          { t: "Não use as ferramentas para processar conteúdo ilegal na sua jurisdição." },
          { t: "Não tente interromper o site, contornar seus limites ou martelá-lo com tráfego automatizado que degrade o serviço para os outros." },
          { t: "Não apresente o resultado convertido como um documento original quando isso enganaria alguém." },
        ] },
      ] },
      { h: "5. Contas", blocks: [
        { p: "A maioria das ferramentas funciona sem conta. Existem contas opcionais para extras como o histórico de conversões. Se você criar uma, mantenha seus dados de login só para você e avise-nos no endereço de contato abaixo se achar que outra pessoa usou sua conta. Podemos suspender contas que abusem do serviço." },
      ] },
      { h: "6. O próprio site", blocks: [
        { p: "O design, o texto e a marca do site pertencem ao Advance ImageToText e seus licenciantes. Você pode criar links para nossas páginas livremente. As ferramentas gratuitas são fornecidas como estão: trabalhamos para mantê-las disponíveis e precisas, mas podemos adicionar, alterar ou retirar recursos, e o serviço pode ficar ocasionalmente indisponível — por manutenção, problemas de hospedagem ou motivos fora do nosso controle." },
      ] },
      { h: "7. Responsabilidade", blocks: [
        { p: "Na medida em que a lei permite, não somos responsáveis por perdas decorrentes do uso das ferramentas ou do seu resultado — incluindo perdas causadas por erros de conversão que você não verificou. Nada nestes termos remove a responsabilidade que legalmente não pode ser removida." },
      ] },
      { h: "8. Alterações nestes termos", blocks: [
        { p: "Podemos atualizar estes termos quando o serviço mudar. A versão nesta página é a que se aplica, e a data de última atualização no topo sempre mostrará quando ela mudou. Continuar usando o site após uma atualização significa que você aceita a nova versão." },
      ] },
      { h: "9. Contato", blocks: [
        { parts: [
          { t: "Dúvidas sobre estes termos? Envie um e-mail para " },
          { t: "support@advimagetotext.com", mail: true },
          { t: ". Para saber como tratamos os dados, veja nossa " },
          { t: "Política de privacidade", to: "/privacy" },
          { t: "." },
        ] },
      ] },
    ],
  },
  ru: {
    metaTitle: "Условия использования | Advance ImageToText",
    metaDescription: "Условия использования Advance ImageToText: бесплатные инструменты OCR и конвертации файлов в браузере.",
    ogTitle: "Условия использования | Advance ImageToText",
    ogDescription: "Условия простым языком для наших бесплатных инструментов OCR и файлов в браузере.",
    twTitle: "Условия использования | Advance ImageToText",
    twDescription: "Условия простым языком для наших бесплатных инструментов OCR и файлов в браузере.",
    crumbName: "Условия использования",
    h1: "Условия использования",
    intro: "Последнее обновление: 20 октября 2026 г. Короткая версия: инструменты бесплатны, ваши файлы остаются на вашем устройстве, и вы отвечаете за проверку результатов, прежде чем на них полагаться.",
    sections: [
      { h: "1. Что предлагает этот сайт", blocks: [
        { p: "Advance ImageToText (advimagetotext.com) предоставляет бесплатные онлайн-инструменты, которые работают в вашем веб-браузере: оптическое распознавание символов (OCR), извлекающее текст из изображений, переводчик изображений и набор конвертеров файлов для PDF, документов Word, электронных таблиц, изображений и кодов. Используя сайт, вы принимаете эти условия. Если вы с ними не согласны, пожалуйста, не используйте инструменты." },
      ] },
      { h: "2. Ваши файлы остаются вашими — и остаются локально", blocks: [
        { p: "Конвертеры и инструмент OCR обрабатывают файлы локально в вашем браузере. Файлы, которые вы открываете ими, не загружаются на наши серверы, поэтому мы не можем их видеть, хранить или претендовать на какие-либо права на них. Вы сохраняете все права, которые у вас уже есть на ваши файлы и на результат, который инструменты производят из них." },
        { p: "Поскольку обработка локальна, конвертируйте только документы, которые вы имеете право использовать. Если документ принадлежит кому-то другому, именно вы отвечаете за то, чтобы убедиться, что вам разрешено его копировать, конвертировать или делиться им." },
      ] },
      { h: "3. Точность: проверяйте важные результаты сами", blocks: [
        { p: "OCR и конвертация файлов — технологии «по мере возможностей». Качество распознавания зависит от ввода: чёткие, хорошо освещённые изображения со стандартными шрифтами конвертируются намного лучше, чем размытые фотографии, необычные шрифты или рукописный текст, а сложные макеты могут не пережить конвертацию идеально. Мы не гарантируем, что какое-либо извлечение или конвертация будет полным или безошибочным." },
        { p: "Всегда проверяйте результат, прежде чем использовать его для чего-либо важного, — и не полагайтесь на него как на единственную основу для юридических, медицинских, финансовых решений или решений о безопасности. Числа, имена и даты заслуживают второго взгляда; неправильно прочитанную цифру легко пропустить, а отправить — дорого." },
      ] },
      { h: "4. Допустимое использование", blocks: [
        { ul: [
          { t: "Не используйте инструменты для нарушения чьих-либо авторских прав, конфиденциальности или иных прав." },
          { t: "Не используйте инструменты для обработки контента, незаконного в вашей юрисдикции." },
          { t: "Не пытайтесь нарушить работу сайта, обойти его ограничения или заваливать его автоматизированным трафиком, ухудшающим сервис для других." },
          { t: "Не выдавайте конвертированный результат за оригинальный документ там, где это ввело бы кого-то в заблуждение." },
        ] },
      ] },
      { h: "5. Учётные записи", blocks: [
        { p: "Большинство инструментов работает без учётной записи. Дополнительные учётные записи существуют для таких возможностей, как история конвертаций. Если вы создадите одну, держите данные для входа при себе и сообщите нам по контактному адресу ниже, если считаете, что кто-то другой использовал вашу учётную запись. Мы можем приостанавливать учётные записи, злоупотребляющие сервисом." },
      ] },
      { h: "6. Сам сайт", blocks: [
        { p: "Дизайн, текст и брендинг сайта принадлежат Advance ImageToText и его лицензиарам. Вы можете свободно ссылаться на наши страницы. Бесплатные инструменты предоставляются «как есть»: мы работаем над тем, чтобы они оставались доступными и точными, но мы можем добавлять, изменять или убирать функции, а сервис может иногда быть недоступен — из-за обслуживания, проблем хостинга или причин вне нашего контроля." },
      ] },
      { h: "7. Ответственность", blocks: [
        { p: "В той мере, в какой это позволяет закон, мы не несём ответственности за убытки, возникающие от использования инструментов или их результата, — включая убытки, вызванные ошибками конвертации, которые вы не проверили. Ничто в этих условиях не снимает ответственность, которая не может быть снята по закону." },
      ] },
      { h: "8. Изменения в этих условиях", blocks: [
        { p: "Мы можем обновлять эти условия, когда сервис меняется. Применяется версия на этой странице, а дата последнего обновления вверху всегда будет показывать, когда она изменилась. Продолжение использования сайта после обновления означает, что вы принимаете новую версию." },
      ] },
      { h: "9. Контакты", blocks: [
        { parts: [
          { t: "Вопросы об этих условиях? Напишите нам на " },
          { t: "support@advimagetotext.com", mail: true },
          { t: ". О том, как мы обрабатываем данные, смотрите нашу " },
          { t: "Политику конфиденциальности", to: "/privacy" },
          { t: "." },
        ] },
      ] },
    ],
  },
};
