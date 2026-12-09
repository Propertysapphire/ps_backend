import React from 'react';
import { Send } from 'lucide-react';
import { useModalContext } from '../../context/ModalContext';

export const EnquiryCallout = () => {
  const { openEnquiryModal } = useModalContext();

  return (
    <section className="py-16 bg-gradient-to-r from-[#102B50] via-[#174A85] to-[#102B50] text-white relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#C6A15B] mb-2 block">
            Personalized Property Search
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
            Looking for a specific configuration, floor plate, or location?
          </h2>
          <p className="text-sm text-slate-300 mt-1 max-w-xl">
            Speak with our real estate specialists to receive a tailored portfolio matching your exact budget and timeline.
          </p>
        </div>

        <div className="shrink-0">
          <button
            type="button"
            onClick={() => openEnquiryModal('Direct Advisory Consultation', 'Flats')}
            className="enquiry-pulse-btn px-8 py-4 rounded-full text-sm font-bold uppercase tracking-wider shadow-2xl flex items-center gap-2 cursor-pointer"
          >
            <span>Submit Custom Requirement</span>
            <Send className="w-4 h-4 text-[#102B50]" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default EnquiryCallout;
