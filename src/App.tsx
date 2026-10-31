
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
import FaviconManager from "./components/FaviconManager";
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
            <FaviconManager />
            <Routes>

              <Route path="/" element={<Index />} />
              <Route path="/es" element={<IndexES />} />
              <Route path="/fr" element={<IndexFR />} />
              <Route path="/ru" element={<IndexRU />} />
              <Route path="/pt" element={<IndexPT />} />
              <Route path="/features" element={<Features />} />
              <Route path="/es/features" element={<Features locale="es" />} />
              <Route path="/fr/features" element={<Features locale="fr" />} />
              <Route path="/pt/features" element={<Features locale="pt" />} />
              <Route path="/ru/features" element={<Features locale="ru" />} />
              <Route path="/about" element={<About />} />
              <Route path="/es/about" element={<About locale="es" />} />
              <Route path="/fr/about" element={<About locale="fr" />} />
              <Route path="/pt/about" element={<About locale="pt" />} />
              <Route path="/ru/about" element={<About locale="ru" />} />
              <Route path="/bulk-image-to-text" element={<BulkImageToText />} />
              <Route path="/es/bulk-image-to-text" element={<BulkImageToText locale="es" />} />
              <Route path="/fr/bulk-image-to-text" element={<BulkImageToText locale="fr" />} />
              <Route path="/pt/bulk-image-to-text" element={<BulkImageToText locale="pt" />} />
              <Route path="/ru/bulk-image-to-text" element={<BulkImageToText locale="ru" />} />
              <Route path="/pdf-to-text" element={<PdfToText />} />
              <Route path="/es/pdf-to-text" element={<PdfToText locale="es" />} />
              <Route path="/fr/pdf-to-text" element={<PdfToText locale="fr" />} />
              <Route path="/pt/pdf-to-text" element={<PdfToText locale="pt" />} />
              <Route path="/ru/pdf-to-text" element={<PdfToText locale="ru" />} />
              
              <Route path="/pdf-to-image" element={<ExtractImagesFromPdf />} />
              <Route path="/es/pdf-to-image" element={<ExtractImagesFromPdf locale="es" />} />
              <Route path="/fr/pdf-to-image" element={<ExtractImagesFromPdf locale="fr" />} />
              <Route path="/pt/pdf-to-image" element={<ExtractImagesFromPdf locale="pt" />} />
              <Route path="/ru/pdf-to-image" element={<ExtractImagesFromPdf locale="ru" />} />
              <Route path="/image-to-pdf" element={<ImageToPdf />} />
              <Route path="/es/image-to-pdf" element={<ImageToPdf locale="es" />} />
              <Route path="/fr/image-to-pdf" element={<ImageToPdf locale="fr" />} />
              <Route path="/pt/image-to-pdf" element={<ImageToPdf locale="pt" />} />
              <Route path="/ru/image-to-pdf" element={<ImageToPdf locale="ru" />} />
              <Route path="/pdf-to-word" element={<PdfToWord />} />
              <Route path="/es/pdf-to-word" element={<PdfToWord locale="es" />} />
              <Route path="/fr/pdf-to-word" element={<PdfToWord locale="fr" />} />
              <Route path="/pt/pdf-to-word" element={<PdfToWord locale="pt" />} />
              <Route path="/ru/pdf-to-word" element={<PdfToWord locale="ru" />} />
              <Route path="/image-translator" element={<ImageTranslator />} />
              <Route path="/es/image-translator" element={<ImageTranslator locale="es" />} />
              <Route path="/fr/image-translator" element={<ImageTranslator locale="fr" />} />
              <Route path="/pt/image-translator" element={<ImageTranslator locale="pt" />} />
              <Route path="/ru/image-translator" element={<ImageTranslator locale="ru" />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/es/terms" element={<Terms locale="es" />} />
              <Route path="/fr/terms" element={<Terms locale="fr" />} />
              <Route path="/pt/terms" element={<Terms locale="pt" />} />
              <Route path="/ru/terms" element={<Terms locale="ru" />} />
              <Route path="/jpg-to-word" element={<JpgToWord />} />
              <Route path="/es/jpg-to-word" element={<JpgToWord locale="es" />} />
              <Route path="/fr/jpg-to-word" element={<JpgToWord locale="fr" />} />
              <Route path="/pt/jpg-to-word" element={<JpgToWord locale="pt" />} />
              <Route path="/ru/jpg-to-word" element={<JpgToWord locale="ru" />} />
              <Route path="/text-to-pdf" element={<TextToPdf />} />
              <Route path="/es/text-to-pdf" element={<TextToPdf locale="es" />} />
              <Route path="/fr/text-to-pdf" element={<TextToPdf locale="fr" />} />
              <Route path="/pt/text-to-pdf" element={<TextToPdf locale="pt" />} />
              <Route path="/ru/text-to-pdf" element={<TextToPdf locale="ru" />} />
              <Route path="/text-to-word" element={<TextToWord />} />
              <Route path="/es/text-to-word" element={<TextToWord locale="es" />} />
              <Route path="/fr/text-to-word" element={<TextToWord locale="fr" />} />
              <Route path="/pt/text-to-word" element={<TextToWord locale="pt" />} />
              <Route path="/ru/text-to-word" element={<TextToWord locale="ru" />} />
              <Route path="/invert-image" element={<InvertImage />} />
              <Route path="/es/invert-image" element={<InvertImage locale="es" />} />
              <Route path="/fr/invert-image" element={<InvertImage locale="fr" />} />
              <Route path="/pt/invert-image" element={<InvertImage locale="pt" />} />
              <Route path="/ru/invert-image" element={<InvertImage locale="ru" />} />
              <Route path="/text-to-image" element={<TextToImage />} />
              <Route path="/es/text-to-image" element={<TextToImage locale="es" />} />
              <Route path="/fr/text-to-image" element={<TextToImage locale="fr" />} />
              <Route path="/pt/text-to-image" element={<TextToImage locale="pt" />} />
              <Route path="/ru/text-to-image" element={<TextToImage locale="ru" />} />
              <Route path="/pdf-to-jpg" element={<PdfToJpg />} />
              <Route path="/es/pdf-to-jpg" element={<PdfToJpg locale="es" />} />
              <Route path="/fr/pdf-to-jpg" element={<PdfToJpg locale="fr" />} />
              <Route path="/pt/pdf-to-jpg" element={<PdfToJpg locale="pt" />} />
              <Route path="/ru/pdf-to-jpg" element={<PdfToJpg locale="ru" />} />
              <Route path="/merge-pdf" element={<MergePdf />} />
              <Route path="/es/merge-pdf" element={<MergePdf locale="es" />} />
              <Route path="/fr/merge-pdf" element={<MergePdf locale="fr" />} />
              <Route path="/pt/merge-pdf" element={<MergePdf locale="pt" />} />
              <Route path="/ru/merge-pdf" element={<MergePdf locale="ru" />} />
              <Route path="/pdf-to-html" element={<PdfToHtml />} />
              <Route path="/es/pdf-to-html" element={<PdfToHtml locale="es" />} />
              <Route path="/fr/pdf-to-html" element={<PdfToHtml locale="fr" />} />
              <Route path="/pt/pdf-to-html" element={<PdfToHtml locale="pt" />} />
              <Route path="/ru/pdf-to-html" element={<PdfToHtml locale="ru" />} />
              <Route path="/html-to-pdf" element={<HtmlToPdf />} />
              <Route path="/es/html-to-pdf" element={<HtmlToPdf locale="es" />} />
              <Route path="/fr/html-to-pdf" element={<HtmlToPdf locale="fr" />} />
              <Route path="/pt/html-to-pdf" element={<HtmlToPdf locale="pt" />} />
              <Route path="/ru/html-to-pdf" element={<HtmlToPdf locale="ru" />} />
              <Route path="/pdf-to-excel" element={<PdfToExcel />} />
              <Route path="/es/pdf-to-excel" element={<PdfToExcel locale="es" />} />
              <Route path="/fr/pdf-to-excel" element={<PdfToExcel locale="fr" />} />
              <Route path="/pt/pdf-to-excel" element={<PdfToExcel locale="pt" />} />
              <Route path="/ru/pdf-to-excel" element={<PdfToExcel locale="ru" />} />
              <Route path="/pdf-to-csv" element={<PdfToCsv />} />
              <Route path="/es/pdf-to-csv" element={<PdfToCsv locale="es" />} />
              <Route path="/fr/pdf-to-csv" element={<PdfToCsv locale="fr" />} />
              <Route path="/pt/pdf-to-csv" element={<PdfToCsv locale="pt" />} />
              <Route path="/ru/pdf-to-csv" element={<PdfToCsv locale="ru" />} />
              <Route path="/word-to-pdf" element={<WordToPdf />} />
              <Route path="/es/word-to-pdf" element={<WordToPdf locale="es" />} />
              <Route path="/fr/word-to-pdf" element={<WordToPdf locale="fr" />} />
              <Route path="/pt/word-to-pdf" element={<WordToPdf locale="pt" />} />
              <Route path="/ru/word-to-pdf" element={<WordToPdf locale="ru" />} />
              <Route path="/word-to-jpg" element={<WordToJpg />} />
              <Route path="/es/word-to-jpg" element={<WordToJpg locale="es" />} />
              <Route path="/fr/word-to-jpg" element={<WordToJpg locale="fr" />} />
              <Route path="/pt/word-to-jpg" element={<WordToJpg locale="pt" />} />
              <Route path="/ru/word-to-jpg" element={<WordToJpg locale="ru" />} />
              <Route path="/word-to-excel" element={<WordToExcel />} />
              <Route path="/es/word-to-excel" element={<WordToExcel locale="es" />} />
              <Route path="/fr/word-to-excel" element={<WordToExcel locale="fr" />} />
              <Route path="/pt/word-to-excel" element={<WordToExcel locale="pt" />} />
              <Route path="/ru/word-to-excel" element={<WordToExcel locale="ru" />} />
              <Route path="/ppt-to-pdf" element={<PptToPdf />} />
              <Route path="/es/ppt-to-pdf" element={<PptToPdf locale="es" />} />
              <Route path="/fr/ppt-to-pdf" element={<PptToPdf locale="fr" />} />
              <Route path="/pt/ppt-to-pdf" element={<PptToPdf locale="pt" />} />
              <Route path="/ru/ppt-to-pdf" element={<PptToPdf locale="ru" />} />
              <Route path="/jpg-to-excel" element={<JpgToExcel />} />
              <Route path="/es/jpg-to-excel" element={<JpgToExcel locale="es" />} />
              <Route path="/fr/jpg-to-excel" element={<JpgToExcel locale="fr" />} />
              <Route path="/pt/jpg-to-excel" element={<JpgToExcel locale="pt" />} />
              <Route path="/ru/jpg-to-excel" element={<JpgToExcel locale="ru" />} />
              <Route path="/excel-to-jpg" element={<ExcelToJpg />} />
              <Route path="/es/excel-to-jpg" element={<ExcelToJpg locale="es" />} />
              <Route path="/fr/excel-to-jpg" element={<ExcelToJpg locale="fr" />} />
              <Route path="/pt/excel-to-jpg" element={<ExcelToJpg locale="pt" />} />
              <Route path="/ru/excel-to-jpg" element={<ExcelToJpg locale="ru" />} />
              <Route path="/excel-to-csv" element={<ExcelToCsv />} />
              <Route path="/es/excel-to-csv" element={<ExcelToCsv locale="es" />} />
              <Route path="/fr/excel-to-csv" element={<ExcelToCsv locale="fr" />} />
              <Route path="/pt/excel-to-csv" element={<ExcelToCsv locale="pt" />} />
              <Route path="/ru/excel-to-csv" element={<ExcelToCsv locale="ru" />} />
              <Route path="/csv-to-excel" element={<CsvToExcel />} />
              <Route path="/es/csv-to-excel" element={<CsvToExcel locale="es" />} />
              <Route path="/fr/csv-to-excel" element={<CsvToExcel locale="fr" />} />
              <Route path="/pt/csv-to-excel" element={<CsvToExcel locale="pt" />} />
              <Route path="/ru/csv-to-excel" element={<CsvToExcel locale="ru" />} />
              <Route path="/excel-to-pdf" element={<ExcelToPdf />} />
              <Route path="/es/excel-to-pdf" element={<ExcelToPdf locale="es" />} />
              <Route path="/fr/excel-to-pdf" element={<ExcelToPdf locale="fr" />} />
              <Route path="/pt/excel-to-pdf" element={<ExcelToPdf locale="pt" />} />
              <Route path="/ru/excel-to-pdf" element={<ExcelToPdf locale="ru" />} />
              <Route path="/qr-code-generator" element={<QrCodeGenerator />} />
              <Route path="/es/qr-code-generator" element={<QrCodeGenerator locale="es" />} />
              <Route path="/fr/qr-code-generator" element={<QrCodeGenerator locale="fr" />} />
              <Route path="/pt/qr-code-generator" element={<QrCodeGenerator locale="pt" />} />
              <Route path="/ru/qr-code-generator" element={<QrCodeGenerator locale="ru" />} />
              <Route path="/qr-code-scanner" element={<QrCodeScanner />} />
              <Route path="/es/qr-code-scanner" element={<QrCodeScanner locale="es" />} />
              <Route path="/fr/qr-code-scanner" element={<QrCodeScanner locale="fr" />} />
              <Route path="/pt/qr-code-scanner" element={<QrCodeScanner locale="pt" />} />
              <Route path="/ru/qr-code-scanner" element={<QrCodeScanner locale="ru" />} />
              <Route path="/barcode-scanner" element={<BarcodeScanner />} />
              <Route path="/es/barcode-scanner" element={<BarcodeScanner locale="es" />} />
              <Route path="/fr/barcode-scanner" element={<BarcodeScanner locale="fr" />} />
              <Route path="/pt/barcode-scanner" element={<BarcodeScanner locale="pt" />} />
              <Route path="/ru/barcode-scanner" element={<BarcodeScanner locale="ru" />} />
              <Route path="/account" element={<Account />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/es/privacy" element={<Privacy locale="es" />} />
              <Route path="/fr/privacy" element={<Privacy locale="fr" />} />
              <Route path="/pt/privacy" element={<Privacy locale="pt" />} />
              <Route path="/ru/privacy" element={<Privacy locale="ru" />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/es/contact" element={<Contact locale="es" />} />
              <Route path="/fr/contact" element={<Contact locale="fr" />} />
              <Route path="/pt/contact" element={<Contact locale="pt" />} />
              <Route path="/ru/contact" element={<Contact locale="ru" />} />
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
