import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import PropertyCarousel from '../common/PropertyCarousel';
import { useModalContext } from '../../context/ModalContext';
import { getPropertyDetailPath } from '../../services/propertyMapper';

export const CommercialCard = ({ commercial, className = '' }) => {
  const { openEnquiryModal } = useModalContext();

  if (!commercial) return null;

  const detailPath = getPropertyDetailPath(commercial);

  const hasAvailableArea = Boolean(commercial.availableArea?.trim());
  const hasParking = Boolean(commercial.parking?.trim());

  return (
    <div
      className={`rounded-2xl border border-slate-200/90 overflow-hidden bg-white shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between min-w-0 group ${className}`}
    >
      <PropertyCarousel
        images={commercial.images}
        projectName={commercial.name}
        projectId={commercial.numericId}
        imageCount={commercial.imageCount}
        location={commercial.location}
        category={commercial.category}
      />

      <div className="p-6 flex-1 min-w-0 flex flex-col justify-between">
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-bold text-[#174A85] tracking-wider uppercase wrap-anywhere min-w-0">
              {commercial.builder}
            </span>
            <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold bg-blue-50 text-blue-700 border border-blue-200">
              Grade-A Commercial
            </span>
          </div>

          <Link to={detailPath} className="block">
            <h3 className="text-xl font-bold text-[#102B50] group-hover:text-[#174A85] transition-colors mb-1.5 font-heading">
              {commercial.name}
            </h3>
          </Link>

          <p className="text-sm text-slate-500 flex items-center gap-1.5 mb-3">
            <MapPin className="w-4 h-4 text-[#C6A15B] shrink-0" />
            <span>{commercial.location}</span>
          </p>

          {(hasAvailableArea || hasParking) && (
            <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs mb-3 space-y-1">
              {hasAvailableArea && (
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-slate-400 font-medium">Available Floor Area:</span>
                  <span className="font-bold text-[#102B50] wrap-anywhere">{commercial.availableArea}</span>
                </div>
              )}
              {hasParking && (
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-slate-400 font-medium">Parking Availability:</span>
                  <span className="font-bold text-slate-700 wrap-anywhere">{commercial.parking}</span>
                </div>
              )}
            </div>
          )}

          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4">
            {commercial.description}
          </p>

          {/* Campus Highlights */}
          {commercial.facilities && (
            <div className="border-t border-slate-100 pt-3 mb-4">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                Campus Highlights
              </div>
              <div className="flex flex-wrap gap-1.5">
                {commercial.facilities.slice(0, 3).map((f, i) => (
                  <span
                    key={i}
                    className="text-[11px] px-2 py-0.5 rounded bg-sky-50 text-sky-800 border border-sky-200/60"
                  >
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
              Pricing / Lease
            </span>
            <span className="text-sm font-extrabold text-[#102B50] wrap-anywhere">
              {commercial.priceLabel}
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
              onClick={() => openEnquiryModal(commercial.name, commercial.category || 'Commercial')}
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

export default CommercialCard;
