import React, { useEffect, useState } from 'react';
import { fetchBuilders } from '../../services/api';
import { useInViewTrigger } from '../../hooks/useInViewTrigger';

export const BuildersMarquee = () => {
  const [builders, setBuilders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { ref: sectionRef, hasEntered } = useInViewTrigger('250px 0px');

  useEffect(() => {
    if (!hasEntered) return undefined;

    const controller = new AbortController();
    fetchBuilders({ status: true, limit: 100 }, { signal: controller.signal })
      .then((res) => {
        if (!controller.signal.aborted) {
          setBuilders(res?.items || []);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err?.message || 'Unable to load developers.');
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, [hasEntered]);

  if (loading) {
    return (
      <section ref={sectionRef} className="py-12 bg-slate-50 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-4 overflow-hidden">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-16 w-56 rounded-xl bg-slate-200/70 animate-pulse shrink-0" />
          ))}
        </div>
      </section>
    );
  }

  if (error || builders.length === 0) {
    return null;
  }

  return (
    <section className="py-12 bg-slate-50 border-y border-slate-200/80 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 text-center">
        <h2 className="text-xs font-extrabold uppercase tracking-[0.25em] text-[#102B50]">
          OUR TRUSTED REAL ESTATE DEVELOPERS
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Verified project portfolios and developments from India's premier property developers.
        </p>
      </div>

      {/* Marquee Track Container */}
      <div className="marquee-container py-2 overflow-hidden relative">
        <div className="marquee-track flex items-center">
          {/* Render 2 identical sets for continuous infinite scroll */}
          {[...builders, ...builders].map((b, idx) => (
            <div
              key={`${b.id}-${idx}`}
              className="inline-flex items-center gap-3.5 px-6 py-3.5 mx-3 bg-white border border-slate-200/90 rounded-xl shadow-sm hover:shadow-md hover:border-[#C6A15B]/70 transition-all cursor-pointer group whitespace-nowrap"
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm tracking-wider text-white shadow-sm transition-transform group-hover:scale-105"
                style={{
                  background: `linear-gradient(135deg, ${b.color || '#102B50'}, #174A85)`,
                }}
              >
                {b.name
                  .split(' ')
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join('')}
              </div>
              <div className="text-left">
                <div className="font-bold text-sm text-[#102B50] group-hover:text-[#174A85] flex items-center gap-1.5">
                  <span>{b.name}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 font-medium">
                    Est. {b.established}
                  </span>
                </div>
                <div className="text-xs text-slate-400 group-hover:text-[#C6A15B] font-medium transition-colors">
                  {b.badge}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="text-center mt-4">
        <span className="text-[11px] text-slate-400 italic">
          * Developer brands whose verified projects may be listed on Property Sapphire. Presented for discovery and advisory reference.
        </span>
      </div>
    </section>
  );
};

export default BuildersMarquee;
