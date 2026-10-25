import React from 'react';
import { Helmet } from 'react-helmet-async';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import RelatedLinks from '@/components/RelatedLinks';
import ImageToTextExtractor from '@/components/ImageToTextExtractor';
import { FileText, Zap, Shield, Globe, Download, Smartphone, Building, Newspaper, DollarSign, GraduationCap, Heart, MapPin } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const IndexRU = () => {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Бесплатный Конвертер Изображения в Текст - Инструмент OCR с ИИ | Advance ImagetoText</title>
        <meta name="description" content="Извлекайте текст из изображений с помощью бесплатного OCR на базе ИИ. Конвертируйте фото JPG, PNG в редактируемый текст. Быстро, точно, безопасно." />
        
        <meta property="og:locale" content="ru_RU" />
        <meta property="og:title" content="Бесплатный Конвертер Изображения в Текст - Инструмент OCR с ИИ" />
        <meta property="og:description" content="Мгновенно извлекайте текст из изображений с помощью нашего бесплатного OCR инструмента на базе ИИ." />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />

        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              { "@type": "Question", "name": "Что такое конвертер изображения в текст?", "acceptedAnswer": { "@type": "Answer", "text": "Конвертер изображения в текст — это бесплатный онлайн OCR инструмент, который извлекает текст из изображений JPG, PNG, GIF и сканированных документов, преобразуя его в редактируемый текст. Используется технология ИИ для распознавания печатного и рукописного текста на 100+ языках." } },
              { "@type": "Question", "name": "Как бесплатно извлечь текст из изображения?", "acceptedAnswer": { "@type": "Answer", "text": "Перейдите на advimagetotext.com/ru, загрузите изображение перетаскиванием или нажатием кнопки, ИИ автоматически извлечет текст, затем скопируйте или скачайте результат. Регистрация не требуется." } },
              { "@type": "Question", "name": "Безопасен ли конвертер изображения в текст?", "acceptedAnswer": { "@type": "Answer", "text": "Да, все изображения обрабатываются локально в вашем браузере. Они никогда не загружаются на серверы, что обеспечивает 100% конфиденциальность и безопасность." } }
            ]
          })}
        </script>
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": "Advance ImageToText",
            "url": "https://www.advimagetotext.com/ru",
            "applicationCategory": "UtilityApplication",
            "operatingSystem": "Web Browser",
            "inLanguage": "ru",
            "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }
          })}
        </script>
      </Helmet>
      <Header />
      
      <main>
        <section className="container mx-auto px-2 sm:px-4 py-2 sm:py-4 lg:py-8">
          <div className="text-center mb-4 lg:mb-12">
            <h1 className="text-2xl sm:text-4xl font-bold text-foreground mb-4 lg:mb-6 px-2 md:text-4xl">
              Продвинутый Экстрактор <span>Изображения в Текст</span>
            </h1>
            <p className="hidden lg:block text-sm sm:text-xl text-muted-foreground max-w-3xl mx-auto mb-6 sm:mb-8 px-4 hero-description">
              Извлекайте текст из изображений, документов и фотографий с помощью нашей технологии OCR на базе ИИ. 
              Быстрое, точное и безопасное распознавание текста для всех ваших нужд.
            </p>
          </div>
          <ImageToTextExtractor />
        </section>

        <section className="py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="max-w-4xl mx-auto px-2 sm:px-0">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-4 sm:mb-6">
                Что такое конвертер изображения в текст?
              </h2>
              <div className="space-y-3 sm:space-y-4 text-sm sm:text-lg text-muted-foreground">
                <p>
                  Конвертер Изображения в Текст — это онлайн OCR инструмент <span className="text-primary">(Оптическое Распознавание Символов)</span>, который извлекает
                  текст из изображений и преобразует его в редактируемый текст. Это означает, что вы можете легко копировать, вставлять и
                  редактировать текст из изображений, таких как JPG и PNG, без необходимости ручного ввода.
                </p>
                <p>
                  Прощай, утомительный ручной ввод текста. 😴
                </p>
                <p>
                  Наш продвинутый Конвертер Изображения в Текст использует передовую технологию OCR для быстрого и
                  точного извлечения текста из изображений, экономя ваше время и усилия. 🤩
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-muted/30 py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3 sm:mb-4 px-2">
                Кто может использовать наш конвертер изображения в текст?
              </h2>
              <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                Бизнес, образовательные учреждения, специалисты по вводу данных могут конвертировать изображения в текст в 10 раз быстрее
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8 max-w-6xl mx-auto">
              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <Building className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Автоматизация бизнеса</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Наш конвертер изображения в текст улучшает автоматизацию бизнеса, преобразуя документы в редактируемые и поисковые данные.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <Newspaper className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Средства массовой информации</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Прощайте, ручная транскрипция! Быстро конвертируйте печатные статьи, изображения и вырезки в цифровой текст.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <DollarSign className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Финансовый сектор</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Финансовые специалисты могут автоматизировать самую трудоемкую задачу ввода данных с помощью нашего экстрактора текста.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <GraduationCap className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Образование</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Этот конвертер фото в текст необходим для студентов, преподавателей и исследователей.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <Heart className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Здравоохранение</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    От медицинских карт до страховых форм — наш OCR экстрактор позволяет оцифровывать данные пациентов.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <MapPin className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Путешественники</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Наш инструмент преобразования фото в текст — ценный помощник для путешественников, извлекающий текст из изображений на ходу.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section className="py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3 sm:mb-4 px-2">
                Почему выбирают наш OCR инструмент?
              </h2>
              <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                Работает на продвинутых алгоритмах ИИ для превосходной точности извлечения текста
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8">
              <Card>
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <Zap className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">Молниеносно Быстро</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Извлекайте текст из изображений за секунды с помощью нашего оптимизированного конвейера обработки ИИ.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <FileText className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">Высокая Точность</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Продвинутая технология OCR обеспечивает точное распознавание текста из сложных изображений.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <Shield className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">Безопасно и Конфиденциально</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Ваши изображения обрабатываются локально и никогда не хранятся на наших серверах.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <Globe className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">Многоязычность</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Поддерживает извлечение текста на нескольких языках и наборах символов.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <Download className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">Опции Экспорта</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Скачивайте извлеченный текст в файлах TXT или копируйте напрямую в буфер обмена.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <Smartphone className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">Мобильная Версия</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Отлично работает на всех устройствах — компьютер, планшет и мобильный телефон.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section className="bg-muted/30 py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3 sm:mb-4 px-2">
                Как Это Работает
              </h2>
              <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                Простой 3-шаговый процесс для извлечения текста из любого изображения
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 max-w-4xl mx-auto">
              <div className="text-center px-4">
                <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">
                  1
                </div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">Загрузите Изображение</h3>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Загрузите изображение перетаскиванием или нажатием для просмотра файлов.
                </p>
              </div>

              <div className="text-center px-4">
                <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">
                  2
                </div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">Обработка ИИ</h3>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Наши продвинутые алгоритмы ИИ анализируют и извлекают текст из вашего изображения.
                </p>
              </div>

              <div className="text-center px-4">
                <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">
                  3
                </div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">Получите Результаты</h3>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Скопируйте извлеченный текст или скачайте его в предпочитаемом формате.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <RelatedLinks currentPath='/' locale="ru" />
      <Footer />
    </div>
  );
};

export default IndexRU;
