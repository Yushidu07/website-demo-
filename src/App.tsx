import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import { SiteLayout } from "./components/layout/SiteLayout";
import Home from "./pages/Home";
import Services from "./pages/Services";
import CloudProjects from "./pages/CloudProjects";
import AcademicHub from "./pages/AcademicHub";
import AcademicLinkRedirect from "./pages/AcademicLinkRedirect";
import Counseling from "./pages/Counseling";
import About from "./pages/About";
import PortfolioDetail from "./pages/PortfolioDetail";

import GraphicDesignHub from "./pages/GraphicDesignHub";
import VideoEditingHub from "./pages/VideoEditingHub";
import WebDevelopmentHub from "./pages/WebDevelopmentHub";
import ServiceCategory from "./pages/ServiceCategory";
import ServiceCategoryAndOffer from "./pages/ServiceCategoryAndOffer";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Intro (cinematic entry) */}
          <Route path="/" element={<Index />} />

          {/* Main site */}
          <Route element={<SiteLayout />}>
            <Route path="/home" element={<Home />} />
            <Route path="/services" element={<Services />} />
            <Route path="/cloud-projects" element={<CloudProjects />} />
            <Route path="/academic-hub" element={<AcademicHub />} />
            <Route path="/academic/go/:audience/:linkKey" element={<AcademicLinkRedirect />} />
            <Route path="/counseling" element={<Counseling />} />
            <Route path="/about" element={<About />} />

            {/* New hubs */}
            <Route path="/graphic-design" element={<GraphicDesignHub />} />
            <Route
              path="/graphic-design/:categorySlug"
              element={
                <ServiceCategory
                  serviceSlug="graphic-design"
                  eyebrow="Graphic Design"
                  subtitle="Select a sub-service to view samples and request a quote."
                />
              }
            />
            <Route path="/graphic-design/:categorySlug/:offerSlug" element={<ServiceCategoryAndOffer />} />

            <Route path="/video-editing" element={<VideoEditingHub />} />
            <Route
              path="/video-editing/:categorySlug"
              element={
                <ServiceCategory
                  serviceSlug="video-editing"
                  eyebrow="Video Editing"
                  subtitle="Select a sub-category to view samples and request a quote."
                />
              }
            />
            <Route path="/video-editing/:categorySlug/:offerSlug" element={<ServiceCategoryAndOffer />} />

            <Route path="/web-development" element={<WebDevelopmentHub />} />
            <Route
              path="/web-development/:categorySlug"
              element={
                <ServiceCategory
                  serviceSlug="web-development"
                  eyebrow="Web Development"
                  subtitle="Select a sub-service to view samples and request a quote."
                />
              }
            />
            <Route path="/web-development/:categorySlug/:offerSlug" element={<ServiceCategoryAndOffer />} />

            {/* Portfolio legacy */}
            <Route path="/portfolio/:slug" element={<PortfolioDetail />} />

            {/* Admin */}
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>

          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
