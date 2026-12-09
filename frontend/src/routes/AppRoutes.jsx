import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import PublicLayout from '../layout/PublicLayout';

// Performance Optimization: React.lazy code splitting for route chunks
const HomePage = lazy(() => import('../pages/HomePage'));
const FlatsPage = lazy(() => import('../pages/FlatsPage'));
const VillasPage = lazy(() => import('../pages/VillasPage'));
const CommercialPage = lazy(() => import('../pages/CommercialPage'));
const PlotsPage = lazy(() => import('../pages/PlotsPage'));
const CategoryPage = lazy(() => import('../pages/CategoryPage'));
const AboutPage = lazy(() => import('../pages/AboutPage'));
const ContactPage = lazy(() => import('../pages/ContactPage'));
const PropertyDetailPage = lazy(() => import('../pages/PropertyDetailPage'));
const EmiCalculatorPage = lazy(() => import('../pages/EmiCalculatorPage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));

// Elegant luxury page skeleton loader
const PageLoadingFallback = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 bg-[#F5F7FA]">
    <div className="relative flex items-center justify-center">
      <div className="w-14 h-14 rounded-full border-4 border-slate-200 border-t-[#C6A15B] animate-spin" />
      <img
        src="/assets/logo-mark.png"
        alt="Loading"
        className="w-6 h-6 absolute object-contain"
        onError={(e) => {
          e.target.style.display = 'none';
        }}
      />
    </div>
    <span className="text-xs font-bold uppercase tracking-widest text-slate-500 mt-4">
      Loading Property Sapphire...
    </span>
  </div>
);

export const AppRoutes = () => {
  return (
    <Suspense fallback={<PageLoadingFallback />}>
      <Routes>
        {/* Public Pages with Common Layout (TopBar, Navbar, Footer, Floating Callback, Modals) */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/flats" element={<FlatsPage />} />
          <Route path="/villas" element={<VillasPage />} />
          <Route path="/commercial" element={<CommercialPage />} />
          <Route path="/plots" element={<PlotsPage />} />
          <Route path="/category/:slug" element={<CategoryPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/emi-calculator" element={<EmiCalculatorPage />} />
          <Route path="/properties/:id" element={<PropertyDetailPage />} />
          <Route path="/property/:id" element={<PropertyDetailPage />} />
          {/* Unknown routes display dedicated NotFoundPage */}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
