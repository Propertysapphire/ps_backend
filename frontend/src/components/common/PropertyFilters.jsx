import React from 'react';
import { Search, ArrowUpDown, X } from 'lucide-react';
import { getUniqueCityNames } from '../../utils/locationUtils';

export const PropertyFilters = ({
  searchQuery,
  onSearchChange,
  locationFilter,
  onLocationChange,
  budgetFilter,
  onBudgetChange,
  sortBy,
  onSortChange,
  onResetFilters,
  cities = ['All', 'Bengaluru', 'Mumbai', 'Delhi NCR', 'Pune', 'Hyderabad'],
}) => {
  const uniqueCities = getUniqueCityNames(cities);
  const selectedLocation =
    locationFilter === 'all'
      ? 'all'
      : uniqueCities.find(
          (city) => city.toLowerCase() === locationFilter.trim().toLowerCase(),
        ) || locationFilter;
  const isFiltered =
    Boolean(searchQuery) ||
    locationFilter !== 'all' ||
    budgetFilter !== 'all' ||
    sortBy !== 'default';

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm mb-8 space-y-4">
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Search input */}
        <div className="relative flex-1">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by project name, builder, or location..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-[#C6A15B] bg-slate-50/50"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter Dropdowns */}
        <div className="flex items-center gap-3 flex-wrap">
          {/* City / Location */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-400 font-semibold hidden sm:inline">Location:</span>
            <select
              value={selectedLocation}
              onChange={(e) => onLocationChange(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white focus:outline-none focus:border-[#C6A15B] cursor-pointer"
            >
              <option value="all">All Locations</option>
              {uniqueCities.map((city) => (
                <option key={city.toLowerCase()} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

          {/* Budget */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-400 font-semibold hidden sm:inline">Budget:</span>
            <select
              value={budgetFilter}
              onChange={(e) => onBudgetChange(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white focus:outline-none focus:border-[#C6A15B] cursor-pointer"
            >
              <option value="all">Any Budget</option>
              <option value="under-1.5cr">Under ₹1.5 Cr</option>
              <option value="1.5cr-3cr">₹1.5 Cr – ₹3.0 Cr</option>
              <option value="3cr-7cr">₹3.0 Cr – ₹7.0 Cr</option>
              <option value="ultra-luxury">₹7.0 Cr+ (Ultra Luxury)</option>
            </select>
          </div>

          {/* Sort */}
          <div className="flex items-center gap-1.5 text-xs">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white focus:outline-none focus:border-[#C6A15B] cursor-pointer"
            >
              <option value="default">Default Order</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A to Z</option>
            </select>
          </div>

          {/* Reset Filters */}
          {isFiltered && (
            <button
              type="button"
              onClick={onResetFilters}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PropertyFilters;
