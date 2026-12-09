import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Menu, ArrowRight } from 'lucide-react';
import { useScrollHeader } from '../../hooks/useScrollHeader';
import { useModalContext } from '../../context/ModalContext';

export const Navbar = () => {
  const isScrolled = useScrollHeader(40);
  const { openEnquiryModal, toggleMobileDrawer } = useModalContext();

  const navItems = [
    { label: 'Home', path: '/' },
    { label: 'Flats', path: '/flats' },
    { label: 'Villas', path: '/villas' },
    { label: 'Commercial', path: '/commercial' },
    { label: 'Plots', path: '/plots' },
    { label: 'EMI Calculator', path: '/emi-calculator' },
    { label: 'About Us', path: '/about' },
    { label: 'Contact', path: '/contact' },
  ];

  return (
    <header
      id="main-header"
      className={`sticky top-0 z-40 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-md shadow-md border-b border-slate-200/80 py-0'
          : 'bg-white/90 backdrop-blur-sm border-b border-slate-200/60 py-1'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo */}
          <Link
            to="/"
            className="flex items-center group py-1"
            aria-label="Property Sapphire Home"
          >
            <img
              src="/assets/logo.png"
              alt="Property Sapphire"
              className="h-12 sm:h-14 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.02]"
              onError={(e) => {
                // Fallback text if logo file is loading
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'block';
              }}
            />
            <span
              style={{ display: 'none' }}
              className="text-xl sm:text-2xl font-bold font-heading text-[#102B50]"
            >
              PROPERTY <span className="text-[#C6A15B]">SAPPHIRE</span>
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `text-sm font-semibold transition-all relative py-1.5 after:absolute after:bottom-0 after:left-0 after:h-0.5 after:bg-[#C6A15B] after:transition-all ${
                    isActive
                      ? 'text-[#174A85] font-bold after:w-full'
                      : 'text-slate-700 hover:text-[#174A85] after:w-0 hover:after:w-full'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            {/* Pulsating Luxury Enquiry CTA */}
            <button
              type="button"
              onClick={() => openEnquiryModal('', 'Flats')}
              className="enquiry-pulse-btn px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer"
            >
              <span>Enquiry</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#102B50]" />
            </button>
          </nav>

          {/* Mobile Right Controls */}
          <div className="flex items-center gap-3 lg:hidden">
            <button
              type="button"
              onClick={() => openEnquiryModal('', 'Flats')}
              className="enquiry-pulse-btn px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-wider"
            >
              Enquire
            </button>
            <button
              type="button"
              id="hamburger-toggle"
              onClick={() => toggleMobileDrawer(true)}
              className="p-2 rounded-lg text-slate-700 hover:bg-slate-100 focus:outline-none cursor-pointer"
              aria-label="Open Navigation Menu"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
