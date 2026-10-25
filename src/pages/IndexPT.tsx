import React from 'react';
import { Helmet } from 'react-helmet-async';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import RelatedLinks from '@/components/RelatedLinks';
import ImageToTextExtractor from '@/components/ImageToTextExtractor';
import { FileText, Zap, Shield, Globe, Download, Smartphone, Building, Newspaper, DollarSign, GraduationCap, Heart, MapPin } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const IndexPT = () => {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Conversor de Imagem para Texto Grátis - Ferramenta OCR com IA | Advance ImagetoText</title>
        <meta name="description" content="Extraia texto de imagens com nossa ferramenta OCR gratuita com IA. Converta fotos JPG, PNG em texto editável. Rápido, preciso, seguro. Sem cadastro." />
        
        <meta property="og:locale" content="pt_BR" />
        <meta property="og:title" content="Conversor de Imagem para Texto Grátis - Ferramenta OCR com IA" />
        <meta property="og:description" content="Extraia texto de imagens instantaneamente com nossa ferramenta OCR gratuita com IA." />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />

        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              { "@type": "Question", "name": "O que é um conversor de imagem para texto?", "acceptedAnswer": { "@type": "Answer", "text": "Um conversor de imagem para texto é uma ferramenta OCR online gratuita que extrai texto de imagens JPG, PNG, GIF e documentos digitalizados, convertendo-o em texto editável. Usa tecnologia IA para reconhecer texto impresso e manuscrito em mais de 100 idiomas." } },
              { "@type": "Question", "name": "Como extrair texto de uma imagem gratuitamente?", "acceptedAnswer": { "@type": "Answer", "text": "Acesse advimagetotext.com/pt, faça upload da imagem arrastando ou clicando, a IA extrai o texto automaticamente, depois copie ou baixe o resultado. Sem necessidade de cadastro." } },
              { "@type": "Question", "name": "O conversor de imagem para texto é seguro?", "acceptedAnswer": { "@type": "Answer", "text": "Sim, todas as imagens são processadas localmente no seu navegador. Nunca são enviadas para servidores, garantindo 100% de privacidade e segurança." } }
            ]
          })}
        </script>
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": "Advance ImageToText",
            "url": "https://www.advimagetotext.com/pt",
            "applicationCategory": "UtilityApplication",
            "operatingSystem": "Web Browser",
            "inLanguage": "pt",
            "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }
          })}
        </script>
      </Helmet>
      <Header />
      
      <main>
        <section className="container mx-auto px-2 sm:px-4 py-2 sm:py-4 lg:py-8">
          <div className="text-center mb-4 lg:mb-12">
            <h1 className="text-2xl sm:text-4xl font-bold text-foreground mb-4 lg:mb-6 px-2 md:text-4xl">
              Extrator Avançado de <span>Imagem para Texto</span>
            </h1>
            <p className="hidden lg:block text-sm sm:text-xl text-muted-foreground max-w-3xl mx-auto mb-6 sm:mb-8 px-4 hero-description">
              Extraia texto de imagens, documentos e fotos com nossa tecnologia OCR alimentada por IA. 
              Reconhecimento de texto rápido, preciso e seguro para todas as suas necessidades.
            </p>
          </div>
          <ImageToTextExtractor />
        </section>

        <section className="py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="max-w-4xl mx-auto px-2 sm:px-0">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-4 sm:mb-6">
                O que é um conversor de imagem para texto?
              </h2>
              <div className="space-y-3 sm:space-y-4 text-sm sm:text-lg text-muted-foreground">
                <p>
                  Um Conversor de Imagem para Texto é uma ferramenta OCR online <span className="text-primary">(Reconhecimento Óptico de Caracteres)</span> que extrai
                  texto de imagens e o converte em texto editável. Isso significa que você pode facilmente copiar, colar e
                  editar texto de imagens, como JPGs e PNGs, sem a necessidade de digitação manual.
                </p>
                <p>
                  Adeus aos dias de digitação manual tediosa. 😴
                </p>
                <p>
                  Nosso avançado Conversor de Imagem para Texto usa tecnologia OCR de última geração para extrair
                  texto de imagens de forma rápida e precisa, economizando seu tempo e esforço. 🤩
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-muted/30 py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3 sm:mb-4 px-2">
                Quem pode usar nosso conversor de imagem para texto?
              </h2>
              <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                Empresas, instituições educacionais, profissionais de entrada de dados podem converter imagem em texto 10 vezes mais rápido
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8 max-w-6xl mx-auto">
              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <Building className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Automação empresarial</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Nosso conversor de imagem para texto melhora a automação empresarial transformando documentos em dados editáveis e pesquisáveis.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <Newspaper className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Mídia jornalística</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Adeus à transcrição manual! Converta rapidamente artigos impressos, imagens e recortes em texto digital.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <DollarSign className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Setor financeiro</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Profissionais financeiros podem automatizar a tarefa de entrada de dados mais demorada usando nosso extrator de texto.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <GraduationCap className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Educação</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Este conversor de foto para texto é essencial para estudantes, instrutores e pesquisadores.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <Heart className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Setor de saúde</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    De prontuários médicos a formulários de seguro, nosso extrator OCR permite digitalizar dados de pacientes.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <MapPin className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Viajantes</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Nossa ferramenta de foto para texto é um companheiro valioso para viajantes, extraindo texto de imagens em movimento.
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
                Por que escolher nossa ferramenta OCR?
              </h2>
              <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                Alimentada por algoritmos avançados de IA para precisão superior na extração de texto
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
                    Extraia texto de imagens em segundos com nosso pipeline de processamento de IA otimizado.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <FileText className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">Alta Precisão</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Tecnologia OCR avançada garante reconhecimento preciso de texto em imagens complexas.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <Shield className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">Seguro e Privado</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Suas imagens são processadas localmente e nunca são armazenadas em nossos servidores.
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
                    Suporta extração de texto em vários idiomas e conjuntos de caracteres.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <Download className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">Opções de Exportação</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Baixe texto extraído como arquivos TXT ou copie diretamente para a área de transferência.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <Smartphone className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">Compatível com Mobile</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Funciona perfeitamente em todos os dispositivos: desktop, tablet e celular.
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
                Como Funciona
              </h2>
              <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                Processo simples de 3 passos para extrair texto de qualquer imagem
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 max-w-4xl mx-auto">
              <div className="text-center px-4">
                <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">
                  1
                </div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">Carregar Imagem</h3>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Carregue sua imagem arrastando e soltando ou clicando para procurar arquivos.
                </p>
              </div>

              <div className="text-center px-4">
                <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">
                  2
                </div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">Processamento IA</h3>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Nossos algoritmos avançados de IA analisam e extraem texto de sua imagem.
                </p>
              </div>

              <div className="text-center px-4">
                <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">
                  3
                </div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">Obter Resultados</h3>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Copie o texto extraído ou baixe-o no formato de sua preferência.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <RelatedLinks currentPath='/' locale="pt" />
      <Footer />
    </div>
  );
};

export default IndexPT;
