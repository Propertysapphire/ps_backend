import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import PropertyCarousel from '../common/PropertyCarousel';
import StatusBadge from '../common/StatusBadge';
import { useModalContext } from '../../context/ModalContext';
import { getPropertyDetailPath } from '../../services/propertyMapper';

export const VillaCard = ({ villa, className = '' }) => {
  const { openEnquiryModal } = useModalContext();

  if (!villa) return null;

  const detailPath = getPropertyDetailPath(villa);

  const hasPlotArea = Boolean(villa.plotArea?.trim());
  const hasBuiltUpArea = Boolean(villa.builtUpArea?.trim());

  return (
    <div
      className={`rounded-2xl border border-slate-200/90 overflow-hidden bg-white shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between min-w-0 group ${className}`}
    >
      <PropertyCarousel
        images={villa.images}
        projectName={villa.name}
        projectId={villa.numericId}
        imageCount={villa.imageCount}
        location={villa.location}
        category={villa.category}
      />

      <div className="p-6 flex-1 min-w-0 flex flex-col justify-between">
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-bold text-[#174A85] tracking-wider uppercase wrap-anywhere min-w-0">
              {villa.builder}
            </span>
            <StatusBadge status={villa.status} statusType={villa.statusType} />
          </div>

          <Link to={detailPath} className="block">
            <h3 className="text-xl font-bold text-[#102B50] group-hover:text-[#174A85] transition-colors mb-1.5 font-heading">
              {villa.name}
            </h3>
          </Link>

          <p className="text-sm text-slate-500 flex items-center gap-1.5 mb-3">
            <MapPin className="w-4 h-4 text-[#C6A15B] shrink-0" />
            <span>{villa.location}</span>
          </p>

          {(hasPlotArea || hasBuiltUpArea) && (
            <div
              className={`grid ${hasPlotArea && hasBuiltUpArea ? 'grid-cols-2' : 'grid-cols-1'} gap-2 p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs mb-3`}
            >
              {hasPlotArea && (
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">
                    Plot Area
                  </span>
                  <span className="font-bold text-[#102B50]">{villa.plotArea}</span>
                </div>
              )}
              {hasBuiltUpArea && (
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">
                    Built-Up Area
                  </span>
                  <span className="font-bold text-[#102B50]">{villa.builtUpArea}</span>
                </div>
              )}
            </div>
          )}

          {/* Configurations */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {villa.configurations?.map((c) => (
              <span
                key={c}
                className="text-xs px-2.5 py-1 rounded-md bg-[#FDF8ED] text-[#947132] font-semibold border border-[#E5C378]/50"
              >
                {c}
              </span>
            ))}
          </div>

          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4">
            {villa.description}
          </p>

          {/* Facilities list */}
          {villa.facilities && (
            <div className="border-t border-slate-100 pt-3 mb-4">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                Luxury Amenities
              </div>
              <div className="flex flex-wrap gap-1.5">
                {villa.facilities.slice(0, 3).map((f, i) => (
                  <span
                    key={i}
                    className="text-[11px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200/60 flex items-center gap-1"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    {f}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Pricing & Actions */}
        <div className="border-t border-slate-100 pt-4 mt-2 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-[11px] uppercase tracking-wider text-slate-400 block font-semibold">
              Price Range
            </span>
            <span className="text-sm font-extrabold text-[#102B50] wrap-anywhere">
              {villa.priceRange}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={detailPath}
              className="px-3.5 py-2 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors whitespace-nowrap"
            >
              View Details
            </Link>

            <button
              type="button"
              onClick={() => openEnquiryModal(villa.name, villa.category || 'Villas')}
              className="px-3.5 py-2 rounded-lg bg-[#C6A15B] hover:bg-[#E5C378] text-[#102B50] text-xs font-bold tracking-wide transition-all shadow hover:shadow-md flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>Get Best Price</span>
              <ArrowRight className="w-3 h-3 text-[#102B50]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VillaCard;
