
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
import NotFound from "./pages/NotFound";
import BulkImageToText from './pages/BulkImageToText';
import Account from "./pages/Account";
import PdfToText from "./pages/PdfToText";

import ExtractImagesFromPdf from "./pages/ExtractImagesFromPdf";
import ImageToPdf from "./pages/ImageToPdf";
import PdfToWord from "./pages/PdfToWord";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminPosts from "./pages/admin/AdminPosts";
import AdminPostEditor from "./pages/admin/AdminPostEditor";
import AdminCategories from "./pages/admin/AdminCategories";
import AdminSettings from "./pages/admin/AdminSettings";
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
              <Route path="/about" element={<About />} />
              <Route path="/bulk-image-to-text" element={<BulkImageToText />} />
              <Route path="/pdf-to-text" element={<PdfToText />} />
              
              <Route path="/pdf-to-image" element={<ExtractImagesFromPdf />} />
              <Route path="/image-to-pdf" element={<ImageToPdf />} />
              <Route path="/pdf-to-word" element={<PdfToWord />} />
              <Route path="/account" element={<Account />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:id" element={<BlogPost />} />
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin" element={<AdminPosts />} />
              <Route path="/admin/new" element={<AdminPostEditor />} />
              <Route path="/admin/edit/:id" element={<AdminPostEditor />} />
              <Route path="/admin/categories" element={<AdminCategories />} />
              <Route path="/admin/settings" element={<AdminSettings />} />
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
              <Route path="*" element={<NotFound />} />
            </Routes>
            <GlobalPageSeo />
            </PostLoginRedirect>

          </BrowserRouter>
        </TooltipProvider>
    </HelmetProvider>
  </QueryClientProvider>
);

export default App;
