
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { HelmetProvider } from "react-helmet-async";
import Index from "./pages/Index";
import IndexES from "./pages/IndexES";
import IndexFR from "./pages/IndexFR";
import IndexRU from "./pages/IndexRU";
import IndexPT from "./pages/IndexPT";
import Features from "./pages/Features";
import About from "./pages/About";
import Privacy from "./pages/Privacy";
import Contact from "./pages/Contact";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import SlugAliasPage from "./pages/SlugAliasPage";
import BulkImageToText from './pages/BulkImageToText';
import Account from "./pages/Account";
import PdfToText from "./pages/PdfToText";
import Terms from "./pages/Terms";
import ImageTranslator from "./pages/ImageTranslator";
import JpgToWord from "./pages/JpgToWord";
import PdfToJpg from "./pages/PdfToJpg";
import MergePdf from "./pages/MergePdf";
import PdfToHtml from "./pages/PdfToHtml";
import HtmlToPdf from "./pages/HtmlToPdf";
import PdfToExcel from "./pages/PdfToExcel";
import PdfToCsv from "./pages/PdfToCsv";
import WordToPdf from "./pages/WordToPdf";
import WordToJpg from "./pages/WordToJpg";
import WordToExcel from "./pages/WordToExcel";
import PptToPdf from "./pages/PptToPdf";
import JpgToExcel from "./pages/JpgToExcel";
import ExcelToJpg from "./pages/ExcelToJpg";
import ExcelToCsv from "./pages/ExcelToCsv";
import CsvToExcel from "./pages/CsvToExcel";
import ExcelToPdf from "./pages/ExcelToPdf";
import TextToPdf from "./pages/TextToPdf";
import TextToWord from "./pages/TextToWord";
import InvertImage from "./pages/InvertImage";
import TextToImage from "./pages/TextToImage";
import QrCodeGenerator from "./pages/QrCodeGenerator";
import QrCodeScanner from "./pages/QrCodeScanner";
import BarcodeScanner from "./pages/BarcodeScanner";

import ExtractImagesFromPdf from "./pages/ExtractImagesFromPdf";
import ImageToPdf from "./pages/ImageToPdf";
import PdfToWord from "./pages/PdfToWord";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminPosts from "./pages/admin/AdminPosts";
import AdminPostEditor from "./pages/admin/AdminPostEditor";
import AdminCategories from "./pages/admin/AdminCategories";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminApis from "./pages/admin/AdminApis";
import AdminRedirects from "./pages/admin/AdminRedirects";
import AdminPages from "./pages/admin/AdminPages";
import AdminSeoAudit from "./pages/admin/AdminSeoAudit";
import AdminCodeInjection from "./pages/admin/AdminCodeInjection";
import AdminAds from "./pages/admin/AdminAds";
import AdminPricing from "./pages/admin/AdminPricing";
import CustomAdminRoute from "./components/CustomAdminRoute";
import PostLoginRedirect from "./components/PostLoginRedirect";
import GlobalPageSeo from "./components/GlobalPageSeo";
import CodeInjector from "./components/CodeInjector";
import AuthCallback from "./pages/AuthCallback";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <HelmetProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <PostLoginRedirect>
            <CodeInjector />
            <Routes>

              <Route path="/" element={<Index />} />
              <Route path="/es" element={<IndexES />} />
              <Route path="/fr" element={<IndexFR />} />
              <Route path="/ru" element={<IndexRU />} />
              <Route path="/pt" element={<IndexPT />} />
              <Route path="/features" element={<Features />} />
              <Route path="/es/caracteristicas" element={<Features locale="es" />} />
              <Route path="/fr/fonctionnalites" element={<Features locale="fr" />} />
              <Route path="/pt/recursos" element={<Features locale="pt" />} />
              <Route path="/ru/vozmozhnosti" element={<Features locale="ru" />} />
              <Route path="/about" element={<About />} />
              <Route path="/es/sobre-nosotros" element={<About locale="es" />} />
              <Route path="/fr/a-propos" element={<About locale="fr" />} />
              <Route path="/pt/sobre-nos" element={<About locale="pt" />} />
              <Route path="/ru/o-nas" element={<About locale="ru" />} />
              <Route path="/bulk-image-to-text" element={<BulkImageToText />} />
              <Route path="/es/imagenes-a-texto-masivo" element={<BulkImageToText locale="es" />} />
              <Route path="/fr/images-en-texte-en-masse" element={<BulkImageToText locale="fr" />} />
              <Route path="/pt/imagens-para-texto-em-massa" element={<BulkImageToText locale="pt" />} />
              <Route path="/ru/izobrazheniya-v-tekst-massovo" element={<BulkImageToText locale="ru" />} />
              <Route path="/pdf-to-text" element={<PdfToText />} />
              <Route path="/es/pdf-a-texto" element={<PdfToText locale="es" />} />
              <Route path="/fr/pdf-en-texte" element={<PdfToText locale="fr" />} />
              <Route path="/pt/pdf-para-texto" element={<PdfToText locale="pt" />} />
              <Route path="/ru/pdf-v-tekst" element={<PdfToText locale="ru" />} />
              
              <Route path="/pdf-to-image" element={<ExtractImagesFromPdf />} />
              <Route path="/es/pdf-a-imagen" element={<ExtractImagesFromPdf locale="es" />} />
              <Route path="/fr/pdf-en-image" element={<ExtractImagesFromPdf locale="fr" />} />
              <Route path="/pt/pdf-para-imagem" element={<ExtractImagesFromPdf locale="pt" />} />
              <Route path="/ru/pdf-v-izobrazhenie" element={<ExtractImagesFromPdf locale="ru" />} />
              <Route path="/image-to-pdf" element={<ImageToPdf />} />
              <Route path="/es/imagen-a-pdf" element={<ImageToPdf locale="es" />} />
              <Route path="/fr/image-en-pdf" element={<ImageToPdf locale="fr" />} />
              <Route path="/pt/imagem-para-pdf" element={<ImageToPdf locale="pt" />} />
              <Route path="/ru/izobrazhenie-v-pdf" element={<ImageToPdf locale="ru" />} />
              <Route path="/pdf-to-word" element={<PdfToWord />} />
              <Route path="/es/pdf-a-word" element={<PdfToWord locale="es" />} />
              <Route path="/fr/pdf-en-word" element={<PdfToWord locale="fr" />} />
              <Route path="/pt/pdf-para-word" element={<PdfToWord locale="pt" />} />
              <Route path="/ru/pdf-v-word" element={<PdfToWord locale="ru" />} />
              <Route path="/image-translator" element={<ImageTranslator />} />
              <Route path="/es/traductor-de-imagenes" element={<ImageTranslator locale="es" />} />
              <Route path="/fr/traducteur-d-image" element={<ImageTranslator locale="fr" />} />
              <Route path="/pt/tradutor-de-imagem" element={<ImageTranslator locale="pt" />} />
              <Route path="/ru/perevodchik-izobrazheniy" element={<ImageTranslator locale="ru" />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/es/terminos" element={<Terms locale="es" />} />
              <Route path="/fr/conditions" element={<Terms locale="fr" />} />
              <Route path="/pt/termos" element={<Terms locale="pt" />} />
              <Route path="/ru/usloviya" element={<Terms locale="ru" />} />
              <Route path="/jpg-to-word" element={<JpgToWord />} />
              <Route path="/es/jpg-a-word" element={<JpgToWord locale="es" />} />
              <Route path="/fr/jpg-en-word" element={<JpgToWord locale="fr" />} />
              <Route path="/pt/jpg-para-word" element={<JpgToWord locale="pt" />} />
              <Route path="/ru/jpg-v-word" element={<JpgToWord locale="ru" />} />
              <Route path="/text-to-pdf" element={<TextToPdf />} />
              <Route path="/es/texto-a-pdf" element={<TextToPdf locale="es" />} />
              <Route path="/fr/texte-en-pdf" element={<TextToPdf locale="fr" />} />
              <Route path="/pt/texto-para-pdf" element={<TextToPdf locale="pt" />} />
              <Route path="/ru/tekst-v-pdf" element={<TextToPdf locale="ru" />} />
              <Route path="/text-to-word" element={<TextToWord />} />
              <Route path="/es/texto-a-word" element={<TextToWord locale="es" />} />
              <Route path="/fr/texte-en-word" element={<TextToWord locale="fr" />} />
              <Route path="/pt/texto-para-word" element={<TextToWord locale="pt" />} />
              <Route path="/ru/tekst-v-word" element={<TextToWord locale="ru" />} />
              <Route path="/invert-image" element={<InvertImage />} />
              <Route path="/es/invertir-imagen" element={<InvertImage locale="es" />} />
              <Route path="/fr/inverser-image" element={<InvertImage locale="fr" />} />
              <Route path="/pt/inverter-imagem" element={<InvertImage locale="pt" />} />
              <Route path="/ru/invertirovat-izobrazhenie" element={<InvertImage locale="ru" />} />
              <Route path="/text-to-image" element={<TextToImage />} />
              <Route path="/es/texto-a-imagen" element={<TextToImage locale="es" />} />
              <Route path="/fr/texte-en-image" element={<TextToImage locale="fr" />} />
              <Route path="/pt/texto-para-imagem" element={<TextToImage locale="pt" />} />
              <Route path="/ru/tekst-v-izobrazhenie" element={<TextToImage locale="ru" />} />
              <Route path="/pdf-to-jpg" element={<PdfToJpg />} />
              <Route path="/es/pdf-a-jpg" element={<PdfToJpg locale="es" />} />
              <Route path="/fr/pdf-en-jpg" element={<PdfToJpg locale="fr" />} />
              <Route path="/pt/pdf-para-jpg" element={<PdfToJpg locale="pt" />} />
              <Route path="/ru/pdf-v-jpg" element={<PdfToJpg locale="ru" />} />
              <Route path="/merge-pdf" element={<MergePdf />} />
              <Route path="/es/unir-pdf" element={<MergePdf locale="es" />} />
              <Route path="/fr/fusionner-pdf" element={<MergePdf locale="fr" />} />
              <Route path="/pt/juntar-pdf" element={<MergePdf locale="pt" />} />
              <Route path="/ru/obedinit-pdf" element={<MergePdf locale="ru" />} />
              <Route path="/pdf-to-html" element={<PdfToHtml />} />
              <Route path="/es/pdf-a-html" element={<PdfToHtml locale="es" />} />
              <Route path="/fr/pdf-en-html" element={<PdfToHtml locale="fr" />} />
              <Route path="/pt/pdf-para-html" element={<PdfToHtml locale="pt" />} />
              <Route path="/ru/pdf-v-html" element={<PdfToHtml locale="ru" />} />
              <Route path="/html-to-pdf" element={<HtmlToPdf />} />
              <Route path="/es/html-a-pdf" element={<HtmlToPdf locale="es" />} />
              <Route path="/fr/html-en-pdf" element={<HtmlToPdf locale="fr" />} />
              <Route path="/pt/html-para-pdf" element={<HtmlToPdf locale="pt" />} />
              <Route path="/ru/html-v-pdf" element={<HtmlToPdf locale="ru" />} />
              <Route path="/pdf-to-excel" element={<PdfToExcel />} />
              <Route path="/es/pdf-a-excel" element={<PdfToExcel locale="es" />} />
              <Route path="/fr/pdf-en-excel" element={<PdfToExcel locale="fr" />} />
              <Route path="/pt/pdf-para-excel" element={<PdfToExcel locale="pt" />} />
              <Route path="/ru/pdf-v-excel" element={<PdfToExcel locale="ru" />} />
              <Route path="/pdf-to-csv" element={<PdfToCsv />} />
              <Route path="/es/pdf-a-csv" element={<PdfToCsv locale="es" />} />
              <Route path="/fr/pdf-en-csv" element={<PdfToCsv locale="fr" />} />
              <Route path="/pt/pdf-para-csv" element={<PdfToCsv locale="pt" />} />
              <Route path="/ru/pdf-v-csv" element={<PdfToCsv locale="ru" />} />
              <Route path="/word-to-pdf" element={<WordToPdf />} />
              <Route path="/es/word-a-pdf" element={<WordToPdf locale="es" />} />
              <Route path="/fr/word-en-pdf" element={<WordToPdf locale="fr" />} />
              <Route path="/pt/word-para-pdf" element={<WordToPdf locale="pt" />} />
              <Route path="/ru/word-v-pdf" element={<WordToPdf locale="ru" />} />
              <Route path="/word-to-jpg" element={<WordToJpg />} />
              <Route path="/es/word-a-jpg" element={<WordToJpg locale="es" />} />
              <Route path="/fr/word-en-jpg" element={<WordToJpg locale="fr" />} />
              <Route path="/pt/word-para-jpg" element={<WordToJpg locale="pt" />} />
              <Route path="/ru/word-v-jpg" element={<WordToJpg locale="ru" />} />
              <Route path="/word-to-excel" element={<WordToExcel />} />
              <Route path="/es/word-a-excel" element={<WordToExcel locale="es" />} />
              <Route path="/fr/word-en-excel" element={<WordToExcel locale="fr" />} />
              <Route path="/pt/word-para-excel" element={<WordToExcel locale="pt" />} />
              <Route path="/ru/word-v-excel" element={<WordToExcel locale="ru" />} />
              <Route path="/ppt-to-pdf" element={<PptToPdf />} />
              <Route path="/es/ppt-a-pdf" element={<PptToPdf locale="es" />} />
              <Route path="/fr/ppt-en-pdf" element={<PptToPdf locale="fr" />} />
              <Route path="/pt/ppt-para-pdf" element={<PptToPdf locale="pt" />} />
              <Route path="/ru/ppt-v-pdf" element={<PptToPdf locale="ru" />} />
              <Route path="/jpg-to-excel" element={<JpgToExcel />} />
              <Route path="/es/jpg-a-excel" element={<JpgToExcel locale="es" />} />
              <Route path="/fr/jpg-en-excel" element={<JpgToExcel locale="fr" />} />
              <Route path="/pt/jpg-para-excel" element={<JpgToExcel locale="pt" />} />
              <Route path="/ru/jpg-v-excel" element={<JpgToExcel locale="ru" />} />
              <Route path="/excel-to-jpg" element={<ExcelToJpg />} />
              <Route path="/es/excel-a-jpg" element={<ExcelToJpg locale="es" />} />
              <Route path="/fr/excel-en-jpg" element={<ExcelToJpg locale="fr" />} />
              <Route path="/pt/excel-para-jpg" element={<ExcelToJpg locale="pt" />} />
              <Route path="/ru/excel-v-jpg" element={<ExcelToJpg locale="ru" />} />
              <Route path="/excel-to-csv" element={<ExcelToCsv />} />
              <Route path="/es/excel-a-csv" element={<ExcelToCsv locale="es" />} />
              <Route path="/fr/excel-en-csv" element={<ExcelToCsv locale="fr" />} />
              <Route path="/pt/excel-para-csv" element={<ExcelToCsv locale="pt" />} />
              <Route path="/ru/excel-v-csv" element={<ExcelToCsv locale="ru" />} />
              <Route path="/csv-to-excel" element={<CsvToExcel />} />
              <Route path="/es/csv-a-excel" element={<CsvToExcel locale="es" />} />
              <Route path="/fr/csv-en-excel" element={<CsvToExcel locale="fr" />} />
              <Route path="/pt/csv-para-excel" element={<CsvToExcel locale="pt" />} />
              <Route path="/ru/csv-v-excel" element={<CsvToExcel locale="ru" />} />
              <Route path="/excel-to-pdf" element={<ExcelToPdf />} />
              <Route path="/es/excel-a-pdf" element={<ExcelToPdf locale="es" />} />
              <Route path="/fr/excel-en-pdf" element={<ExcelToPdf locale="fr" />} />
              <Route path="/pt/excel-para-pdf" element={<ExcelToPdf locale="pt" />} />
              <Route path="/ru/excel-v-pdf" element={<ExcelToPdf locale="ru" />} />
              <Route path="/qr-code-generator" element={<QrCodeGenerator />} />
              <Route path="/es/generador-de-codigo-qr" element={<QrCodeGenerator locale="es" />} />
              <Route path="/fr/generateur-de-code-qr" element={<QrCodeGenerator locale="fr" />} />
              <Route path="/pt/gerador-de-codigo-qr" element={<QrCodeGenerator locale="pt" />} />
              <Route path="/ru/generator-qr-koda" element={<QrCodeGenerator locale="ru" />} />
              <Route path="/qr-code-scanner" element={<QrCodeScanner />} />
              <Route path="/es/escaner-de-codigo-qr" element={<QrCodeScanner locale="es" />} />
              <Route path="/fr/scanner-de-code-qr" element={<QrCodeScanner locale="fr" />} />
              <Route path="/pt/leitor-de-codigo-qr" element={<QrCodeScanner locale="pt" />} />
              <Route path="/ru/skaner-qr-koda" element={<QrCodeScanner locale="ru" />} />
              <Route path="/barcode-scanner" element={<BarcodeScanner />} />
              <Route path="/es/escaner-de-codigo-de-barras" element={<BarcodeScanner locale="es" />} />
              <Route path="/fr/scanner-de-code-barres" element={<BarcodeScanner locale="fr" />} />
              <Route path="/pt/leitor-de-codigo-de-barras" element={<BarcodeScanner locale="pt" />} />
              <Route path="/ru/skaner-shtrih-koda" element={<BarcodeScanner locale="ru" />} />
              <Route path="/account" element={<Account />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/es/privacidad" element={<Privacy locale="es" />} />
              <Route path="/fr/confidentialite" element={<Privacy locale="fr" />} />
              <Route path="/pt/privacidade" element={<Privacy locale="pt" />} />
              <Route path="/ru/konfidencialnost" element={<Privacy locale="ru" />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/es/contacto" element={<Contact locale="es" />} />
              <Route path="/fr/contactez-nous" element={<Contact locale="fr" />} />
              <Route path="/pt/contato" element={<Contact locale="pt" />} />
              <Route path="/ru/kontakty" element={<Contact locale="ru" />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:id" element={<BlogPost />} />
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin" element={<AdminPosts />} />
              <Route path="/admin/new" element={<AdminPostEditor />} />
              <Route path="/admin/edit/:id" element={<AdminPostEditor />} />
              <Route path="/admin/categories" element={<AdminCategories />} />
              <Route path="/admin/settings" element={<AdminSettings />} />
              <Route path="/admin/apis" element={<AdminApis />} />
              <Route path="/admin/redirects" element={<AdminRedirects />} />
              <Route path="/admin/pages" element={<AdminPages />} />
              <Route path="/admin/seo-audit" element={<AdminSeoAudit />} />
              <Route path="/admin/code-injection" element={<AdminCodeInjection />} />
              <Route path="/admin/ads" element={<AdminAds />} />
              <Route path="/admin/pricing" element={<AdminPricing />} />
              <Route path="/auth/callback" element={<AuthCallback />} />
              {/* Legacy 404 placeholder URL -> home */}
              <Route path="/404-not-found-fallback" element={<Navigate to="/" replace />} />
              {/* Custom admin URL (single-segment) — resolves against admin_settings */}
              <Route path="/:maybeAdminSlug" element={<CustomAdminRoute />} />

              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              {/* SlugAliasPage resolves admin-set slugs to their base page,
                  falling through to the normal 404 page when there is no alias. */}
              <Route path="*" element={<SlugAliasPage />} />
            </Routes>
            <GlobalPageSeo />
            </PostLoginRedirect>

          </BrowserRouter>
        </TooltipProvider>
    </HelmetProvider>
  </QueryClientProvider>
);

export default App;
