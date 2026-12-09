import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { X, ChevronRight, Send } from 'lucide-react';
import { useModalContext } from '../../context/ModalContext';

export const MobileDrawer = () => {
  const { isMobileDrawerOpen, toggleMobileDrawer, openEnquiryModal } =
    useModalContext();

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'Flats & Apartments', path: '/flats' },
    { label: 'Luxury Villas', path: '/villas' },
    { label: 'Commercial Office Spaces', path: '/commercial' },
    { label: 'Plots & Land Developments', path: '/plots' },
    { label: 'Home Loan EMI Calculator', path: '/emi-calculator' },
    { label: 'About Us', path: '/about' },
    { label: 'Contact Us', path: '/contact' },
  ];

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 transition-opacity duration-300 ${
          isMobileDrawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => toggleMobileDrawer(false)}
      />

      {/* Slide-out Drawer Panel */}
      <aside
        className={`fixed top-0 right-0 bottom-0 w-80 max-w-[85vw] bg-white z-50 shadow-2xl transform transition-transform duration-300 ease-in-out flex flex-col justify-between ${
          isMobileDrawerOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="p-6 overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between pb-6 border-b border-slate-100">
            <Link
              to="/"
              onClick={() => toggleMobileDrawer(false)}
              className="block"
            >
              <img
                src="/assets/logo.png"
                alt="Property Sapphire"
                className="h-10 w-auto object-contain"
              />
            </Link>
            <button
              type="button"
              onClick={() => toggleMobileDrawer(false)}
              className="p-2 text-slate-400 hover:text-slate-700 rounded-lg transition-colors cursor-pointer"
              aria-label="Close Menu"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Nav Links */}
          <nav className="mt-6 flex flex-col gap-2">
            {navLinks.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => toggleMobileDrawer(false)}
                className={({ isActive }) =>
                  `text-sm font-semibold py-3 px-2 rounded-lg flex items-center justify-between transition-colors ${
                    isActive
                      ? 'text-[#174A85] bg-blue-50/60 font-bold'
                      : 'text-slate-700 hover:text-[#174A85] hover:bg-slate-50'
                  }`
                }
              >
                <span>{item.label}</span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Footer Actions */}
        <div className="p-6 bg-slate-50 border-t border-slate-100">
          <button
            type="button"
            onClick={() => {
              toggleMobileDrawer(false);
              openEnquiryModal('', 'Flats');
            }}
            className="w-full py-3.5 rounded-xl bg-[#102B50] text-[#C6A15B] font-bold text-center tracking-wider uppercase text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer hover:bg-[#174A85] transition-colors"
          >
            <span>Instant Property Enquiry</span>
            <Send className="w-4 h-4" />
          </button>
        </div>
      </aside>
    </>
  );
};

export default MobileDrawer;
