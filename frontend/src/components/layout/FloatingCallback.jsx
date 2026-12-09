import React from 'react';
import { PhoneCall } from 'lucide-react';
import { useModalContext } from '../../context/ModalContext';

export const FloatingCallback = () => {
  const { openEnquiryModal } = useModalContext();

  return (
    <div className="fixed bottom-6 left-6 z-30 flex flex-col gap-2">
      <button
        type="button"
        onClick={() => openEnquiryModal('Quick Floating Consultation', 'Flats')}
        className="px-4 py-3 rounded-full bg-[#102B50] hover:bg-[#174A85] text-white shadow-xl flex items-center gap-2.5 border border-white/20 transition-all hover:scale-105 group cursor-pointer"
        title="Request Immediate Callback"
      >
        <div className="w-7 h-7 rounded-full bg-[#C6A15B] text-[#102B50] flex items-center justify-center font-bold">
          <PhoneCall className="w-4 h-4" />
        </div>
        <span className="text-xs font-bold tracking-wide pr-1 hidden sm:inline">
          Request Callback
        </span>
      </button>
    </div>
  );
};

export default FloatingCallback;
