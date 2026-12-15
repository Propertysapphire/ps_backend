import React, { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowRight, Layers, RefreshCw } from 'lucide-react';
import LuxuryDivider from '../components/common/LuxuryDivider';
import SeoHead from '../components/common/SeoHead';
import { buildBreadcrumbSchema } from '../utils/structuredData';

const FLATS_BREADCRUMB = buildBreadcrumbSchema([
  { name: 'Home', path: '/' },
  { name: 'Residential Flats', path: '/flats' },
]);
import PropertyFilters from '../components/common/PropertyFilters';
import FlatCard from '../components/cards/FlatCard';
import { useModalContext } from '../context/ModalContext';
import { useCategoryProperties } from '../hooks/useCategoryProperties';
import { getProjectCityNames } from '../utils/locationUtils';

export const FlatsPage = () => {
  const [searchParams] = useSearchParams();
  const { openEnquiryModal } = useModalContext();
  const { properties: ALL_FLATS, loading, error, retry } = useCategoryProperties('flats');

  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState(
    () => searchParams.get('location') || 'all'
  );
  const [budgetFilter, setBudgetFilter] = useState(
    () => searchParams.get('budget') || 'all'
  );
  const [sortBy, setSortBy] = useState('default');

  const cities = useMemo(() => {
    return ['All', ...getProjectCityNames(ALL_FLATS)];
  }, [ALL_FLATS]);

  // Filtering & Sorting Logic
  const filteredFlats = useMemo(() => {
    return ALL_FLATS
      .filter((item) => {
        // Search query
        const q = searchQuery.toLowerCase().trim();
        const matchesQuery =
          !q ||
          item.name.toLowerCase().includes(q) ||
          item.builder.toLowerCase().includes(q) ||
          item.location.toLowerCase().includes(q);

        // Location
        const matchesLocation =
          locationFilter === 'all' ||
          (item.city && item.city.toLowerCase() === locationFilter.toLowerCase()) ||
          item.location.toLowerCase().includes(locationFilter.toLowerCase());

        // Budget
        let matchesBudget = true;
        const price = item.rawPrice || 0;
        if (budgetFilter === 'under-1.5cr') matchesBudget = price < 15000000;
        else if (budgetFilter === '1.5cr-3cr') matchesBudget = price >= 15000000 && price <= 30000000;
        else if (budgetFilter === '3cr-7cr') matchesBudget = price >= 30000000 && price <= 70000000;
        else if (budgetFilter === 'ultra-luxury') matchesBudget = price > 70000000;

        return matchesQuery && matchesLocation && matchesBudget;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return (a.rawPrice || 0) - (b.rawPrice || 0);
        if (sortBy === 'price-desc') return (b.rawPrice || 0) - (a.rawPrice || 0);
        if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
        return 0;
      });
  }, [ALL_FLATS, searchQuery, locationFilter, budgetFilter, sortBy]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setLocationFilter('all');
    setBudgetFilter('all');
    setSortBy('default');
  };

  return (
    <div className="bg-white min-h-screen">
      <SeoHead
        title="Flats for Sale in Bangalore | Property Sapphire"
        description="Explore premium 2, 3 & 4 BHK flats and luxury apartments for sale in Bangalore with RERA verification, floor plans, and pricing on Property Sapphire."
        canonicalUrl="/flats"
        structuredData={FLATS_BREADCRUMB}
      />
      {/* Header Banner */}
      <section className="bg-gradient-to-r from-[#102B50] via-[#174A85] to-[#102B50] text-white py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto text-center">
          <div className="flex items-center justify-center gap-2 text-xs text-slate-300 mb-4">
            <Link to="/" className="hover:text-[#C6A15B] transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#C6A15B] font-bold">Residential Flats</span>
          </div>

          <span className="text-xs font-bold uppercase tracking-widest text-[#C6A15B] mb-2 block">
            Premium Residential Enclaves
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold font-heading mb-4">
            EXPLORE ONGOING RESIDENTIAL FLATS
          </h1>
          <LuxuryDivider />
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl mx-auto leading-relaxed">
            Discover verified 2, 3, 4 BHK luxury residences and signature penthouses from India's premier developers with clear titles and world-class lifestyle amenities.
          </p>
        </div>
      </section>

      {/* Main Listing Section */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Filter Controls */}
        <PropertyFilters
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          locationFilter={locationFilter}
          onLocationChange={setLocationFilter}
          budgetFilter={budgetFilter}
          onBudgetChange={setBudgetFilter}
          sortBy={sortBy}
          onSortChange={setSortBy}
          onResetFilters={handleResetFilters}
          cities={cities}
        />

        {/* Section Heading & Counter */}
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-xl font-bold text-[#102B50] font-heading">
              Residential Projects ({filteredFlats.length} of {ALL_FLATS.length})
            </h2>
            <p className="text-xs text-slate-500">
              Verified legal approvals & immediate/ongoing possession status
            </p>
          </div>

          <button
            type="button"
            onClick={() => openEnquiryModal('All Flats Price Comparison Request', 'Flats')}
            className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#102B50] text-[#102B50] hover:bg-[#102B50] hover:text-white text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
          >
            <span>Request Custom Price Sheet</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Property Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-96 rounded-2xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="py-16 text-center bg-slate-50 rounded-3xl border border-slate-200 my-8 p-6">
            <AlertCircle className="w-12 h-12 mx-auto text-rose-500 mb-3" />
            <h3 className="text-lg font-bold text-[#102B50] mb-1 font-heading">
              Unable to load residential flats
            </h3>
            <p className="text-xs text-slate-500 mb-6 max-w-sm mx-auto">{error}</p>
            <button
              type="button"
              onClick={retry}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#102B50] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Try Again
            </button>
          </div>
        ) : filteredFlats.length === 0 ? (
          <div className="py-20 text-center bg-slate-50 rounded-3xl border border-slate-200 my-8">
            <Layers className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <h3 className="text-lg font-bold text-[#102B50] mb-1 font-heading">
              No matching residential flats found
            </h3>
            <p className="text-xs text-slate-500 mb-6 max-w-sm mx-auto">
              Try adjusting your search criteria, location, or budget filters.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-6 py-2.5 rounded-full bg-[#102B50] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            {filteredFlats.map((flat) => (
              <FlatCard key={flat.id} flat={flat} />
            ))}
          </div>
        )}

        {/* Bottom Section CTA */}
        <div className="mt-14 text-center">
          <button
            type="button"
            onClick={() =>
              openEnquiryModal('All Residential Flats Consultation', 'Flats')
            }
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full border-2 border-[#102B50] text-[#102B50] hover:bg-[#102B50] hover:text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
          >
            <span>Request Custom Apartment Comparison & Price Sheet</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
    </div>
  );
};

export default FlatsPage;
