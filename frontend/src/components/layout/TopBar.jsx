import React from 'react';
import { Phone, Mail, ShieldCheck } from 'lucide-react';

export const TopBar = () => {
  return (
    <div className="bg-[#0A1D36] text-slate-300 text-xs border-b border-white/10 hidden md:block">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between">
        {/* Contact Advisory */}
        <div className="flex items-center gap-6">
          <a
            href="tel:+918049207000"
            className="flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
          >
            <Phone className="w-3.5 h-3.5 text-[#C6A15B]" />
            <span>
              Direct Advisory: <strong className="text-white">+91 80 4920 7000</strong>
            </span>
          </a>
          <a
            href="mailto:enquiries@propertysapphire.com"
            className="flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
          >
            <Mail className="w-3.5 h-3.5 text-[#C6A15B]" />
            <span>enquiries@propertysapphire.com</span>
          </a>
        </div>

        {/* RERA Trust Badge */}
        <div className="flex items-center gap-4">
          <span className="text-emerald-400 flex items-center gap-1.5 font-medium select-none">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block mr-0.5" />
            <ShieldCheck className="w-3.5 h-3.5 inline-block text-emerald-400" />
            <span>RERA Verified Properties Only</span>
          </span>
        </div>
      </div>
    </div>
  );
};

export default TopBar;
