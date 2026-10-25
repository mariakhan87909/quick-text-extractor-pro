import React from 'react';
import { Helmet } from 'react-helmet-async';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import RelatedLinks from '@/components/RelatedLinks';
import ImageToTextExtractor from '@/components/ImageToTextExtractor';
import { FileText, Zap, Shield, Globe, Download, Smartphone, Building, Newspaper, DollarSign, GraduationCap, Heart, MapPin } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const IndexFR = () => {
  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Convertisseur Image en Texte Gratuit - Outil OCR IA | Advance ImagetoText</title>
        <meta name="description" content="Extrayez du texte des images avec notre outil OCR gratuit alimenté par l'IA. Convertissez des photos JPG, PNG en texte éditable. Rapide, précis, sécurisé." />
        
        <meta property="og:locale" content="fr_FR" />
        <meta property="og:title" content="Convertisseur Image en Texte Gratuit - Outil OCR IA" />
        <meta property="og:description" content="Extrayez du texte des images instantanément avec notre outil OCR gratuit alimenté par l'IA." />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />

        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": [
              { "@type": "Question", "name": "Qu'est-ce qu'un convertisseur image en texte ?", "acceptedAnswer": { "@type": "Answer", "text": "Un convertisseur image en texte est un outil OCR en ligne gratuit qui extrait le texte des images JPG, PNG, GIF et documents numérisés, le convertissant en texte éditable. Il utilise la technologie IA pour reconnaître le texte imprimé et manuscrit dans plus de 100 langues." } },
              { "@type": "Question", "name": "Comment extraire du texte d'une image gratuitement ?", "acceptedAnswer": { "@type": "Answer", "text": "Allez sur advimagetotext.com/fr, téléchargez votre image par glisser-déposer ou en cliquant, l'IA extrait automatiquement le texte, puis copiez ou téléchargez le résultat. Aucune inscription requise." } },
              { "@type": "Question", "name": "Le convertisseur image en texte est-il sécurisé ?", "acceptedAnswer": { "@type": "Answer", "text": "Oui, toutes les images sont traitées localement dans votre navigateur. Elles ne sont jamais téléchargées sur des serveurs, garantissant 100% de confidentialité et de sécurité." } }
            ]
          })}
        </script>
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": "Advance ImageToText",
            "url": "https://www.advimagetotext.com/fr",
            "applicationCategory": "UtilityApplication",
            "operatingSystem": "Web Browser",
            "inLanguage": "fr",
            "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }
          })}
        </script>
      </Helmet>
      <Header />

      <main>
        <section className="container mx-auto px-2 sm:px-4 py-2 sm:py-4 lg:py-8">
          <div className="text-center mb-4 lg:mb-12">
            <h1 className="text-2xl sm:text-4xl font-bold text-foreground mb-4 lg:mb-6 px-2 md:text-4xl">
              <span>Image vers Texte</span> Extracteur
            </h1>
            <p className="hidden lg:block text-sm sm:text-xl text-muted-foreground max-w-3xl mx-auto mb-6 sm:mb-8 px-4 hero-description">
              Extrayez du texte à partir d'images, de documents et de photos avec notre technologie OCR alimentée par l'IA. 
              Reconnaissance de texte rapide, précise et sécurisée pour tous vos besoins.
            </p>
          </div>
          <ImageToTextExtractor />
        </section>

        <section className="py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="max-w-4xl mx-auto px-2 sm:px-0">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-4 sm:mb-6">
                Qu'est-ce qu'un convertisseur image en texte?
              </h2>
              <div className="space-y-3 sm:space-y-4 text-sm sm:text-lg text-muted-foreground">
                <p>
                  Un Convertisseur Image en Texte est un outil OCR en ligne <span className="text-primary">(Reconnaissance Optique de Caractères)</span> qui extrait
                  le texte des images et le convertit en texte éditable. Cela signifie que vous pouvez facilement copier, coller et
                  modifier le texte des images, telles que les JPG et PNG, sans avoir à taper manuellement.
                </p>
                <p>
                  Fini les jours de saisie manuelle fastidieuse. 😴
                </p>
                <p>
                  Notre Convertisseur Image en Texte avancé utilise une technologie OCR de pointe pour extraire
                  rapidement et avec précision le texte des images, vous faisant gagner du temps et des efforts. 🤩
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-muted/30 py-8 sm:py-16">
          <div className="container mx-auto px-2 sm:px-4">
            <div className="text-center mb-8 sm:mb-12">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-3 sm:mb-4 px-2">
                Qui peut utiliser notre convertisseur d'image en texte?
              </h2>
              <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                Entreprises, établissements d'enseignement, professionnels de la saisie de données peuvent convertir des images en texte 10 fois plus vite
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8 max-w-6xl mx-auto">
              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <Building className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Automatisation d'entreprise</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Notre convertisseur d'image en texte améliore l'automatisation des entreprises en transformant les documents en données éditables et consultables.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <Newspaper className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Médias de presse</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Dites adieu à la transcription manuelle! Convertissez rapidement articles imprimés, images et coupures en texte numérique.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <DollarSign className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Secteur financier</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Les professionnels de la finance peuvent automatiser la tâche de saisie de données la plus chronophage avec notre extracteur de texte.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <GraduationCap className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Éducation</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Ce convertisseur de photo en texte est essentiel pour les étudiants, les instructeurs et les chercheurs.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <Heart className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Secteur de la santé</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Des dossiers médicaux aux formulaires d'assurance, notre extracteur OCR vous permet de numériser les données des patients.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mb-3 sm:mb-4">
                    <MapPin className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Voyageurs</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Notre outil de conversion photo en texte est un compagnon précieux pour les voyageurs, extrayant le texte des images en déplacement.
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
                Pourquoi choisir notre outil OCR?
              </h2>
              <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                Alimenté par des algorithmes d'IA avancés pour une précision d'extraction de texte supérieure
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8">
              <Card>
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <Zap className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">Ultra Rapide</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Extrayez du texte des images en quelques secondes avec notre pipeline de traitement IA optimisé.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <FileText className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">Haute Précision</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Technologie OCR avancée garantissant une reconnaissance précise du texte à partir d'images complexes.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <Shield className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">Sécurisé et Privé</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Vos images sont traitées localement et ne sont jamais stockées sur nos serveurs.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <Globe className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">Multi-Langue</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Prend en charge l'extraction de texte dans plusieurs langues et jeux de caractères.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <Download className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">Options d'Export</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Téléchargez le texte extrait en fichiers TXT ou copiez directement dans le presse-papiers.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 sm:p-6 text-center">
                  <div className="bg-primary/10 rounded-full w-12 h-12 sm:w-16 sm:h-16 flex items-center justify-center mx-auto mb-3 sm:mb-4">
                    <Smartphone className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">Compatible Mobile</h3>
                  <p className="text-sm sm:text-base text-muted-foreground">
                    Fonctionne parfaitement sur tous les appareils: ordinateur, tablette et mobile.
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
                Comment ça Fonctionne
              </h2>
              <p className="text-sm sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
                Processus simple en 3 étapes pour extraire le texte de n'importe quelle image
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 max-w-4xl mx-auto">
              <div className="text-center px-4">
                <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">
                  1
                </div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">Télécharger l'Image</h3>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Téléchargez votre image en glissant-déposant ou en cliquant pour parcourir les fichiers.
                </p>
              </div>

              <div className="text-center px-4">
                <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">
                  2
                </div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">Traitement IA</h3>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Nos algorithmes d'IA avancés analysent et extraient le texte de votre image.
                </p>
              </div>

              <div className="text-center px-4">
                <div className="bg-primary text-primary-foreground rounded-full w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center mx-auto mb-3 sm:mb-4 text-lg sm:text-xl font-bold">
                  3
                </div>
                <h3 className="text-lg sm:text-xl font-semibold mb-2">Obtenir les Résultats</h3>
                <p className="text-sm sm:text-base text-muted-foreground">
                  Copiez le texte extrait ou téléchargez-le dans votre format préféré.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <RelatedLinks currentPath='/' locale="fr" />
      <Footer />
    </div>
  );
};

export default IndexFR;
