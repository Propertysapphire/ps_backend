import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Calendar, ExternalLink } from 'lucide-react';
import { useModalContext } from '../../context/ModalContext';
import { CONTACT_INFO } from '../../utils/contactInfo';
import logoWhite from '../../assets/logo-white.svg';

export const Footer = () => {
  const { openEnquiryModal } = useModalContext();

  return (
    <footer className="bg-[#0A1D36] text-slate-300 pt-16 pb-12 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main 5-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-14 border-b border-white/10">
          {/* Col 1 & 2: Brand Logo & Description */}
          <div className="lg:col-span-2">
            <div className="mb-5">
              <Link to="/" aria-label="Property Sapphire Home">
                <img
                  src={logoWhite}
                  alt="Property Sapphire"
                  className="h-12 sm:h-14 w-auto object-contain"
                />
              </Link>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed mb-6 max-w-md">
              Property Sapphire helps you discover residential and commercial real estate
              opportunities across premier Indian locations through a simple, transparent,
              and customer-focused property advisory experience.
            </p>

            {/* Social Media Links (Using authentic SVGs from original site) */}
            <div className="flex items-center gap-3">
              {/* Instagram */}
              <a
                href={CONTACT_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#C6A15B] hover:text-[#102B50] text-slate-300 flex items-center justify-center transition-all"
                aria-label="Instagram"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>

              {/* Facebook */}
              <a
                href={CONTACT_INFO.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#C6A15B] hover:text-[#102B50] text-slate-300 flex items-center justify-center transition-all"
                aria-label="Facebook"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M9 8H6v4h3v12h5V12h3.642L18 8h-4V6.333C14 5.374 14.5 5 15.667 5H18V0h-3.889C10.667 0 9 1.667 9 4.667V8z" />
                </svg>
              </a>

              {/* LinkedIn */}
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#C6A15B] hover:text-[#102B50] text-slate-300 flex items-center justify-center transition-all"
                aria-label="LinkedIn"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M4.98 3.5c0 1.381-1.11 2.5-2.48 2.5s-2.48-1.119-2.48-2.5c0-1.38 1.11-2.5 2.48-2.5s2.48 1.12 2.48 2.5zm.02 4.5h-5v16h5v-16zm7.982 0h-4.968v16h4.969v-8.399c0-4.67 6.029-5.052 6.029 0v8.399h4.988v-10.131c0-7.88-8.922-7.593-11.018-3.714v-2.155z" />
                </svg>
              </a>

              {/* YouTube */}
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#C6A15B] hover:text-[#102B50] text-slate-300 flex items-center justify-center transition-all"
                aria-label="YouTube"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Col 3: Quick Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li>
                <Link to="/" className="hover:text-[#C6A15B] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/flats" className="hover:text-[#C6A15B] transition-colors">
                  Flats & Apartments
                </Link>
              </li>
              <li>
                <Link to="/villas" className="hover:text-[#C6A15B] transition-colors">
                  Luxury Villas
                </Link>
              </li>
              <li>
                <Link to="/plots" className="hover:text-[#C6A15B] transition-colors">
                  Plotted Lands
                </Link>
              </li>
              <li>
                <Link to="/commercial" className="hover:text-[#C6A15B] transition-colors">
                  Commercial Space
                </Link>
              </li>
              <li>
                <Link to="/emi-calculator" className="hover:text-[#C6A15B] transition-colors">
                  Home Loan EMI Calculator
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#C6A15B] transition-colors">
                  About Property Sapphire
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#C6A15B] transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Property Categories */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Property Categories
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li>
                <Link to="/flats" className="hover:text-[#C6A15B] transition-colors">
                  Apartments (2/3/4 BHK)
                </Link>
              </li>
              <li>
                <Link to="/villas" className="hover:text-[#C6A15B] transition-colors">
                  Luxury Villas & Estates
                </Link>
              </li>
              <li>
                <Link to="/plots" className="hover:text-[#C6A15B] transition-colors">
                  Residential Plots (BMRDA/BDA)
                </Link>
              </li>
              <li>
                <Link to="/commercial" className="hover:text-[#C6A15B] transition-colors">
                  Commercial Properties & SEZ
                </Link>
              </li>
              <li>
                <Link to="/flats" className="hover:text-[#C6A15B] transition-colors">
                  Penthouses & Sky Duplexes
                </Link>
              </li>
              <li>
                <Link to="/commercial" className="hover:text-[#C6A15B] transition-colors">
                  Furnished Corporate Suites
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 5: Contact Details */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">
              Contact Details
            </h4>
            <ul className="space-y-3 text-xs text-slate-300">
              <li className="flex items-start gap-2.5">
                <a
                  href={CONTACT_INFO.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2.5 text-slate-300 hover:text-[#C6A15B] transition-colors group"
                >
                  <MapPin className="w-4 h-4 text-[#C6A15B] shrink-0 mt-0.5" />
                  <span>
                    <span className="block">{CONTACT_INFO.locationLabel}</span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C6A15B] group-hover:underline mt-0.5">
                      <span>Get Directions on Google Maps</span>
                      <ExternalLink className="w-3 h-3" />
                    </span>
                  </span>
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#C6A15B] shrink-0 mt-0.5" />
                <div className="flex flex-col gap-1">
                  <a
                    href={CONTACT_INFO.primaryTel}
                    className="hover:text-white transition-colors"
                  >
                    {CONTACT_INFO.primaryPhoneDisplay}
                  </a>
                  <a
                    href={CONTACT_INFO.secondaryTel}
                    className="hover:text-white transition-colors"
                  >
                    {CONTACT_INFO.secondaryPhoneDisplay}
                  </a>
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C6A15B] shrink-0" />
                <a
                  href={`mailto:${CONTACT_INFO.email}`}
                  className="hover:text-white transition-colors"
                >
                  {CONTACT_INFO.email}
                </a>
              </li>
              <li className="pt-2">
                <button
                  type="button"
                  onClick={() => openEnquiryModal('Footer Site Inspection Request', 'Flats')}
                  className="px-4 py-2.5 rounded-lg bg-[#C6A15B] text-[#102B50] font-bold text-[11px] uppercase tracking-wider hover:bg-[#E5C378] transition-colors w-full flex items-center justify-center gap-2 cursor-pointer shadow"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Schedule Site Inspection</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Legal Disclaimer & Copyright */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
          <div>
            <p>© 2026 PROPERTY SAPPHIRE. All rights reserved. Registered Real Estate Advisory Firm.</p>
            <p className="text-[10px] text-slate-500 mt-1">
              Disclaimer: All developer logos, project names, and trademarks are the properties of
              their respective owners and are displayed for discovery and reference purposes only.
            </p>
          </div>
          <div className="flex items-center gap-5 shrink-0">
            <Link to="/about" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link to="/about" className="hover:text-white transition-colors">
              Terms & Conditions
            </Link>
            <Link to="/about" className="hover:text-white transition-colors">
              RERA Compliance
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
