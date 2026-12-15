import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Compass,
  Eye,
  HeartHandshake,
  Building2,
  Home,
  Landmark,
  Map,
  Target,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import LuxuryDivider from '../components/common/LuxuryDivider';
import SeoHead from '../components/common/SeoHead';
import { buildBreadcrumbSchema } from '../utils/structuredData';

const ABOUT_BREADCRUMB = buildBreadcrumbSchema([
  { name: 'Home', path: '/' },
  { name: 'About Us', path: '/about' },
]);
import { useModalContext } from '../context/ModalContext';

export const AboutPage = () => {
  const { openEnquiryModal } = useModalContext();

  const expertiseAreas = [
    {
      title: 'Residential Enclaves & Penthouses',
      description:
        'Curating premier high-rise apartments, duplexes, and sky penthouses from Grade-A developers across Bengaluru, Mumbai, and Delhi NCR.',
      icon: Building2,
    },
    {
      title: 'Private Villa Communities',
      description:
        'Securing signature golf-front villas, private heated pool residences, and luxury weekend estates with extensive plot footprints.',
      icon: Home,
    },
    {
      title: 'Commercial Campuses & Tech Parks',
      description:
        'Facilitating institutional acquisitions and long-term corporate leases for LEED Platinum tech parks and corporate headquarters.',
      icon: Landmark,
    },
    {
      title: 'Clear-Title Plotted Lands',
      description:
        'Due-diligence scrutiny of BMRDA, BDA, and DTCP approved gated land assets ready for custom architectural construction.',
      icon: Map,
    },
  ];

  const corePillars = [
    {
      number: '01',
      title: 'Verified Property Commitment',
      highlight: 'RERA & Legal Due Diligence',
      description:
        'Every single listing in the Property Sapphire portfolio undergoes multi-tier legal title scrutiny, RERA approval validation, statutory clearance checks, and architectural floor plan verification before showcase.',
      icon: ShieldCheck,
    },
    {
      number: '02',
      title: 'Transparent Property Guidance',
      highlight: 'Zero Hidden Fees & Objective Analysis',
      description:
        'We deliver transparent property pricing, realistic payment milestone disclosures, statutory stamp duty projections, and objective builder comparisons without commercial bias.',
      icon: Eye,
    },
    {
      number: '03',
      title: 'Diverse Portfolio Access',
      highlight: 'Premier Destinations Across India',
      description:
        'Our relationships with India’s foremost real estate developers grant our clients access to preferential pre-launch terms, exclusive floor plate selections, and high-floor inventory.',
      icon: Compass,
    },
    {
      number: '04',
      title: 'Customer-First Concierge',
      highlight: 'Dedicated Senior Relationship Manager',
      description:
        'From personalized private chauffeur site inspections to mortgage advisory and deed registration, a Senior Relationship Manager manages every detail with utmost discretion.',
      icon: HeartHandshake,
    },
  ];

  return (
    <div className="bg-white min-h-screen">
      <SeoHead
        title="About Property Sapphire | Real Estate in Bangalore"
        description="Learn about Property Sapphire, a trusted real estate advisory in Bangalore offering RERA-verified flats, villas, commercial spaces, and residential plots."
        canonicalUrl="/about"
        structuredData={ABOUT_BREADCRUMB}
      />
      {/* ======================================================== */}
      {/* 1. HERO HEADER                                           */}
      {/* ======================================================== */}
      <section className="relative bg-gradient-to-r from-[#102B50] via-[#174A85] to-[#102B50] text-white py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="flex items-center justify-center gap-2 text-xs text-slate-300 mb-4">
            <Link to="/" className="hover:text-[#C6A15B] transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#C6A15B] font-bold">About Us</span>
          </div>

          <span className="text-xs font-bold uppercase tracking-widest text-[#C6A15B] mb-2 block">
            Our Heritage & Philosophy
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold font-heading mb-4">
            ABOUT PROPERTY SAPPHIRE
          </h1>
          <LuxuryDivider />
          <p className="text-base sm:text-lg text-slate-200 leading-relaxed font-light max-w-2xl mx-auto font-sans">
            Redefining luxury real estate advisory across India through meticulous legal scrutiny, transparent property intelligence, and personalized client concierge.
          </p>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 2. COMPANY INTRODUCTION                                  */}
      {/* ======================================================== */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Architectural Image */}
          <div className="lg:col-span-6 relative">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-200 aspect-[4/3]">
              <img
                src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=85"
                alt="Property Sapphire Architecture"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#102B50]/60 via-transparent to-transparent" />
            </div>

            {/* Experience Badge */}
            <div className="absolute -bottom-6 -right-6 bg-white rounded-2xl p-6 shadow-2xl border border-[#C6A15B]/40 hidden sm:block max-w-[220px]">
              <span className="text-3xl font-extrabold text-[#102B50] font-heading block">
                100%
              </span>
              <span className="text-xs font-bold text-[#C6A15B] uppercase tracking-wider block mt-0.5">
                RERA Verified
              </span>
              <p className="text-[11px] text-slate-500 mt-1">
                Zero unapproved or unscrutinized properties in our catalog.
              </p>
            </div>
          </div>

          {/* Text Content */}
          <div className="lg:col-span-6 space-y-6">
            <span className="text-xs font-bold uppercase tracking-widest text-[#174A85] block">
              The Real Estate Standard
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#102B50] font-heading leading-tight">
              A Refined Approach to Premium Property Acquisition
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Property Sapphire was established with a singular objective: to bring absolute integrity, statutory transparency, and institutional diligence to the Indian luxury property market.
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">
              Whether you are acquiring a signature golf villa in Nandi Hills, securing an enterprise corporate campus in Mumbai, or purchasing an ultra-luxury duplex in Central Bengaluru, our team ensures every statutory approval, encumbrance certificate, and title deed is independently validated.
            </p>

            <div className="pt-2 grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-2xl font-extrabold text-[#102B50] font-heading block">
                  ₹500+ Cr
                </span>
                <span className="text-xs text-slate-500 font-semibold">
                  Property Portfolio Advised
                </span>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-2xl font-extrabold text-[#102B50] font-heading block">
                  14+ Developers
                </span>
                <span className="text-xs text-slate-500 font-semibold">
                  Direct Institutional Partners
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 3. MISSION & VISION                                      */}
      {/* ======================================================== */}
      <section className="py-20 bg-[#F5F7FA] border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Mission */}
            <div className="p-10 rounded-3xl bg-white border border-slate-200/80 shadow-md flex flex-col justify-between">
              <div>
                <div className="w-14 h-14 rounded-2xl bg-[#102B50] text-[#C6A15B] flex items-center justify-center mb-6 shadow-md">
                  <Target className="w-7 h-7" />
                </div>
                <h3 className="text-2xl font-bold text-[#102B50] font-heading mb-3">
                  Our Mission
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  To empower home seekers, institutional investors, and global NRI families with verified property intelligence, objective market analysis, and fiduciary excellence, removing ambiguity from high-value real estate transactions.
                </p>
              </div>
            </div>

            {/* Vision */}
            <div className="p-10 rounded-3xl bg-white border border-slate-200/80 shadow-md flex flex-col justify-between">
              <div>
                <div className="w-14 h-14 rounded-2xl bg-[#174A85] text-[#FFE4A0] flex items-center justify-center mb-6 shadow-md">
                  <Sparkles className="w-7 h-7" />
                </div>
                <h3 className="text-2xl font-bold text-[#102B50] font-heading mb-3">
                  Our Vision
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  To be India's most trusted luxury real estate advisory marketplace, recognized for impeccable title due diligence, customer-first advocacy, and long-term value creation.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 4. REAL ESTATE EXPERTISE                                 */}
      {/* ======================================================== */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-widest text-[#C6A15B] mb-2 block">
            Domain Competence
          </span>
          <h2 className="text-3xl font-extrabold text-[#102B50] font-heading mb-3">
            OUR REAL ESTATE EXPERTISE
          </h2>
          <LuxuryDivider />
          <p className="text-sm text-slate-600 leading-relaxed">
            Comprehensive advisory capabilities covering the entire lifecycle of high-value real estate acquisition.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {expertiseAreas.map((exp, idx) => {
            const Icon = exp.icon;
            return (
              <div
                key={idx}
                className="p-8 rounded-2xl bg-[#F5F7FA] border border-slate-200 hover:border-[#C6A15B]/60 transition-all hover:-translate-y-1 hover:shadow-lg flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 text-[#174A85] flex items-center justify-center mb-5 shadow-sm">
                    <Icon className="w-6 h-6 text-[#C6A15B]" />
                  </div>
                  <h4 className="text-base font-bold text-[#102B50] font-heading mb-2">
                    {exp.title}
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {exp.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ======================================================== */}
      {/* 5. WHY CHOOSE US & CORE COMMITMENTS                      */}
      {/* ======================================================== */}
      <section className="py-20 bg-slate-50 border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-[#C6A15B] mb-2 block">
              The Property Sapphire Commitment
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#102B50] font-heading mb-3">
              WHY CHOOSE US?
            </h2>
            <LuxuryDivider />
            <p className="text-sm text-slate-600 leading-relaxed">
              Delivering an acquisition experience rooted in statutory compliance and personal advocacy.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {corePillars.map((p) => {
              const Icon = p.icon;
              return (
                <div
                  key={p.number}
                  className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-shadow flex items-start gap-6"
                >
                  <div className="w-14 h-14 rounded-2xl bg-[#102B50] text-[#C6A15B] flex items-center justify-center shrink-0 shadow">
                    <Icon className="w-7 h-7" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                      Pillar {p.number}
                    </span>
                    <h3 className="text-xl font-bold text-[#102B50] font-heading mb-1">
                      {p.title}
                    </h3>
                    <span className="text-xs font-bold text-[#174A85] block mb-2">
                      {p.highlight}
                    </span>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {p.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 6. ENQUIRY CALLOUT CTA                                   */}
      {/* ======================================================== */}
      <section className="py-16 bg-gradient-to-r from-[#102B50] via-[#174A85] to-[#102B50] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#C6A15B] block mb-2">
              Start Your Property Acquisition
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
              Ready to explore verified luxury properties?
            </h2>
            <p className="text-sm text-slate-300 mt-1 max-w-xl">
              Connect directly with our advisory specialists for custom property portfolios, price comparisons, and private site visits.
            </p>
          </div>

          <div className="shrink-0 flex flex-wrap gap-4 justify-center">
            <Link
              to="/flats"
              className="px-6 py-3.5 rounded-full border border-white/30 hover:bg-white/10 text-white font-bold text-xs uppercase tracking-wider transition-colors"
            >
              Explore Portfolio
            </Link>

            <button
              type="button"
              onClick={() => openEnquiryModal('About Us Executive Consultation', 'Flats')}
              className="enquiry-pulse-btn px-8 py-3.5 rounded-full text-xs font-bold uppercase tracking-wider cursor-pointer shadow-xl flex items-center gap-2"
            >
              <span>Schedule Consultation</span>
              <ArrowRight className="w-4 h-4 text-[#102B50]" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
