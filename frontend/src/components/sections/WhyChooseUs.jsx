import React from 'react';
import { ShieldCheck, Eye, Building2, UserCheck } from 'lucide-react';
import LuxuryDivider from '../common/LuxuryDivider';

export const WhyChooseUs = () => {
  const points = [
    {
      number: '1',
      title: 'Verified Property Information',
      desc: 'Every listing undergoes legal due diligence, title scrutiny, RERA approval checks, and floor-plan validation before showcase.',
      icon: ShieldCheck,
    },
    {
      number: '2',
      title: 'Transparent Property Guidance',
      desc: 'Objective price comparisons, transparent payment schedules, and clear disclosure of statutory timelines with zero hidden fees.',
      icon: Eye,
    },
    {
      number: '3',
      title: 'Wide Range of Options',
      desc: 'A comprehensive spectrum covering high-rise luxury apartments, signature golf villas, Grade-A IT campuses, and plotted enclaves.',
      icon: Building2,
    },
    {
      number: '4',
      title: 'Dedicated Assistance',
      desc: 'End-to-end guidance from a personal Senior Relationship Manager, from custom site inspections through to registry paperwork.',
      icon: UserCheck,
    },
  ];

  return (
    <section className="py-20 bg-white border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-widest text-[#C6A15B] mb-2 block">
            Our Value Proposition
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#102B50] font-heading mb-3">
            WHY CHOOSE PROPERTY SAPPHIRE?
          </h2>
          <LuxuryDivider />
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Delivering a refined real estate acquisition experience grounded in transparency, thorough verification, and dedicated support.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {points.map((pt) => {
            const Icon = pt.icon;
            return (
              <div
                key={pt.number}
                className="p-8 rounded-2xl bg-[#F5F7FA] border border-slate-200/80 hover:border-[#C6A15B]/60 transition-all hover:-translate-y-1 hover:shadow-lg group"
              >
                <div className="w-14 h-14 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-[#174A85] mb-6 shadow-sm group-hover:bg-[#102B50] group-hover:text-[#C6A15B] transition-all">
                  <Icon className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-[#102B50] mb-2 font-heading">
                  {pt.number}. {pt.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {pt.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
