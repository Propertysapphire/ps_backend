import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import PropertyCarousel from '../common/PropertyCarousel';
import StatusBadge from '../common/StatusBadge';
import { useModalContext } from '../../context/ModalContext';
import { getPropertyDetailPath } from '../../services/propertyMapper';

export const PlotCard = ({ plot, className = '' }) => {
  const { openEnquiryModal } = useModalContext();

  if (!plot) return null;

  const detailPath = getPropertyDetailPath(plot);

  const hasAvailableSizes = Boolean(plot.availableSizes?.trim());
  const hasApprovals = Boolean(plot.approvals?.trim());

  return (
    <div
      className={`rounded-2xl border border-slate-200/90 overflow-hidden bg-white shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between min-w-0 group ${className}`}
    >
      <PropertyCarousel
        images={plot.images}
        projectName={plot.name}
        projectId={plot.numericId}
        imageCount={plot.imageCount}
        location={plot.location}
        category={plot.category}
      />

      <div className="p-6 flex-1 min-w-0 flex flex-col justify-between">
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-bold text-[#174A85] tracking-wider uppercase wrap-anywhere min-w-0">
              {plot.builder}
            </span>
            <StatusBadge status={plot.status} statusType={plot.statusType} />
          </div>

          <Link to={detailPath} className="block">
            <h3 className="text-xl font-bold text-[#102B50] group-hover:text-[#174A85] transition-colors mb-1.5 font-heading">
              {plot.name}
            </h3>
          </Link>

          <p className="text-sm text-slate-500 flex items-center gap-1.5 mb-3">
            <MapPin className="w-4 h-4 text-[#C6A15B] shrink-0" />
            <span>{plot.location}</span>
          </p>

          {(hasAvailableSizes || hasApprovals) && (
            <div className="p-2.5 rounded-lg bg-emerald-50/50 border border-emerald-100 text-xs mb-3 space-y-1">
              {hasAvailableSizes && (
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <span className="text-slate-500 font-medium">Available Sizes:</span>
                  <span className="font-bold text-[#102B50] wrap-anywhere">{plot.availableSizes}</span>
                </div>
              )}
              {hasApprovals && (
                <div
                  className={`text-[11px] text-emerald-800 font-semibold truncate ${hasAvailableSizes ? 'pt-1 border-t border-emerald-100/60' : ''} flex items-center`}
                >
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5" />
                  <span>{plot.approvals}</span>
                </div>
              )}
            </div>
          )}

          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4">
            {plot.description}
          </p>

          {/* Infrastructure Amenities */}
          {plot.amenities && (
            <div className="border-t border-slate-100 pt-3 mb-4">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                Plotted Infrastructure
              </div>
              <div className="flex flex-wrap gap-1.5">
                {plot.amenities.slice(0, 3).map((a, i) => (
                  <span
                    key={i}
                    className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium"
                  >
                    {a}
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
              Starting Price
            </span>
            <span className="text-base font-extrabold text-[#102B50] wrap-anywhere">
              {plot.priceLabel}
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
              onClick={() => openEnquiryModal(plot.name, plot.category || 'Plots')}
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

export default PlotCard;
