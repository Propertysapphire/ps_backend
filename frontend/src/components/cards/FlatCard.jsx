import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import PropertyCarousel from '../common/PropertyCarousel';
import StatusBadge from '../common/StatusBadge';
import { useModalContext } from '../../context/ModalContext';
import { getPropertyDetailPath } from '../../services/propertyMapper';

export const FlatCard = ({ flat, className = '' }) => {
  const { openEnquiryModal } = useModalContext();

  if (!flat) return null;

  const detailPath = getPropertyDetailPath(flat);

  return (
    <div
      className={`rounded-2xl border border-slate-200/90 overflow-hidden bg-white shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between min-w-0 group ${className}`}
    >
      {/* Image Carousel */}
      <PropertyCarousel
        images={flat.images}
        projectName={flat.name}
        projectId={flat.numericId}
        imageCount={flat.imageCount}
        location={flat.location}
        category={flat.category}
      />

      {/* Card Body */}
      <div className="p-6 flex-1 min-w-0 flex flex-col justify-between">
        <div className="min-w-0">
          {/* Builder & Status */}
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-bold text-[#174A85] tracking-wider uppercase wrap-anywhere min-w-0">
              {flat.builder}
            </span>
            <StatusBadge status={flat.status} statusType={flat.statusType} />
          </div>

          {/* Project Title with Link */}
          <Link to={detailPath} className="block">
            <h3 className="text-xl font-bold text-[#102B50] group-hover:text-[#174A85] transition-colors mb-1.5 font-heading">
              {flat.name}
            </h3>
          </Link>

          {/* Location */}
          <p className="text-sm text-slate-500 flex items-center gap-1.5 mb-3">
            <MapPin className="w-4 h-4 text-[#C6A15B] shrink-0" />
            <span>{flat.location}</span>
          </p>

          {/* Configurations & Area */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {flat.configurations?.map((cfg) => (
              <span
                key={cfg}
                className="text-xs px-2.5 py-1 rounded-md bg-[#F5F7FA] text-[#202A35] font-semibold border border-slate-200/80"
              >
                {cfg}
              </span>
            ))}
            {flat.area && (
              <span className="text-xs px-2.5 py-1 rounded-md bg-blue-50 text-blue-800 font-semibold border border-blue-100">
                {flat.area}
              </span>
            )}
          </div>

          {/* Short Description */}
          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4">
            {flat.description}
          </p>

          {/* Key Amenities Highlights */}
          {flat.amenities && (
            <div className="border-t border-slate-100 pt-3 mb-4">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                Key Highlights
              </div>
              <div className="flex flex-wrap gap-1.5">
                {flat.amenities.slice(0, 3).map((a, i) => (
                  <span
                    key={i}
                    className="text-[11px] px-2 py-0.5 rounded bg-amber-50/70 text-amber-900 border border-amber-200/60 flex items-center gap-1"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C6A15B]" />
                    {a}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Pricing & Dual Action Buttons */}
        <div className="border-t border-slate-100 pt-4 mt-2 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-[11px] uppercase tracking-wider text-slate-400 block font-semibold">
              Starting Price
            </span>
            <span className="text-base font-extrabold text-[#102B50] wrap-anywhere">
              {flat.startingPrice}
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
              onClick={() => openEnquiryModal(flat.name, flat.category || 'Flats')}
              className="px-3.5 py-2 rounded-lg bg-[#102B50] hover:bg-[#174A85] text-white text-xs font-bold tracking-wide transition-all shadow hover:shadow-md flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <span>Get Best Price</span>
              <ArrowRight className="w-3 h-3 text-[#C6A15B]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FlatCard;
