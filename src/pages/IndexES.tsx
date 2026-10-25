import React from 'react';
import { Helmet } from 'react-helmet-async';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import RelatedLinks from '@/components/RelatedLinks';
import ImageToTextExtractor from '@/components/ImageToTextExtractor';
import { FileText, Zap, Shield, Globe, Download, Smartphone, Building, Newspaper, DollarSign, GraduationCap, Heart, MapPin } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
const IndexES = () => {
  return <div className="min-h-screen bg-background">
      <Helmet>
        <title>Convertidor de Imagen a Texto Gratis - Herramienta OCR con IA | Advance ImagetoText</title>
        <meta name="description" content="Extrae texto de imágenes con nuestra herramienta OCR gratuita con IA. Convierte fotos JPG, PNG a texto editable. Rápido, preciso, seguro. Sin registro." />
        
        <meta property="og:locale" content="es_ES" />
        <meta property="og:title" content="Convertidor de Imagen a Texto Gratis - Herramienta OCR con IA" />
        <meta property="og:description" content="Extrae texto de imágenes instantáneamente con nuestra herramienta OCR gratuita con IA." />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />

        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              { "@type": "Question", "name": "¿Qué es un convertidor de imagen a texto?", "acceptedAnswer": { "@type": "Answer", "text": "Un convertidor de imagen a texto es una herramienta OCR en línea gratuita que extrae texto de imágenes JPG, PNG, GIF y documentos escaneados, convirtiéndolo en texto editable. Usa tecnología IA para reconocer texto impreso y manuscrito en más de 100 idiomas." } },
              { "@type": "Question", "name": "¿Cómo extraer texto de una imagen gratis?", "acceptedAnswer": { "@type": "Answer", "text": "Ve a advimagetotext.com/es, sube tu imagen arrastrándola o haciendo clic, la IA extrae automáticamente el texto, luego copia o descarga el resultado. No requiere registro." } },
              { "@type": "Question", "name": "¿Es seguro el convertidor de imagen a texto?", "acceptedAnswer": { "@type": "Answer", "text": "Sí, todas las imágenes se procesan localmente en tu navegador. Nunca se suben a servidores, lo que garantiza 100% de privacidad y seguridad." } }
            ]
          })}
        </script>
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": "Advance ImageToText",
            "url": "https://www.advimagetotext.com/es",
            "applicationCategory": "UtilityApplication",
            "operatingSystem": "Web Browser",
            "inLanguage": "es",
            "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }
          })}
        </script>
      </Helmet>
      <Header />
      
      <main>
        <section className="container mx-auto px-2 sm:px-4 py-2 sm:py-4 lg:py-8">
          <div className="text-center mb-4 lg:mb-12">
            <h1 className="text-2xl sm:text-4xl font-bold text-foreground mb-4 lg:mb-6 px-2 md:text-4xl">Extractor de Imagen a Texto<span>Imagen a Texto</span>
            </h1>
            <p className="hidden lg:block text-sm sm:text-xl text-muted-foreground max-w-3xl mx-auto mb-6 sm:mb-8 px-4 hero-description">
              Extrae texto de imágenes, documentos y fotos con nuestra tecnología OCR impulsada por IA. 
              Reconocimiento de texto rápido, preciso y seguro para todas tus necesidades.
            </p>
          </div>
          <ImageToTextExtractor />
        </section>

        <section className="py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="max-w-4xl mx-auto px-2 sm:px-0">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-4 sm:mb-6">
                ¿Qué es un convertidor de imagen a texto?
              </h2>
              <div className="space-y-3 sm:space-y-4 text-sm sm:text-lg text-muted-foreground">
                <p>
                  Un Convertidor de Imagen a Texto es una herramienta OCR en línea <span className="text-primary">(Reconocimiento Óptico de Caracteres)</span> que extrae
                  texto de imágenes y lo convierte en texto editable. Esto significa que puedes copiar, pegar y
                  editar fácilmente el texto de imágenes, como JPG y PNG, sin la molestia de escribir manualmente.
                </p>
                <p>
                  Adiós a los días de tedioso ingreso manual de texto. 😴
                </p>
                <p>
                  Nuestro avanzado Convertidor de Imagen a Texto utiliza tecnología OCR de última generación para extraer
                  texto de imágenes de forma rápida y precisa, ahorrándote tiempo y esfuerzo. 🤩
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-muted/30 py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3 sm:mb-4 px-2">
                ¿Quién puede usar nuestro convertidor de imagen a texto?
              </h2>
              <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                Empresas, instituciones educativas, profesionales de entrada de datos, pueden convertir imagen a texto 10 veces más rápido
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8 max-w-6xl mx-auto">
              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <Building className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Automatización empresarial</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Nuestro convertidor de imagen a texto mejora la automatización empresarial transformando documentos en datos editables y buscables.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <Newspaper className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Medios periodísticos</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    ¡Adiós a la transcripción manual! Convierte artículos impresos, imágenes y recortes en texto digital rápidamente.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <DollarSign className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Sector financiero</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Los profesionales financieros pueden automatizar la tarea de entrada de datos más laboriosa usando nuestro extractor de texto.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <GraduationCap className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Educación</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Este convertidor de foto a texto es esencial para estudiantes, instructores e investigadores.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <Heart className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Sector salud</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Desde registros médicos hasta formularios de seguros, nuestro extractor OCR te permite digitalizar datos de pacientes.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <MapPin className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Viajeros</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Nuestra herramienta de foto a texto es un compañero valioso para viajeros, extrayendo texto de imágenes en movimiento.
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
                ¿Por qué elegir nuestra herramienta OCR?
              </h2>
              <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                Impulsada por algoritmos avanzados de IA para una precisión superior en la extracción de texto
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8">
              <Card>
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <Zap className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">Ultra Rápido</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Extrae texto de imágenes en segundos con nuestro pipeline de procesamiento IA optimizado.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <FileText className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">Alta Precisión</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Tecnología OCR avanzada que garantiza un reconocimiento preciso de texto en imágenes complejas.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <Shield className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">Seguro y Privado</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Tus imágenes se procesan localmente y nunca se almacenan en nuestros servidores.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <Globe className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">Multi-Idioma</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Soporta extracción de texto en múltiples idiomas y conjuntos de caracteres.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <Download className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">Opciones de Exportación</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Descarga texto extraído como archivos TXT o copia directamente al portapapeles.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <Smartphone className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">Compatible con Móviles</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Funciona perfectamente en todos los dispositivos: escritorio, tableta y móvil.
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
                Cómo Funciona
              </h2>
              <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                Proceso simple de 3 pasos para extraer texto de cualquier imagen
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 max-w-4xl mx-auto">
              <div className="text-center px-4">
                <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">
                  1
                </div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">Subir Imagen</h3>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Sube tu imagen arrastrando y soltando o haciendo clic para explorar archivos.
                </p>
              </div>

              <div className="text-center px-4">
                <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">
                  2
                </div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">Procesamiento IA</h3>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Nuestros algoritmos avanzados de IA analizan y extraen texto de tu imagen.
                </p>
              </div>

              <div className="text-center px-4">
                <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">
                  3
                </div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">Obtener Resultados</h3>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Copia el texto extraído o descárgalo en tu formato preferido.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <RelatedLinks currentPath='/' locale="es" />
      <Footer />
    </div>;
};
export default IndexES;