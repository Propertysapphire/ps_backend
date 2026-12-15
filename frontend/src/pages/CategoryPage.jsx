import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { AlertCircle, Layers, RefreshCw } from 'lucide-react';
import LuxuryDivider from '../components/common/LuxuryDivider';
import SeoHead from '../components/common/SeoHead';
import { buildBreadcrumbSchema } from '../utils/structuredData';
import PropertyFilters from '../components/common/PropertyFilters';
import PropertyCard from '../components/cards/PropertyCard';
import { fetchCategories, fetchProjects } from '../services/api';
import { mapProjectToFrontend } from '../services/propertyMapper';
import { getProjectCityNames } from '../utils/locationUtils';

export const CategoryPage = () => {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();

  const [category, setCategory] = useState(null);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState(
    () => searchParams.get('location') || 'all',
  );
  const [budgetFilter, setBudgetFilter] = useState(
    () => searchParams.get('budget') || 'all',
  );
  const [sortBy, setSortBy] = useState('default');

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      try {
        const [catRes, projRes] = await Promise.all([
          fetchCategories({ status: true, limit: 50 }, { signal }),
          fetchProjects({ limit: 50, sortBy: 'newest' }, { signal }),
        ]);
        if (signal.aborted) return;

        const matched = (catRes?.items || []).find(
          (c) =>
            c.slug?.toLowerCase() === String(slug || '').toLowerCase() ||
            c.name?.toLowerCase() === String(slug || '').toLowerCase(),
        );
        setCategory(matched || null);

        if (!matched) {
          setProperties([]);
          setLoading(false);
          return;
        }

        const mapped = (projRes?.items || [])
          .map(mapProjectToFrontend)
          .filter((item) => item && item.categoryId === matched.id);

        setProperties(mapped);
        setLoading(false);
      } catch (err) {
        if (signal.aborted) return;
        setError(err?.message || 'Unable to load properties.');
        setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, [slug, refreshTick]);

  const cities = useMemo(() => {
    return ['All', ...getProjectCityNames(properties)];
  }, [properties]);

  const filtered = useMemo(() => {
    return properties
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
  }, [properties, searchQuery, locationFilter, budgetFilter, sortBy]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setLocationFilter('all');
    setBudgetFilter('all');
    setSortBy('default');
  };

  const title = category?.name || String(slug || 'Category').replace(/-/g, ' ');
  const isMissingCategory = !loading && !error && !category;
  const categorySlug = category?.slug || String(slug || '').trim();
  const seoTitle = isMissingCategory
    ? 'Category Not Found | Property Sapphire'
    : `${title} for Sale | Property Sapphire`;
  const seoDescription = isMissingCategory
    ? 'The requested property category could not be found on Property Sapphire.'
    : `Explore verified ${title.toLowerCase()} properties with Property Sapphire. Compare locations, pricing, amenities, and schedule a private site visit.`;

  const categoryBreadcrumb = useMemo(() => {
    if (isMissingCategory || !categorySlug) return null;
    return buildBreadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: title, path: `/category/${encodeURIComponent(categorySlug)}` },
    ]);
  }, [isMissingCategory, categorySlug, title]);

  return (
    <div className="bg-white min-h-screen">
      <SeoHead
        title={seoTitle}
        description={seoDescription}
        canonicalUrl={categorySlug ? `/category/${encodeURIComponent(categorySlug)}` : '/'}
        robots={isMissingCategory ? 'noindex, nofollow' : undefined}
        structuredData={categoryBreadcrumb}
      />
      <section className="bg-gradient-to-r from-[#102B50] via-[#174A85] to-[#102B50] text-white py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto text-center">
          <div className="flex items-center justify-center gap-2 text-xs text-slate-300 mb-4">
            <Link to="/" className="hover:text-[#C6A15B] transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#C6A15B] font-bold capitalize">{title}</span>
          </div>

          <span className="text-xs font-bold uppercase tracking-widest text-[#C6A15B] mb-2 block">
            Curated Property Collection
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold font-heading mb-4 uppercase">
            {title}
          </h1>
          <LuxuryDivider />
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl mx-auto leading-relaxed">
            Explore verified {title} listings curated by Property Sapphire.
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
          <h2 className="text-xl font-bold text-[#102B50] font-heading capitalize">
            {title} ({filtered.length} of {properties.length})
          </h2>
        </div>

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
              Unable to load {title}
            </h3>
            <p className="text-xs text-slate-500 mb-6 max-w-sm mx-auto">{error}</p>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setError(null);
                setRefreshTick((t) => t + 1);
              }}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#102B50] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Try Again
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center bg-slate-50 rounded-3xl border border-slate-200 my-8">
            <Layers className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <h3 className="text-lg font-bold text-[#102B50] mb-1 font-heading">
              No matching properties found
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
            {filtered.map((item) => (
              <PropertyCard key={item.id} property={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default CategoryPage;
