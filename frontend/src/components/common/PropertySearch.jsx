import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ChevronDown } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { fetchCategories, fetchProjects } from '../../services/api';
import { matchCategoryBucket } from '../../services/propertyMapper';
import { getProjectCityNames } from '../../utils/locationUtils';

export const PropertySearch = ({ className = '', projects = null }) => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [fetchedCities, setFetchedCities] = useState([]);
  const [propertyType, setPropertyType] = useState('Flats');
  const [location, setLocation] = useState('all');
  const [budget, setBudget] = useState('all');

  const cities = useMemo(() => {
    if (Array.isArray(projects)) {
      return getProjectCityNames(projects);
    }
    return fetchedCities;
  }, [projects, fetchedCities]);

  useEffect(() => {
    const controller = new AbortController();
    const requests = [
      fetchCategories({ status: true, limit: 50 }, { signal: controller.signal }),
    ];

    if (!Array.isArray(projects)) {
      requests.push(fetchProjects({ limit: 36 }, { signal: controller.signal }));
    }

    Promise.allSettled(requests).then(([catRes, projRes]) => {
      if (controller.signal.aborted) return;
      if (catRes?.status === 'fulfilled' && catRes.value?.items?.length) {
        setCategories(catRes.value.items);
        setPropertyType(catRes.value.items[0].name);
      }
      if (projRes?.status === 'fulfilled' && projRes.value?.items?.length) {
        setFetchedCities(getProjectCityNames(projRes.value.items));
      }
    });
    return () => controller.abort();
  }, [projects === null]);

  const handleSearch = (e) => {
    e.preventDefault();

    const bucket = matchCategoryBucket(propertyType);
    let targetRoute = '/flats';
    if (bucket === 'villas') targetRoute = '/villas';
    else if (bucket === 'commercial') targetRoute = '/commercial';
    else if (bucket === 'plots') targetRoute = '/plots';
    else {
      const matched = categories.find(
        (c) => c.name.toLowerCase() === propertyType.toLowerCase(),
      );
      if (matched?.slug) {
        targetRoute = `/category/${matched.slug}`;
      }
    }

    const params = new URLSearchParams();
    if (location !== 'all') params.append('location', location);
    if (budget !== 'all') params.append('budget', budget);

    const query = params.toString();
    const destination = query ? `${targetRoute}?${query}` : targetRoute;

    showToast(
      `Exploring ${propertyType} in ${location === 'all' ? 'all prime locations' : location}`,
      'info'
    );
    navigate(destination);
  };

  return (
    <div
      className={`bg-white/95 backdrop-blur-md p-4 sm:p-6 rounded-2xl border border-[#C6A15B]/30 shadow-2xl ${className}`}
    >
      <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
        {/* Property Type Dropdown */}
        <div>
          <label
            htmlFor="hero-property-type"
            className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5"
          >
            Property Type
          </label>
          <div className="relative">
            <select
              id="hero-property-type"
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              className="w-full pl-3.5 pr-8 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-[#102B50] focus:outline-none focus:border-[#C6A15B] appearance-none cursor-pointer"
            >
              {categories.length > 0 ? (
                categories.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))
              ) : (
                <>
                  <option value="Flats">Residential Flats</option>
                  <option value="Villas">Luxury Villas</option>
                  <option value="Office Space">Commercial Offices</option>
                  <option value="Plots">Residential Plots</option>
                </>
              )}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Location Dropdown */}
        <div>
          <label
            htmlFor="hero-location"
            className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5"
          >
            Location
          </label>
          <div className="relative">
            <select
              id="hero-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full pl-3.5 pr-8 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-[#102B50] focus:outline-none focus:border-[#C6A15B] appearance-none cursor-pointer"
            >
              <option value="all">All Major Cities</option>
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Budget Range Dropdown */}
        <div>
          <label
            htmlFor="hero-budget"
            className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5"
          >
            Budget Range
          </label>
          <div className="relative">
            <select
              id="hero-budget"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="w-full pl-3.5 pr-8 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-[#102B50] focus:outline-none focus:border-[#C6A15B] appearance-none cursor-pointer"
            >
              <option value="all">Any Budget</option>
              <option value="under-1.5cr">Under ₹1.5 Cr</option>
              <option value="1.5cr-3cr">₹1.5 Cr – ₹3.0 Cr</option>
              <option value="3cr-7cr">₹3.0 Cr – ₹7.0 Cr</option>
              <option value="ultra-luxury">₹7.0 Cr+ (Ultra Luxury)</option>
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Search Submit Button */}
        <div className="pt-2 sm:pt-5">
          <button
            type="submit"
            className="w-full py-2.5 px-6 rounded-xl bg-[#102B50] hover:bg-[#174A85] text-white font-bold text-sm tracking-wide transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer"
          >
            <Search className="w-4 h-4 text-[#C6A15B]" />
            <span>Search Now</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default PropertySearch;
