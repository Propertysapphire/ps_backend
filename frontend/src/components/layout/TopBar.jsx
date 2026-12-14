import React from 'react';
import { Phone, Mail, ShieldCheck } from 'lucide-react';
import { CONTACT_INFO } from '../../utils/contactInfo';

export const TopBar = () => {
  return (
    <div className="bg-[#0A1D36] text-slate-300 text-xs border-b border-white/10 hidden md:block">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between">
        {/* Contact Advisory */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-1.5 text-slate-300">
            <Phone className="w-3.5 h-3.5 text-[#C6A15B]" />
            <span>
              Direct Advisory:{' '}
              <a
                href={CONTACT_INFO.primaryTel}
                className="font-bold text-white hover:text-[#C6A15B] transition-colors"
              >
                {CONTACT_INFO.primaryPhoneDisplay}
              </a>
              <span className="text-slate-500 mx-1.5">/</span>
              <a
                href={CONTACT_INFO.secondaryTel}
                className="font-bold text-white hover:text-[#C6A15B] transition-colors"
              >
                {CONTACT_INFO.secondaryPhoneDisplay}
              </a>
            </span>
          </div>
          <a
            href={`mailto:${CONTACT_INFO.email}`}
            className="flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors"
          >
            <Mail className="w-3.5 h-3.5 text-[#C6A15B]" />
            <span>{CONTACT_INFO.email}</span>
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
