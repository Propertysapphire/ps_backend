import React, { useEffect, useState } from 'react';
import { X, Send, CheckCircle2, MessageCircle, ShieldCheck, AlertCircle } from 'lucide-react';
import { useModalContext } from '../../context/ModalContext';
import { useLeadContext } from '../../context/LeadContext';
import { useToast } from '../../context/ToastContext';
import { fetchCategories, fetchProjects } from '../../services/api';
import { getProjectCityNames, normalizeCityName } from '../../utils/locationUtils';
import {
  filterProjectsByCategory,
  filterProjectsByLocation,
  normalizePropertyCategory,
} from '../../utils/propertySelectionUtils';
import { ResponsiveDropdown } from '../common/ResponsiveDropdown';

export const EnquiryModal = () => {
  const {
    isEnquiryModalOpen,
    activePropertyName,
    activeCategory,
    activeMessage,
    closeEnquiryModal,
  } = useModalContext();

  useEffect(() => {
    if (!isEnquiryModalOpen) return undefined;

    const previousBodyOverflow = document.body.style.overflow;
    const previousDocumentOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousDocumentOverflow;
    };
  }, [isEnquiryModalOpen]);

  if (!isEnquiryModalOpen) return null;

  return (
    <EnquiryModalForm
      key={JSON.stringify([activePropertyName, activeCategory, activeMessage])}
      activePropertyName={activePropertyName}
      activeCategory={activeCategory}
      activeMessage={activeMessage}
      closeEnquiryModal={closeEnquiryModal}
    />
  );
};

function EnquiryModalForm({
  activePropertyName,
  activeCategory,
  activeMessage,
  closeEnquiryModal,
}) {
  const { addLead, checkDuplicate } = useLeadContext();
  const { showToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(true);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState(activeCategory || '');
  const [location, setLocation] = useState('');
  const [propertyName, setPropertyName] = useState(activePropertyName || '');
  const [message, setMessage] = useState(activeMessage || '');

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
      const loadedCategories =
        catRes.status === 'fulfilled' ? catRes.value?.items || [] : [];
      const loadedProjects =
        projRes.status === 'fulfilled' ? projRes.value?.items || [] : [];

      if (catRes.status === 'fulfilled') {
        setCategories(loadedCategories);
      }
      if (projRes.status === 'fulfilled') {
        setProjects(loadedProjects);

        const selectedProject = loadedProjects.find(
          (project) => project.name === activePropertyName,
        );
        const selectedProjectCategory = selectedProject?.category?.name;
        const selectedProjectMatchesCategory =
          selectedProjectCategory &&
          normalizePropertyCategory(selectedProjectCategory) ===
            normalizePropertyCategory(activeCategory || '');
        const requestedCategory = selectedProjectMatchesCategory
          ? selectedProjectCategory
          : activeCategory || '';
        const matchingCategory = loadedCategories.find(
          (item) =>
            normalizePropertyCategory(item.name) ===
            normalizePropertyCategory(requestedCategory),
        );
        setCategory(matchingCategory?.name || requestedCategory);

        if (
          selectedProjectCategory &&
          !selectedProjectMatchesCategory
        ) {
          setPropertyName('');
        } else if (selectedProject) {
          setPropertyName(selectedProject.name);
          setLocation(normalizeCityName(selectedProject.city));
        }
      }
      setLoadingOptions(false);
    });

    return () => controller.abort();
  }, [activeCategory, activePropertyName]);

  const validate = () => {
    const errs = {};

    // 1. Full Name (Required, at least 3 characters)
    if (!fullName.trim() || fullName.trim().length < 3) {
      errs.fullName = 'Please enter your full legal name (minimum 3 characters).';
    }

    // 2. Email Address (Required, valid format)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!emailRegex.test(email.trim())) {
      errs.email = 'Please provide a valid email format (e.g., name@domain.com).';
    }

    // 3. Indian Mobile Number (Required, starts with 6, 7, 8, or 9, exactly 10 digits)
    const cleanPhone = phone.replace(/[\s\-+()]/g, '');
    const indianMobileRegex = /^(?:91)?[6789]\d{9}$/;
    if (!phone.trim()) {
      errs.phone = 'Contact number is required.';
    } else if (!indianMobileRegex.test(cleanPhone)) {
      errs.phone = 'Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.';
    }

    // 4. Property Category (Required)
    if (!category.trim()) {
      errs.category = 'Please select a property category.';
    }

    // 5. Preferred Location (Required)
    if (!location.trim()) {
      errs.location = 'Please specify your preferred city or micro-market.';
    }

    // 6. Property Name (Required)
    if (!propertyName.trim()) {
      errs.propertyName = 'Please select a property name.';
    }

    // Duplicate check
    if (Object.keys(errs).length === 0) {
      const isDupe = checkDuplicate({
        phone: cleanPhone,
        email: email.trim(),
        propertyName: propertyName.trim(),
      });
      if (isDupe) {
        errs.form =
          'An active enquiry for this property has already been registered with your contact details. Our team is already preparing your personalized portfolio.';
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validate()) return;

    setIsSubmitting(true);
    setErrors((prev) => ({ ...prev, form: null }));

    try {
      const cleanPhone = phone.replace(/[\s\-+()]/g, '');
      const formattedPhone = cleanPhone.length === 10 ? `+91 ${cleanPhone}` : phone.trim();

      const created = await addLead({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: formattedPhone,
        category,
        location: location.trim(),
        propertyName: propertyName.trim() || 'General Portfolio Enquiry',
        message: message.trim(),
      });

      setSubmittedLead(created);
      setFullName('');
      setEmail('');
      setPhone('');
      setLocation('');
      setMessage('');
      setErrors({});
      showToast(`Enquiry registered! Reference: ${created.id}`, 'success');
    } catch (error) {
      const errorMessage =
        error?.message || 'Unable to submit your enquiry right now. Please try again.';
      setErrors((prev) => ({ ...prev, form: errorMessage }));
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0A1D36]/80 backdrop-blur-sm transition-opacity overscroll-contain">
      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200/90 w-full max-w-xl overflow-hidden max-h-[94vh] flex flex-col transform transition-transform animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0A1D36] via-[#102B50] to-[#174A85] text-white p-5 sm:p-6 relative shrink-0">
          <button
            type="button"
            onClick={closeEnquiryModal}
            className="absolute top-4 right-4 sm:top-5 sm:right-5 text-white/70 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
            aria-label="Close Modal"
          >
            <X className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
          <div className="flex items-center gap-2 mb-2">
            <img
              src="/assets/logo-mark.png"
              alt="Property Sapphire"
              className="w-6 h-6 shrink-0 object-contain"
            />
            <span className="text-[10px] font-bold tracking-[0.22em] text-[#C6A15B] uppercase font-sans">
              PROPERTY SAPPHIRE PRIVATE CONCIERGE
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-bold font-heading text-white">
            Schedule Private Inspection & Pricing
          </h3>
          <p className="text-xs text-slate-200 mt-1 leading-relaxed">
            {propertyName
              ? `Requesting priority access, brochure & pricing for: ${propertyName}`
              : 'Connect with our accredited luxury real estate advisors.'}
          </p>
        </div>

        {/* View 1: Form View */}
        {!submittedLead ? (
          <div className="p-5 sm:p-6 overflow-y-auto overscroll-contain min-h-0 flex-1">
            {errors.form && (
              <div className="mb-4 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{errors.form}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: null }));
                  }}
                  placeholder="e.g. Vikramaditya Singhania"
                  disabled={isSubmitting}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-slate-800 focus:outline-none transition-colors ${
                    errors.fullName
                      ? 'border-red-500 bg-red-50/50'
                      : 'border-slate-200 focus:border-[#C6A15B] focus:ring-2 focus:ring-[#C6A15B]/20'
                  }`}
                />
                {errors.fullName && (
                  <p className="text-xs text-red-600 mt-1 font-medium">{errors.fullName}</p>
                )}
              </div>

              {/* Email Address */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: null }));
                  }}
                  placeholder="vikram@enterprise.com"
                  disabled={isSubmitting}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-slate-800 focus:outline-none transition-colors ${
                    errors.email
                      ? 'border-red-500 bg-red-50/50'
                      : 'border-slate-200 focus:border-[#C6A15B] focus:ring-2 focus:ring-[#C6A15B]/20'
                  }`}
                />
                {errors.email && (
                  <p className="text-xs text-red-600 mt-1 font-medium">{errors.email}</p>
                )}
              </div>

              {/* Contact Phone (Indian Mobile) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Phone Number (Indian Mobile) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-xs font-bold text-slate-500 pointer-events-none">
                    +91
                  </span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (errors.phone) setErrors((prev) => ({ ...prev, phone: null }));
                    }}
                    placeholder="98800 12345"
                    maxLength={14}
                    disabled={isSubmitting}
                    className={`w-full pl-12 pr-3.5 py-2.5 rounded-xl border text-sm text-slate-800 focus:outline-none transition-colors ${
                      errors.phone
                        ? 'border-red-500 bg-red-50/50'
                        : 'border-slate-200 focus:border-[#C6A15B] focus:ring-2 focus:ring-[#C6A15B]/20'
                    }`}
                  />
                </div>
                {errors.phone ? (
                  <p className="text-xs text-red-600 mt-1 font-medium">{errors.phone}</p>
                ) : (
                  <p className="text-[11px] text-slate-400 mt-1">
                    10-digit mobile number starting with 6, 7, 8, or 9
                  </p>
                )}
              </div>

              {/* Category & Preferred Location */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    id="enquiry-category-label"
                    htmlFor="enquiry-category"
                    className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1"
                  >
                    Property Category <span className="text-red-500">*</span>
                  </label>
                  <ResponsiveDropdown
                    id="enquiry-category"
                    labelId="enquiry-category-label"
                    value={category}
                    options={categories.map((cat) => ({
                      id: cat.id,
                      value: cat.name,
                      label: cat.name,
                    }))}
                    placeholder={
                      loadingOptions ? 'Loading categories...' : 'Select a category...'
                    }
                    disabled={isSubmitting || loadingOptions}
                    hasError={Boolean(errors.category)}
                    onChange={(selectedCategory) => {
                      setCategory(selectedCategory);
                      setPropertyName('');
                      const nextLocations = getProjectCityNames(
                        filterProjectsByCategory(projects, selectedCategory),
                      );
                      if (
                        location &&
                        !nextLocations.includes(normalizeCityName(location))
                      ) {
                        setLocation('');
                      }
                      if (errors.category) setErrors((prev) => ({ ...prev, category: null }));
                    }}
                  />
                  {errors.category && (
                    <p className="text-xs text-red-600 mt-1 font-medium">{errors.category}</p>
                  )}
                </div>

                <div>
                  <label
                    id="enquiry-location-label"
                    htmlFor="enquiry-location"
                    className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1"
                  >
                    Preferred Location <span className="text-red-500">*</span>
                  </label>
                  <ResponsiveDropdown
                    id="enquiry-location"
                    labelId="enquiry-location-label"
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
                      if (errors.location) setErrors((prev) => ({ ...prev, location: null }));
                    }}
                  />
                  {errors.location && (
                    <p className="text-xs text-red-600 mt-1 font-medium">{errors.location}</p>
                  )}
                </div>
              </div>

              {/* Property Name Dropdown */}
              <div>
                <label
                  id="enquiry-property-label"
                  htmlFor="enquiry-property"
                  className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1"
                >
                  Property Name <span className="text-red-500">*</span>
                </label>
                <ResponsiveDropdown
                  id="enquiry-property"
                  labelId="enquiry-property-label"
                  value={propertyName}
                  options={matchingProjects.map((project) => ({
                    id: project.id,
                    value: project.name,
                    label: project.name,
                  }))}
                  placeholder={
                    loadingOptions
                      ? 'Loading properties...'
                      : category && matchingProjects.length === 0
                        ? 'No properties in this category...'
                        : 'Select a property...'
                  }
                  disabled={isSubmitting || loadingOptions}
                  hasError={Boolean(errors.propertyName)}
                  onChange={(selectedProperty) => {
                    setPropertyName(selectedProperty);
                    if (errors.propertyName) setErrors((prev) => ({ ...prev, propertyName: null }));
                  }}
                />
                {errors.propertyName && (
                  <p className="text-xs text-red-600 mt-1 font-medium">{errors.propertyName}</p>
                )}
              </div>

              {/* Message */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Enquiry Message & Requirements
                </label>
                <textarea
                  rows={2}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (errors.message) setErrors((prev) => ({ ...prev, message: null }));
                  }}
                  placeholder="Share your budget range, target floor, or preferred visit date..."
                  disabled={isSubmitting}
                  className={`w-full px-3.5 py-2 rounded-xl border text-xs text-slate-800 focus:outline-none resize-none ${
                    errors.message
                      ? 'border-red-500 bg-red-50/50'
                      : 'border-slate-200 focus:border-[#C6A15B]'
                  }`}
                />
                {errors.message && (
                  <p className="text-xs text-red-600 mt-1 font-medium">{errors.message}</p>
                )}
              </div>

              {/* Submit CTA */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#102B50] to-[#174A85] hover:from-[#0A1D36] hover:to-[#102B50] text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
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
                      <span>Transmitting Enquiry Securely...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 text-[#C6A15B]" />
                      <span>SUBMIT CONFIDENTIAL ENQUIRY</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400 text-center pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>RERA Compliant Advisory • Strictly Confidential • Zero Spam</span>
              </div>
            </form>
          </div>
        ) : (
          /* View 2: Enquiry Success Screen */
          <div className="p-6 sm:p-8 text-center flex-1 min-h-0 overflow-y-auto overscroll-contain">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center mb-4">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <span className="text-[11px] font-bold text-[#C6A15B] uppercase tracking-widest block mb-1">
              ENQUIRY REGISTERED SUCCESSFULLY
            </span>
            <h4 className="text-2xl font-bold text-[#0A1D36] font-heading mb-1.5">
              Thank You, {submittedLead.fullName.split(' ')[0]}!
            </h4>
            <p className="text-xs text-slate-600 mb-4 max-w-md mx-auto leading-relaxed">
              Your luxury property enquiry has been logged into our client registry. A senior
              Property Sapphire portfolio advisor will contact you within{' '}
              <strong className="text-[#102B50]">15 minutes</strong> with the requested dossier.
            </p>

            {/* Reference Tracking Box */}
            <div className="p-3.5 bg-amber-50/80 rounded-2xl border border-amber-200 mb-5 max-w-md mx-auto text-center">
              <span className="text-[10px] text-amber-800 uppercase tracking-wider block font-bold mb-0.5">
                Lead Reference ID
              </span>
              <span className="text-lg font-mono font-extrabold text-[#0A1D36]">
                {submittedLead.id}
              </span>
            </div>

            {/* Submitted Enquiry Summary Details */}
            <div className="mb-6 max-w-md mx-auto text-left bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs space-y-2 text-slate-700">
              <div className="flex justify-between border-b border-slate-200/70 pb-1.5">
                <span className="font-semibold text-slate-500">Applicant:</span>
                <span className="font-bold text-[#0A1D36]">{submittedLead.fullName}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200/70 pb-1.5">
                <span className="font-semibold text-slate-500">Contact Number:</span>
                <span className="font-mono font-bold text-slate-800">{submittedLead.phone}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200/70 pb-1.5">
                <span className="font-semibold text-slate-500">Email:</span>
                <span className="font-mono text-slate-700">{submittedLead.email}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200/70 pb-1.5">
                <span className="font-semibold text-slate-500">Category & Property:</span>
                <span className="font-bold text-[#174A85] text-right">
                  {submittedLead.propertyName} ({submittedLead.interestedIn})
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-200/70 pb-1.5">
                <span className="font-semibold text-slate-500">Preferred Location:</span>
                <span className="text-slate-800">{submittedLead.preferredLocation}</span>
              </div>
              <div className="pt-1">
                <span className="font-semibold text-slate-500 block mb-0.5">Enquiry Note:</span>
                <p className="text-[11px] text-slate-600 bg-white p-2 rounded-lg border border-slate-200 italic">
                  "{submittedLead.message}"
                </p>
              </div>
              <div className="flex justify-between pt-1 text-[11px] text-slate-400">
                <span>Logged At:</span>
                <span>{submittedLead.date}</span>
              </div>
            </div>

            {/* Actions: WhatsApp & Submit Another */}
            <div className="space-y-2.5 max-w-md mx-auto">
              <a
                href={`https://wa.me/919880012345?text=${encodeURIComponent(
                  `Hello Property Sapphire team, I have submitted an enquiry for ${submittedLead.propertyName} (Lead Ref: ${submittedLead.id}). Please share the official brochure, price sheet, and inspection schedule.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span>Direct WhatsApp Consultation</span>
              </a>

              <button
                type="button"
                onClick={handleReset}
                className="w-full py-3 px-4 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
              >
                Submit Another Enquiry
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EnquiryModal;
