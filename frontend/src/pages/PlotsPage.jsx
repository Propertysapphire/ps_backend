import React, { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowRight, Layers, RefreshCw } from 'lucide-react';
import LuxuryDivider from '../components/common/LuxuryDivider';
import SeoHead from '../components/common/SeoHead';
import { buildBreadcrumbSchema } from '../utils/structuredData';

const PLOTS_BREADCRUMB = buildBreadcrumbSchema([
  { name: 'Home', path: '/' },
  { name: 'Plotted Lands', path: '/plots' },
]);
import PropertyFilters from '../components/common/PropertyFilters';
import PlotCard from '../components/cards/PlotCard';
import { useModalContext } from '../context/ModalContext';
import { useCategoryProperties } from '../hooks/useCategoryProperties';
import { getProjectCityNames } from '../utils/locationUtils';

export const PlotsPage = () => {
  const [searchParams] = useSearchParams();
  const { openEnquiryModal } = useModalContext();
  const { properties: ALL_PLOTS, loading, error, retry } = useCategoryProperties('plots');

  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState(
    () => searchParams.get('location') || 'all'
  );
  const [budgetFilter, setBudgetFilter] = useState(
    () => searchParams.get('budget') || 'all'
  );
  const [sortBy, setSortBy] = useState('default');

  const cities = useMemo(() => {
    return ['All', ...getProjectCityNames(ALL_PLOTS)];
  }, [ALL_PLOTS]);

  const filteredPlots = useMemo(() => {
    return ALL_PLOTS
      .filter((item) => {
        const q = searchQuery.toLowerCase().trim();
        const matchesQuery =
          !q ||
          item.name.toLowerCase().includes(q) ||
          item.builder.toLowerCase().includes(q) ||
          item.location.toLowerCase().includes(q);

        const matchesLocation =
          locationFilter === 'all' ||
          (item.city && item.city.toLowerCase() === locationFilter.toLowerCase()) ||
          item.location.toLowerCase().includes(locationFilter.toLowerCase());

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
  }, [ALL_PLOTS, searchQuery, locationFilter, budgetFilter, sortBy]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setLocationFilter('all');
    setBudgetFilter('all');
    setSortBy('default');
  };

  return (
    <div className="bg-[#F5F7FA] min-h-screen">
      <SeoHead
        title="Residential Plots for Sale in Bangalore | Property Sapphire"
        description="Find RERA-approved residential plots and gated plotted developments in Bangalore with clear titles and modern infrastructure on Property Sapphire."
        canonicalUrl="/plots"
        structuredData={PLOTS_BREADCRUMB}
      />
      <section className="bg-gradient-to-r from-[#102B50] via-[#174A85] to-[#102B50] text-white py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto text-center">
          <div className="flex items-center justify-center gap-2 text-xs text-slate-300 mb-4">
            <Link to="/" className="hover:text-[#C6A15B] transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#C6A15B] font-bold">Plotted Lands</span>
          </div>

          <span className="text-xs font-bold uppercase tracking-widest text-[#059669] mb-2 block">
            Clear-Title Plotted Developments
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold font-heading mb-4">
            FIND THE PERFECT PLOT FOR YOUR FUTURE
          </h1>
          <LuxuryDivider />
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl mx-auto leading-relaxed">
            Curated residential plotted developments with verified statutory approvals (BMRDA, BDA, DTCP) and world-class gated infrastructure.
          </p>
        </div>
      </section>

      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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

        <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-xl font-bold text-[#102B50] font-heading">
              Plotted Developments ({filteredPlots.length} of {ALL_PLOTS.length})
            </h2>
            <p className="text-xs text-slate-500">
              Clear statutory land titles with asphalt roads, underground cabling & water lines
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              openEnquiryModal('Plotted Communities Due Diligence', 'Plots')
            }
            className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#102B50] hover:bg-[#174A85] text-white text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer"
          >
            <span>Download Master Dossier</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#C6A15B]" />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-96 rounded-2xl bg-slate-200/70 animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="py-16 text-center bg-white rounded-3xl border border-slate-200 my-8 p-6">
            <AlertCircle className="w-12 h-12 mx-auto text-rose-500 mb-3" />
            <h3 className="text-lg font-bold text-[#102B50] mb-1 font-heading">
              Unable to load plotted developments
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
        ) : filteredPlots.length === 0 ? (
          <div className="py-20 text-center bg-white rounded-3xl border border-slate-200 my-8">
            <Layers className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <h3 className="text-lg font-bold text-[#102B50] mb-1 font-heading">
              No matching plotted developments found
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
            {filteredPlots.map((plot) => (
              <PlotCard key={plot.id} plot={plot} />
            ))}
          </div>
        )}

        <div className="mt-14 text-center">
          <button
            type="button"
            onClick={() =>
              openEnquiryModal('Plotted Communities Due Diligence', 'Plots')
            }
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#102B50] hover:bg-[#174A85] text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md cursor-pointer"
          >
            <span>Download Master Plotted Layouts & Title Clearance Dossier</span>
            <ArrowRight className="w-4 h-4 text-[#C6A15B]" />
          </button>
        </div>
      </section>
    </div>
  );
};

export default PlotsPage;
