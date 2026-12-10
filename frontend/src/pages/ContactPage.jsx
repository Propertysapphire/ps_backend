import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  ShieldCheck,
  CheckCircle2,
  MessageCircle,
} from 'lucide-react';
import LuxuryDivider from '../components/common/LuxuryDivider';
import { useLeadContext } from '../context/LeadContext';
import { useToast } from '../context/ToastContext';
import { fetchCategories, fetchProjects } from '../services/api';
import { ResponsiveDropdown } from '../components/common/ResponsiveDropdown';
import { getProjectCityNames, normalizeCityName } from '../utils/locationUtils';
import {
  filterProjectsByCategory,
  filterProjectsByLocation,
} from '../utils/propertySelectionUtils';

export const ContactPage = () => {
  const { addLead } = useLeadContext();
  const { showToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(true);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState('');
  const [propertyName, setPropertyName] = useState('');
  const [location, setLocation] = useState('');
  const [message, setMessage] = useState('');

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedLead, setSubmittedLead] = useState(null);
  const categoryProjects = filterProjectsByCategory(projects, category);
  const availableLocations = getProjectCityNames(categoryProjects);
  const matchingProjects = filterProjectsByLocation(categoryProjects, location);

  useEffect(() => {
    const controller = new AbortController();
    Promise.allSettled([
      fetchCategories({ status: true, limit: 100 }, { signal: controller.signal }),
      fetchProjects({ limit: 100 }, { signal: controller.signal }),
    ]).then(([catRes, projRes]) => {
      if (controller.signal.aborted) return;
      if (catRes.status === 'fulfilled') setCategories(catRes.value?.items || []);
      if (projRes.status === 'fulfilled') setProjects(projRes.value?.items || []);
      setLoadingOptions(false);
    });
    return () => controller.abort();
  }, []);

  const validate = () => {
    const errs = {};

    if (!fullName.trim() || fullName.trim().length < 3) {
      errs.fullName = 'Please enter your full legal name (at least 3 characters).';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }

    const cleanPhone = phone.replace(/[\s\-+()]/g, '');
    const indianMobileRegex = /^(?:91)?[6789]\d{9}$/;
    if (!phone.trim() || !indianMobileRegex.test(cleanPhone)) {
      errs.phone =
        'Please enter a valid 10-digit Indian mobile number (starts with 6, 7, 8, or 9).';
    }

    if (!category.trim()) {
      errs.category = 'Please select a property category.';
    }

    if (!location.trim()) {
      errs.location = 'Preferred location is required.';
    }

    if (!propertyName.trim()) {
      errs.propertyName = 'Please select a property name.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validate()) return;

    setIsSubmitting(true);

    try {
      const cleanPhone = phone.replace(/[\s\-+()]/g, '');
      const formattedPhone = cleanPhone.length === 10 ? `+91 ${cleanPhone}` : phone.trim();

      const created = await addLead({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: formattedPhone,
        category,
        location: location.trim(),
        propertyName: propertyName.trim(),
        message: message.trim(),
      });

      setSubmittedLead(created);
      setFullName('');
      setEmail('');
      setPhone('');
      setCategory('');
      setPropertyName('');
      setLocation('');
      setMessage('');
      setErrors({});
      showToast(`Inquiry sent! Reference ID: ${created.id}`, 'success');
    } catch (error) {
      const errorMessage =
        error?.message || 'Unable to submit your inquiry right now. Please try again.';
      showToast(errorMessage, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedLead(null);
    setFullName('');
    setEmail('');
    setPhone('');
    setLocation('');
    setMessage('');
    setErrors({});
  };

  return (
    <div className="bg-[#F5F7FA] min-h-screen pb-20">
      {/* ======================================================== */}
      {/* 1. TOP HEADER BANNER                                     */}
      {/* ======================================================== */}
      <section className="bg-gradient-to-r from-[#102B50] via-[#174A85] to-[#102B50] text-white py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex items-center justify-center gap-2 text-xs text-slate-300 mb-4">
            <Link to="/" className="hover:text-[#C6A15B] transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#C6A15B] font-bold">Contact Us</span>
          </div>

          <span className="text-xs font-bold uppercase tracking-widest text-[#C6A15B] mb-2 block">
            Direct Concierge & Advisory
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold font-heading mb-4">
            CONNECT WITH PROPERTY SAPPHIRE
          </h1>
          <LuxuryDivider />
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl mx-auto leading-relaxed">
            Reach out to schedule private site inspections, request confidential price sheets, or consult with our Senior Relationship Managers.
          </p>
        </div>
      </section>

      {/* ======================================================== */}
      {/* 2. CONTACT DETAILS + INTERACTIVE FORM                     */}
      {/* ======================================================== */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Column: Office Information (5 Cols) */}
          <div className="lg:col-span-5 bg-[#102B50] text-white rounded-3xl p-8 sm:p-10 flex flex-col justify-between shadow-2xl">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#C6A15B] block mb-2">
                Corporate Headquarters
              </span>
              <h2 className="text-2xl font-bold font-heading mb-6">
                Bengaluru Advisory Office
              </h2>

              <ul className="space-y-6 text-xs text-slate-200">
                <li className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#C6A15B] shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-white text-sm mb-1">Corporate Address</strong>
                    <p className="leading-relaxed">
                      Level 14, Sapphire Heights, MG Road / Outer Ring Road Corridor, Bengaluru, Karnataka 560001
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#C6A15B] shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-white text-sm mb-1">Direct Advisory Helplines</strong>
                    <p>+91 80 4920 7000 / +91 98800 12345</p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#C6A15B] shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-white text-sm mb-1">Electronic Correspondence</strong>
                    <p>enquiries@propertysapphire.com</p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#C6A15B] shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-white text-sm mb-1">Concierge Operating Hours</strong>
                    <p>Monday – Saturday: 9:00 AM – 7:30 PM (IST)</p>
                    <p className="text-slate-400 mt-0.5">Sunday: Private Site Visits By Prior Appointment</p>
                  </div>
                </li>
              </ul>
            </div>

            {/* Chauffeur Service Note */}
            <div className="pt-8 mt-8 border-t border-white/10 text-xs text-slate-300">
              <strong className="text-white block mb-1">Private Inspection Concierge:</strong>
              Complimentary private chauffeur transfers arranged for site inspections across Bengaluru, Mumbai, and Delhi NCR upon appointment confirmation.
            </div>
          </div>

          {/* Right Column: Contact Form (7 Cols) */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-8 sm:p-10 border border-slate-200 shadow-2xl">
            {!submittedLead ? (
              <>
                <h3 className="text-2xl font-bold text-[#102B50] font-heading mb-2">
                  Send an Advisory Message
                </h3>
                <p className="text-xs text-slate-500 mb-6 leading-relaxed">
                  Fill out your requirements below to receive verified project dossiers and preferential pricing.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Name */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Rahul Sharma"
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-slate-800 focus:outline-none transition-colors ${
                        errors.fullName
                          ? 'border-red-500 bg-red-50/50'
                          : 'border-slate-200 focus:border-[#C6A15B]'
                      }`}
                    />
                    {errors.fullName && (
                      <p className="text-xs text-red-600 mt-1 font-medium">{errors.fullName}</p>
                    )}
                  </div>

                  {/* Email & Phone */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@company.com"
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-slate-800 focus:outline-none transition-colors ${
                          errors.email
                            ? 'border-red-500 bg-red-50/50'
                            : 'border-slate-200 focus:border-[#C6A15B]'
                        }`}
                      />
                      {errors.email && (
                        <p className="text-xs text-red-600 mt-1 font-medium">{errors.email}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Contact Number (Indian Mobile) <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-xs font-bold text-slate-500 pointer-events-none">
                          +91
                        </span>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="98800 12345"
                          maxLength={14}
                          className={`w-full pl-12 pr-3.5 py-2.5 rounded-xl border text-sm text-slate-800 focus:outline-none transition-colors ${
                            errors.phone
                              ? 'border-red-500 bg-red-50/50'
                              : 'border-slate-200 focus:border-[#C6A15B]'
                          }`}
                        />
                      </div>
                      {errors.phone && (
                        <p className="text-xs text-red-600 mt-1 font-medium">{errors.phone}</p>
                      )}
                    </div>
                  </div>

                  {/* Preferred Property Category & Location */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Property Category <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={category}
                        onChange={(e) => {
                          const nextCategory = e.target.value;
                          setCategory(nextCategory);
                          setPropertyName('');
                          const nextLocations = getProjectCityNames(
                            filterProjectsByCategory(projects, nextCategory),
                          );
                          if (
                            location &&
                            !nextLocations.includes(normalizeCityName(location))
                          ) {
                            setLocation('');
                          }
                          if (errors.category) setErrors((p) => ({ ...p, category: null }));
                        }}
                        disabled={isSubmitting || loadingOptions}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold bg-white focus:outline-none cursor-pointer ${
                          errors.category
                            ? 'border-red-500 bg-red-50/50'
                            : 'border-slate-200 focus:border-[#C6A15B]'
                        }`}
                      >
                        <option value="">
                          {loadingOptions ? 'Loading categories...' : 'Select a category...'}
                        </option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.name}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                      {errors.category && (
                        <p className="text-xs text-red-600 mt-1 font-medium">{errors.category}</p>
                      )}
                    </div>

                    <div>
                      <label
                        id="contact-location-label"
                        htmlFor="contact-location"
                        className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1"
                      >
                        Preferred Location <span className="text-red-500">*</span>
                      </label>
                      <ResponsiveDropdown
                        id="contact-location"
                        labelId="contact-location-label"
                        value={location}
                        options={availableLocations.map((city) => ({
                          id: city,
                          value: city,
                          label: city,
                        }))}
                        placeholder={
                          loadingOptions
                            ? 'Loading locations...'
                            : availableLocations.length
                              ? 'Select a location...'
                              : 'No locations available...'
                        }
                        disabled={
                          isSubmitting ||
                          loadingOptions ||
                          availableLocations.length === 0
                        }
                        hasError={Boolean(errors.location)}
                        onChange={(selectedLocation) => {
                          setLocation(selectedLocation);
                          setPropertyName('');
                          if (errors.location) setErrors((p) => ({ ...p, location: null }));
                        }}
                      />
                      {errors.location && (
                        <p className="text-xs text-red-600 mt-1 font-medium">{errors.location}</p>
                      )}
                    </div>
                  </div>

                  {/* Property Name */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Property Name <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={propertyName}
                      onChange={(e) => {
                        setPropertyName(e.target.value);
                        if (errors.propertyName) setErrors((p) => ({ ...p, propertyName: null }));
                      }}
                      disabled={isSubmitting || loadingOptions}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-semibold bg-white focus:outline-none cursor-pointer ${
                        errors.propertyName
                          ? 'border-red-500 bg-red-50/50'
                          : 'border-slate-200 focus:border-[#C6A15B]'
                      }`}
                    >
                      <option value="">
                        {loadingOptions ? 'Loading properties...' : 'Select a property...'}
                      </option>
                      {matchingProjects.map((proj) => (
                        <option key={proj.id} value={proj.name}>
                          {proj.name}
                        </option>
                      ))}
                    </select>
                    {errors.propertyName && (
                      <p className="text-xs text-red-600 mt-1 font-medium">{errors.propertyName}</p>
                    )}
                  </div>

                  {/* Message */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Message / Requirement Details
                    </label>
                    <textarea
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Specify your budget range, target floor, or timeline..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#C6A15B] resize-none"
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-3.5 rounded-xl bg-[#102B50] hover:bg-[#174A85] text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      {isSubmitting ? (
                        <>
                          <svg
                            className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8v8H4z"
                            />
                          </svg>
                          <span>Sending Inquiry...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4 text-[#C6A15B]" />
                          <span>Submit Inquiry</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400 text-center pt-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Confidential advisory guarantee. Zero unsolicited communication.</span>
                  </div>
                </form>
              </>
            ) : (
              /* Inline Confirmation Box */
              <div className="py-8 text-center animate-in fade-in zoom-in-95 duration-200">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-9 h-9" />
                </div>

                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                  INQUIRY REGISTERED SECURELY
                </span>
                <h3 className="text-2xl font-bold text-[#102B50] font-heading mb-1">
                  Thank You, {submittedLead.fullName}!
                </h3>
                <p className="text-xs text-slate-600 mb-6 max-w-sm mx-auto leading-relaxed">
                  Your message has been registered in our database. A dedicated Property Sapphire Relationship Manager will connect with you within{' '}
                  <strong className="text-[#102B50]">15 minutes</strong>.
                </p>

                {/* Reference ID Pill */}
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200/80 mb-6 max-w-sm mx-auto">
                  <span className="text-[10px] text-amber-800 uppercase tracking-wider block font-bold">
                    Tracking Reference ID
                  </span>
                  <span className="text-base font-mono font-extrabold text-[#102B50]">
                    {submittedLead.id}
                  </span>
                </div>

                {/* Details Summary */}
                <div className="mb-6 max-w-sm mx-auto text-left bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs space-y-1.5 text-slate-700">
                  <div>
                    <span className="font-bold text-[#102B50]">Phone:</span> {submittedLead.phone}
                  </div>
                  <div>
                    <span className="font-bold text-[#102B50]">Email:</span> {submittedLead.email}
                  </div>
                  <div>
                    <span className="font-bold text-[#102B50]">Interested In:</span>{' '}
                    {submittedLead.interestedIn}
                  </div>
                  <div>
                    <span className="font-bold text-[#102B50]">Timestamp:</span> {submittedLead.date}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3 max-w-sm mx-auto">
                  <a
                    href={`https://wa.me/919880012345?text=${encodeURIComponent(
                      `Hello Property Sapphire team, I submitted an inquiry (Ref: ${submittedLead.id}). Please assist.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 fill-current" />
                    <span>Connect on WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="w-full py-2.5 px-4 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;
