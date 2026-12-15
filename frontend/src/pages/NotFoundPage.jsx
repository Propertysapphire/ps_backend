import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home, ArrowLeft, Building2, PhoneCall } from 'lucide-react';
import LuxuryDivider from '../components/common/LuxuryDivider';
import SeoHead from '../components/common/SeoHead';

export const NotFoundPage = () => {
  return (
    <div className="min-h-[75vh] flex items-center justify-center py-16 px-4 sm:px-6 lg:px-8 bg-[#F5F7FA]">
      <SeoHead
        title="Page Not Found | Property Sapphire"
        description="The requested page could not be found on Property Sapphire."
        robots="noindex, nofollow"
      />
      <div className="max-w-2xl w-full text-center bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-xl">
        {/* Decorative Badge */}
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#102B50] to-[#174A85] text-[#C6A15B] flex items-center justify-center mx-auto mb-6 shadow-md border border-white/20">
          <Compass className="w-10 h-10 animate-spin-slow" />
        </div>

        <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#C6A15B] block mb-2 font-sans">
          404 ERROR — PROPERTY LOCATION UNREACHABLE
        </span>

        <h1 className="text-3xl sm:text-5xl font-extrabold text-[#0A1D36] font-heading mb-3">
          Page Not Found
        </h1>

        <LuxuryDivider />

        <p className="text-sm sm:text-base text-slate-600 max-w-md mx-auto mt-4 mb-8 leading-relaxed">
          The property, portfolio dossier, or architectural link you requested does not exist or has been relocated within our private collection.
        </p>

        {/* Quick Route Shortcuts */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          <Link
            to="/flats"
            className="p-3 rounded-xl border border-slate-200 hover:border-[#C6A15B] hover:bg-slate-50 transition-all text-xs font-bold text-slate-700 flex flex-col items-center gap-1.5"
          >
            <Building2 className="w-4 h-4 text-[#174A85]" />
            <span>Flats</span>
          </Link>
          <Link
            to="/villas"
            className="p-3 rounded-xl border border-slate-200 hover:border-[#C6A15B] hover:bg-slate-50 transition-all text-xs font-bold text-slate-700 flex flex-col items-center gap-1.5"
          >
            <Building2 className="w-4 h-4 text-[#C6A15B]" />
            <span>Villas</span>
          </Link>
          <Link
            to="/commercial"
            className="p-3 rounded-xl border border-slate-200 hover:border-[#C6A15B] hover:bg-slate-50 transition-all text-xs font-bold text-slate-700 flex flex-col items-center gap-1.5"
          >
            <Building2 className="w-4 h-4 text-[#102B50]" />
            <span>Commercial</span>
          </Link>
          <Link
            to="/contact"
            className="p-3 rounded-xl border border-slate-200 hover:border-[#C6A15B] hover:bg-slate-50 transition-all text-xs font-bold text-slate-700 flex flex-col items-center gap-1.5"
          >
            <PhoneCall className="w-4 h-4 text-emerald-600" />
            <span>Concierge</span>
          </Link>
        </div>

        {/* Primary CTA */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/"
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#102B50] hover:bg-[#174A85] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition-all"
          >
            <Home className="w-4 h-4 text-[#C6A15B]" />
            <span>Return to Homepage</span>
          </Link>
          <button
            type="button"
            onClick={() => window.history.back()}
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Go Back</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
