import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, MessageCircle, RefreshCw } from 'lucide-react';
import LuxuryDivider from '../components/common/LuxuryDivider';
import SeoHead from '../components/common/SeoHead';
import {
  buildOrganizationSchema,
  buildWebsiteSchema,
} from '../utils/structuredData';

const HOME_STRUCTURED_DATA = [
  buildOrganizationSchema(),
  buildWebsiteSchema(),
];
import PropertySearch from '../components/common/PropertySearch';
import BuildersMarquee from '../components/sections/BuildersMarquee';
import VideoShowcase from '../components/sections/VideoShowcase';
import TestimonialsSection from '../components/sections/TestimonialsSection';
import WhyChooseUs from '../components/sections/WhyChooseUs';
import HomeLoanEmiCalculator from '../components/sections/HomeLoanEmiCalculator';
import EnquiryCallout from '../components/sections/EnquiryCallout';
import FlatCard from '../components/cards/FlatCard';
import VillaCard from '../components/cards/VillaCard';
import CommercialCard from '../components/cards/CommercialCard';
import PlotCard from '../components/cards/PlotCard';
import PropertyCard from '../components/cards/PropertyCard';
import { useModalContext } from '../context/ModalContext';
import { fetchProjects } from '../services/api';
import { mapProjectToFrontend, matchCategoryBucket } from '../services/propertyMapper';
import {
  readCachedHomeProjects,
  writeCachedHomeProjects,
} from '../utils/homeProjectsCache';

export const HomePage = () => {
  const { openEnquiryModal } = useModalContext();

  const [initialCachedItems] = useState(() => readCachedHomeProjects());
  const [projects, setProjects] = useState(() =>
    (initialCachedItems || []).map(mapProjectToFrontend).filter(Boolean),
  );
  const [loading, setLoading] = useState(() => !initialCachedItems);
  const [error, setError] = useState(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const hasVisibleProjectsRef = useRef(Boolean(initialCachedItems?.length));

  useEffect(() => {
    const controller = new AbortController();
    fetchProjects({ limit: 36, sortBy: 'newest' }, { signal: controller.signal })
      .then((res) => {
        if (controller.signal.aborted) return;
        const rawItems = Array.isArray(res?.items) ? res.items : [];
        if (rawItems.length > 0) {
          writeCachedHomeProjects(rawItems);
        }
        const mapped = rawItems.map(mapProjectToFrontend).filter(Boolean);
        setProjects(mapped);
        hasVisibleProjectsRef.current = mapped.length > 0;
        setError(null);
        setLoading(false);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        if (!hasVisibleProjectsRef.current) {
          setError(err?.message || 'Unable to load properties.');
        }
        setLoading(false);
      });
    return () => controller.abort();
  }, [refreshTick]);

  const {
    featuredFlats,
    featuredVillas,
    featuredCommercial,
    featuredPlots,
    customCategorySections,
  } = useMemo(() => {
    const sortFeaturedFirst = (list) =>
      [...list].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));

    const buckets = { flats: [], villas: [], commercial: [], plots: [] };
    const customMap = new Map();

    for (const item of projects) {
      const bucket = matchCategoryBucket(item.category);
      if (buckets[bucket]) {
        buckets[bucket].push(item);
      } else {
        const key = item.category || 'Featured Properties';
        if (!customMap.has(key)) {
          customMap.set(key, {
            name: key,
            slug:
              item.categorySlug ||
              key.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
            items: [],
          });
        }
        customMap.get(key).items.push(item);
      }
    }

    const customSections = Array.from(customMap.values()).map((section) => ({
      ...section,
      items: sortFeaturedFirst(section.items).slice(0, 3),
    }));

    return {
      featuredFlats: sortFeaturedFirst(buckets.flats).slice(0, 3),
      featuredVillas: sortFeaturedFirst(buckets.villas).slice(0, 3),
      featuredCommercial: sortFeaturedFirst(buckets.commercial).slice(0, 3),
      featuredPlots: sortFeaturedFirst(buckets.plots).slice(0, 3),
      customCategorySections: customSections,
    };
  }, [projects]);

  return (
    <div className="bg-white">
      <SeoHead
        title="Property Sapphire | Premium Flats, Villas, Plots & Commercial Properties in Bangalore"
        description="Discover premium flats, villas, residential plots and commercial properties in Bangalore with Property Sapphire. Explore properties and find your ideal investment."
        canonicalUrl="/"
        structuredData={HOME_STRUCTURED_DATA}
      />
      {/* ======================================================== */}
      {/* 1. LUXURY HERO SECTION WITH SEARCH BAR                   */}
      {/* ======================================================== */}
      <section className="relative min-h-[660px] lg:min-h-[720px] flex items-center justify-center overflow-hidden bg-[#102B50]">
        {/* High-Resolution Luxury Architectural Background Image */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80"
            srcSet="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=768&q=75 768w, https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80 1200w, https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80 1600w"
            sizes="100vw"
            width={1600}
            height={900}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            alt="Property Sapphire Luxury Architecture"
            className="w-full h-full object-cover object-center transform scale-105 filter brightness-90"
          />
          {/* Sapphire Gradient Overlays */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#102B50]/95 via-[#102B50]/80 to-[#174A85]/75" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#102B50] via-transparent to-black/30" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 text-center">
          {/* Trust Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[#C6A15B] text-xs font-bold tracking-widest uppercase mb-6 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-[#C6A15B] animate-pulse" />
            <span>India's Premier Luxury Real Estate Marketplace</span>
          </div>

          {/* Main Heading */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.15] max-w-4xl mx-auto mb-6 font-heading">
            Discover Your Dream Property with{' '}
            <span className="text-gold-gradient">Property Sapphire</span>
          </h1>

          {/* Supporting Text */}
          <p className="text-base sm:text-xl text-slate-200/90 font-light max-w-2xl mx-auto mb-10 leading-relaxed font-sans">
            Explore premium flats, villas, plots and commercial spaces across India's leading real estate destinations.
          </p>

          {/* Two Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4 mb-14">
            <Link
              to="/flats"
              className="px-8 py-3.5 rounded-full bg-[#174A85] hover:bg-[#1f5ea6] text-white font-bold text-sm tracking-wide transition-all shadow-lg hover:shadow-xl border border-white/20 flex items-center gap-2"
            >
              <span>Explore Properties</span>
              <ArrowRight className="w-4 h-4 text-[#C6A15B]" />
            </Link>

            <button
              type="button"
              onClick={() => openEnquiryModal('Hero Enquire Now Consultation', 'Flats')}
              className="enquiry-pulse-btn px-8 py-3.5 rounded-full text-sm font-bold tracking-wide flex items-center gap-2 shadow-xl cursor-pointer"
            >
              <span>Enquire Now</span>
              <MessageCircle className="w-4 h-4" />
            </button>
          </div>

          {/* Glassmorphic Property Search Bar */}
          <div className="max-w-4xl mx-auto">
            <PropertySearch projects={projects} />
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 2. TRUSTED BUILDERS MARQUEE                              */}
      {/* ======================================================== */}
      <BuildersMarquee />

      {/* ======================================================== */}
      {/* API ERROR STATE (IF PROJECTS FAIL TO LOAD)               */}
      {/* ======================================================== */}
      {!loading && error && (
        <section className="py-12 bg-white">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center py-10 bg-slate-50 rounded-2xl border border-slate-200">
              <AlertCircle className="w-8 h-8 text-rose-500 mx-auto mb-2" />
              <p className="text-sm text-slate-600 mb-4">{error}</p>
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  setError(null);
                  setRefreshTick((t) => t + 1);
                }}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#102B50] text-white text-xs font-bold cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ======================================================== */}
      {/* 3. FEATURED RESIDENTIAL FLATS SECTION                    */}
      {/* ======================================================== */}
      {(loading || featuredFlats.length > 0) && (
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-14">
              <span className="text-xs font-bold uppercase tracking-widest text-[#C6A15B] mb-2 block">
                Premium Residential Enclaves
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#102B50] font-heading mb-3">
                FEATURED RESIDENTIAL FLATS
              </h2>
              <LuxuryDivider />
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Find your ideal home from some of the most promising residential developments.
              </p>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-96 rounded-2xl bg-slate-100 animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
                {featuredFlats.map((flat) => (
                  <FlatCard key={flat.id} flat={flat} />
                ))}
              </div>
            )}

            <div className="text-center">
              <Link
                to="/flats"
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full border-2 border-[#102B50] text-[#102B50] hover:bg-[#102B50] hover:text-white font-bold text-xs uppercase tracking-wider transition-all"
              >
                <span>View All Residential Flats</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ======================================================== */}
      {/* 4. FEATURED LUXURY VILLAS SECTION                        */}
      {/* ======================================================== */}
      {(loading || featuredVillas.length > 0) && (
        <section className="py-20 bg-[#F5F7FA] border-t border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-14">
              <span className="text-xs font-bold uppercase tracking-widest text-[#C6A15B] mb-2 block">
                Private Estates & Presidential Residences
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#102B50] font-heading mb-3">
                EXCLUSIVE LUXURY VILLAS
              </h2>
              <LuxuryDivider />
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Experience exceptional living with thoughtfully designed luxury villas and private gardens.
              </p>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-96 rounded-2xl bg-slate-200/70 animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
                {featuredVillas.map((villa) => (
                  <VillaCard key={villa.id} villa={villa} />
                ))}
              </div>
            )}

            <div className="text-center">
              <Link
                to="/villas"
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#102B50] hover:bg-[#174A85] text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md"
              >
                <span>Explore All Luxury Villa Estates</span>
                <ArrowRight className="w-4 h-4 text-[#C6A15B]" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ======================================================== */}
      {/* 5. COMMERCIAL PROPERTY HIGHLIGHTS                        */}
      {/* ======================================================== */}
      {(loading || featuredCommercial.length > 0) && (
        <section className="py-20 bg-white border-t border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-14">
              <span className="text-xs font-bold uppercase tracking-widest text-[#174A85] mb-2 block">
                Corporate Headquarters & Tech Parks
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#102B50] font-heading mb-3">
                PREMIUM COMMERCIAL & OFFICE SPACES
              </h2>
              <LuxuryDivider />
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Find the right commercial property for your business, investment, or expansion.
              </p>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-96 rounded-2xl bg-slate-100 animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
                {featuredCommercial.map((c) => (
                  <CommercialCard key={c.id} commercial={c} />
                ))}
              </div>
            )}

            <div className="text-center">
              <Link
                to="/commercial"
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full border-2 border-[#102B50] text-[#102B50] hover:bg-[#102B50] hover:text-white font-bold text-xs uppercase tracking-wider transition-all"
              >
                <span>Explore All Commercial Campuses</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ======================================================== */}
      {/* 6. FEATURED PLOTS & LAND DEVELOPMENTS                    */}
      {/* ======================================================== */}
      {(loading || featuredPlots.length > 0) && (
        <section className="py-20 bg-[#F5F7FA] border-t border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-14">
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 mb-2 block">
                Clear-Title Plotted Developments
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#102B50] font-heading mb-3">
                FIND THE PERFECT PLOT FOR YOUR FUTURE
              </h2>
              <LuxuryDivider />
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Curated residential plotted developments with verified statutory approvals and gated infrastructure.
              </p>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-96 rounded-2xl bg-slate-200/70 animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
                {featuredPlots.map((plot) => (
                  <PlotCard key={plot.id} plot={plot} />
                ))}
              </div>
            )}

            <div className="text-center">
              <Link
                to="/plots"
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#102B50] hover:bg-[#174A85] text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md"
              >
                <span>Explore All Plotted Land Assets</span>
                <ArrowRight className="w-4 h-4 text-[#C6A15B]" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ======================================================== */}
      {/* DYNAMIC CUSTOM CATEGORIES (e.g. Movie Theater, etc.)     */}
      {/* ======================================================== */}
      {!loading &&
        customCategorySections.map((section, idx) => (
          <section
            key={section.name}
            className={`py-20 border-t border-slate-200/80 ${
              idx % 2 === 0 ? 'bg-white' : 'bg-[#F5F7FA]'
            }`}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-3xl mx-auto mb-14">
                <span className="text-xs font-bold uppercase tracking-widest text-[#C6A15B] mb-2 block">
                  Curated Property Collection
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-[#102B50] font-heading mb-3 uppercase">
                  {section.name}
                </h2>
                <LuxuryDivider />
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  Explore verified {section.name} opportunities curated by Property Sapphire.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
                {section.items.map((item) => (
                  <PropertyCard key={item.id} property={item} />
                ))}
              </div>

              {section.slug && (
                <div className="text-center">
                  <Link
                    to={`/category/${section.slug}`}
                    className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full border-2 border-[#102B50] text-[#102B50] hover:bg-[#102B50] hover:text-white font-bold text-xs uppercase tracking-wider transition-all"
                  >
                    <span>Explore All {section.name}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              )}
            </div>
          </section>
        ))}

      {/* ======================================================== */}
      {/* 7. PROPERTY VIDEO SHOWCASE                               */}
      {/* ======================================================== */}
      <VideoShowcase />

      {/* ======================================================== */}
      {/* 8. CUSTOMER TESTIMONIALS AND REVIEWS                     */}
      {/* ======================================================== */}
      <TestimonialsSection />

      {/* ======================================================== */}
      {/* 9. WHY CHOOSE PROPERTY SAPPHIRE?                         */}
      {/* ======================================================== */}
      <WhyChooseUs />

      {/* ======================================================== */}
      {/* 10. HOME LOAN EMI CALCULATOR                             */}
      {/* ======================================================== */}
      <HomeLoanEmiCalculator />

      {/* ======================================================== */}
      {/* 11. ENQUIRY CALLOUT BANNER                               */}
      {/* ======================================================== */}
      <EnquiryCallout />
    </div>
  );
};

export default HomePage;
