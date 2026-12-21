import React, { useMemo, useState } from 'react';
import {
  Calculator,
  Download,
  IndianRupee,
  Percent,
  Calendar,
  ArrowRight,
  AlertCircle,
  RotateCcw,
  Landmark,
  ShieldCheck,
  ChevronDown,
} from 'lucide-react';
import { useModalContext } from '../../context/ModalContext';
import { useToast } from '../../context/ToastContext';
import {
  DEFAULT_DOWN_PAYMENT_PERCENT,
  DEFAULT_INTEREST_RATE,
  DEFAULT_PROPERTY_PRICE,
  DEFAULT_TENURE_YEARS,
  MAX_INTEREST_RATE,
  MAX_PROPERTY_PRICE,
  MAX_TENURE_YEARS,
  MIN_PROPERTY_PRICE,
  MIN_TENURE_YEARS,
  calculateHomeLoanEmi,
  formatINR,
  parsePropertyPriceToNumber,
  validateEmiInputs,
} from '../../utils/emiCalculator';
import { downloadLoanSummaryPdf } from '../../utils/emiPdfExport';

const DONUT_RADIUS = 72;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

const parseNumericInput = (rawValue) => {
  if (rawValue === '' || rawValue === null || rawValue === undefined) return null;
  const trimmed = String(rawValue).trim();
  if (trimmed === '') return null;
  const numeric = Number(trimmed);
  return Number.isFinite(numeric) ? numeric : null;
};

export const HomeLoanEmiCalculator = ({
  property = null,
  compact = false,
  defaultExpanded = false,
}) => {
  const { openEnquiryModal } = useModalContext();
  const { showToast } = useToast();

  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const initialPrice = useMemo(() => {
    const parsed = parsePropertyPriceToNumber(
      property?.startingPrice || property?.priceRange || property?.priceLabel,
    );
    return parsed && parsed >= MIN_PROPERTY_PRICE ? parsed : DEFAULT_PROPERTY_PRICE;
  }, [property?.startingPrice, property?.priceRange, property?.priceLabel]);

  const [propertyPriceInput, setPropertyPriceInput] = useState(() => String(initialPrice));
  const [downPaymentPercent, setDownPaymentPercent] = useState(DEFAULT_DOWN_PAYMENT_PERCENT);
  const [downPaymentInput, setDownPaymentInput] = useState(() =>
    String(Math.round((initialPrice * DEFAULT_DOWN_PAYMENT_PERCENT) / 100)),
  );
  const [annualRateInput, setAnnualRateInput] = useState(() => String(DEFAULT_INTEREST_RATE));
  const [tenureYearsInput, setTenureYearsInput] = useState(() => String(DEFAULT_TENURE_YEARS));

  const propertyPrice = useMemo(() => parseNumericInput(propertyPriceInput), [propertyPriceInput]);
  const downPayment = useMemo(() => parseNumericInput(downPaymentInput), [downPaymentInput]);
  const annualRate = useMemo(() => parseNumericInput(annualRateInput), [annualRateInput]);
  const tenureYears = useMemo(() => {
    const parsed = parseNumericInput(tenureYearsInput);
    return parsed === null ? null : Math.round(parsed);
  }, [tenureYearsInput]);

  const { errors, isValid } = useMemo(
    () =>
      validateEmiInputs({
        propertyPrice,
        downPayment,
        annualRate,
        tenureYears,
      }),
    [propertyPrice, downPayment, annualRate, tenureYears],
  );

  const emiResult = useMemo(
    () =>
      calculateHomeLoanEmi({
        propertyPrice: propertyPrice ?? 0,
        downPayment: downPayment ?? 0,
        annualRate: annualRate ?? 0,
        tenureYears: tenureYears ?? MIN_TENURE_YEARS,
      }),
    [propertyPrice, downPayment, annualRate, tenureYears],
  );

  const handlePropertyPriceChange = (rawValue) => {
    setPropertyPriceInput(rawValue);
    const numeric = parseNumericInput(rawValue);
    if (numeric === null) return;
    const clampedForDp = Math.max(0, numeric);
    setDownPaymentInput(String(Math.round((clampedForDp * downPaymentPercent) / 100)));
  };

  const handleDownPaymentAmountChange = (rawValue) => {
    setDownPaymentInput(rawValue);
    const numeric = parseNumericInput(rawValue);
    if (numeric === null) return;
    if (propertyPrice && propertyPrice > 0) {
      const pct = Math.min(90, Math.max(0, (numeric / propertyPrice) * 100));
      setDownPaymentPercent(Number(pct.toFixed(1)));
    }
  };

  const handleDownPaymentPercentChange = (rawValue) => {
    const pct = Math.min(90, Math.max(0, Number(rawValue) || 0));
    setDownPaymentPercent(pct);
    const safePrice = Math.max(0, propertyPrice || 0);
    setDownPaymentInput(String(Math.round((safePrice * pct) / 100)));
  };

  const handleInterestRateChange = (rawValue) => {
    setAnnualRateInput(rawValue);
  };

  const handleTenureChange = (rawValue) => {
    setTenureYearsInput(rawValue);
  };

  const normalizeOnBlur = (rawValue, setter, { integer = false } = {}) => {
    const numeric = parseNumericInput(rawValue);
    if (numeric === null) {
      setter('');
      return;
    }
    setter(String(integer ? Math.round(numeric) : numeric));
  };

  const handleReset = () => {
    setPropertyPriceInput(String(initialPrice));
    setDownPaymentPercent(DEFAULT_DOWN_PAYMENT_PERCENT);
    setDownPaymentInput(String(Math.round((initialPrice * DEFAULT_DOWN_PAYMENT_PERCENT) / 100)));
    setAnnualRateInput(String(DEFAULT_INTEREST_RATE));
    setTenureYearsInput(String(DEFAULT_TENURE_YEARS));
  };

  const displayTenureYears = tenureYears ?? 0;

  const handleDownloadPdf = () => {
    if (!isValid) {
      showToast('Please resolve input validation errors before downloading.', 'error');
      return;
    }
    downloadLoanSummaryPdf({
      propertyName: property?.name || '',
      propertyPrice,
      downPayment,
      downPaymentPercent,
      loanAmount: emiResult.principal,
      annualRate,
      tenureYears,
      totalMonths: emiResult.totalMonths,
      monthlyEmi: emiResult.monthlyEmi,
      totalInterest: emiResult.totalInterest,
      totalRepayment: emiResult.totalRepayment,
    });
    showToast('Loan EMI summary PDF downloaded.', 'success');
  };

  const handleEnquireNow = () => {
    const summaryText = property?.name
      ? `I am interested in ${property.name}${property.location ? ` (${property.location})` : ''}. Estimated Home Loan EMI: ${formatINR(emiResult.monthlyEmi)}/month for ${displayTenureYears} years at ${Number(annualRate || 0)}% p.a. (Loan Amount: ${formatINR(emiResult.principal)}). Please share official pricing & payment plans.`
      : `Home Loan EMI Enquiry — Property Value: ${formatINR(propertyPrice ?? 0)}, Down Payment: ${formatINR(downPayment ?? 0)} (${downPaymentPercent}%), Loan Amount: ${formatINR(emiResult.principal)}, Estimated EMI: ${formatINR(emiResult.monthlyEmi)}/month for ${displayTenureYears} yrs at ${Number(annualRate || 0)}% p.a.`;

    openEnquiryModal(property?.name || '', property?.category || 'Flats', summaryText);
  };

  // Donut chart stroke lengths
  const principalArc = (emiResult.principalPercentage / 100) * DONUT_CIRCUMFERENCE;
  const interestArc = Math.max(0, DONUT_CIRCUMFERENCE - principalArc);

  const sliderStyle = (val, min, max) => {
    const pct = max > min ? Math.min(100, Math.max(0, ((val - min) / (max - min)) * 100)) : 0;
    return {
      background: `linear-gradient(to right, #C6A15B 0%, #102B50 ${pct}%, #E2E8F0 ${pct}%, #E2E8F0 100%)`,
    };
  };

  return (
    <section
      id="emi-calculator"
      aria-label="Home Loan EMI Calculator"
      className={
        compact
          ? 'py-4'
          : 'py-10 sm:py-12 bg-[#F5F7FA] border-t border-slate-200/80'
      }
    >
      <div className={compact ? '' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'}>
        {/* Compact Minimized / Expand Trigger */}
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={isExpanded}
          aria-controls="emi-calculator-panel"
          className="w-full text-left bg-white rounded-2xl border border-slate-200 hover:border-[#C6A15B]/70 px-5 py-4 sm:px-6 sm:py-4 shadow-sm hover:shadow-md transition-all flex items-center justify-between gap-4 cursor-pointer group"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#FDF8ED] border border-[#C6A15B]/40 flex items-center justify-center text-[#102B50] shrink-0">
              <Calculator className="w-5 h-5 text-[#C6A15B]" />
            </div>
            <div className="min-w-0">
              <span className="block text-sm sm:text-base font-bold text-[#102B50] font-heading">
                {isExpanded ? 'Hide EMI Calculator' : 'Calculate Your EMI'}
              </span>
              <span className="block text-xs text-slate-500 mt-0.5">
                Estimate your monthly home loan payment.
              </span>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#174A85] group-hover:text-[#102B50] shrink-0">
            <span className="hidden sm:inline">
              {isExpanded ? 'Collapse' : 'Expand'}
            </span>
            <ChevronDown
              className={`w-5 h-5 text-[#C6A15B] transition-transform duration-300 ${
                isExpanded ? 'rotate-180' : ''
              }`}
            />
          </span>
        </button>

        {/* Smoothly Collapsible Calculator Panel (stays mounted to preserve state) */}
        <div
          id="emi-calculator-panel"
          aria-hidden={!isExpanded}
          className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
            isExpanded
              ? 'grid-rows-[1fr] opacity-100 mt-6'
              : 'grid-rows-[0fr] opacity-0 mt-0 pointer-events-none'
          }`}
        >
          <div className={isExpanded ? 'overflow-hidden visible' : 'overflow-hidden invisible'}>
            {/* Main Calculator Card */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-[0_14px_40px_rgba(16,43,80,0.06)] overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* LEFT PANEL: Interactive Sliders & Inputs (7 cols) */}
            <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 space-y-7 border-b lg:border-b-0 lg:border-r border-slate-200">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#FDF8ED] border border-[#C6A15B]/40 flex items-center justify-center text-[#102B50]">
                    <Landmark className="w-4 h-4 text-[#C6A15B]" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#102B50] font-heading">
                      Configure Loan Parameters
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Adjust sliders or enter exact figures in Indian Rupees (₹)
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#174A85] hover:bg-[#EBF3FC] border border-slate-200 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>

              {/* 1. Property Price */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="emi-property-price"
                    className="text-xs font-bold uppercase tracking-wider text-[#202A35]"
                  >
                    Property Price
                  </label>
                  <span className="text-xs font-bold text-[#102B50] bg-[#FDF8ED] px-2.5 py-1 rounded-md border border-[#C6A15B]/40">
                    {formatINR(propertyPrice)}
                  </span>
                </div>
                <div className="relative">
                  <IndianRupee className="w-4 h-4 text-[#174A85] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="emi-property-price"
                    type="number"
                    min={0}
                    step={100000}
                    value={propertyPriceInput}
                    onChange={(e) => handlePropertyPriceChange(e.target.value)}
                    onBlur={(e) => normalizeOnBlur(e.target.value, setPropertyPriceInput)}
                    className={`w-full pl-9 pr-4 py-2.5 rounded-xl border text-sm font-semibold text-[#102B50] bg-[#F5F7FA] focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                      errors.propertyPrice
                        ? 'border-rose-500 focus:ring-rose-500/30'
                        : 'border-slate-200 focus:border-[#C6A15B] focus:ring-[#C6A15B]/25'
                    }`}
                  />
                </div>
                <input
                  aria-label="Property price slider"
                  type="range"
                  min={MIN_PROPERTY_PRICE}
                  max={MAX_PROPERTY_PRICE}
                  step={100000}
                  value={Math.min(MAX_PROPERTY_PRICE, Math.max(MIN_PROPERTY_PRICE, propertyPrice || MIN_PROPERTY_PRICE))}
                  onChange={(e) => handlePropertyPriceChange(e.target.value)}
                  style={sliderStyle(
                    Math.min(MAX_PROPERTY_PRICE, Math.max(MIN_PROPERTY_PRICE, propertyPrice || MIN_PROPERTY_PRICE)),
                    MIN_PROPERTY_PRICE,
                    MAX_PROPERTY_PRICE,
                  )}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer accent-[#102B50]"
                />
                <div className="flex justify-between text-[10px] font-medium text-slate-400">
                  <span>₹5 Lakhs</span>
                  <span>₹10 Cr</span>
                  <span>₹25 Cr</span>
                </div>
                {errors.propertyPrice && (
                  <p className="text-xs text-rose-600 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.propertyPrice}</span>
                  </p>
                )}
              </div>

              {/* 2. Down Payment (Amount + 0-90% Slider) */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="emi-down-payment"
                    className="text-xs font-bold uppercase tracking-wider text-[#202A35]"
                  >
                    Down Payment
                  </label>
                  <span className="text-xs font-bold text-[#102B50] bg-[#FDF8ED] px-2.5 py-1 rounded-md border border-[#C6A15B]/40">
                    {formatINR(downPayment)} ({downPaymentPercent}%)
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                  <div className="sm:col-span-2 relative">
                    <IndianRupee className="w-4 h-4 text-[#174A85] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="emi-down-payment"
                      type="number"
                      min={0}
                      step={50000}
                      value={downPaymentInput}
                      onChange={(e) => handleDownPaymentAmountChange(e.target.value)}
                      onBlur={(e) => normalizeOnBlur(e.target.value, setDownPaymentInput)}
                      className={`w-full pl-9 pr-4 py-2.5 rounded-xl border text-sm font-semibold text-[#102B50] bg-[#F5F7FA] focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                        errors.downPayment
                          ? 'border-rose-500 focus:ring-rose-500/30'
                          : 'border-slate-200 focus:border-[#C6A15B] focus:ring-[#C6A15B]/25'
                      }`}
                    />
                  </div>
                  <div className="px-3.5 py-2.5 rounded-xl bg-[#FDF8ED] border border-[#C6A15B]/40 text-center">
                    <span className="text-[10px] uppercase tracking-wider text-[#9D7B38] block font-bold">
                      Share
                    </span>
                    <span className="text-sm font-extrabold text-[#102B50]">
                      {downPaymentPercent}%
                    </span>
                  </div>
                </div>
                <input
                  aria-label="Down payment percentage slider"
                  type="range"
                  min={0}
                  max={90}
                  step={1}
                  value={Math.min(90, Math.max(0, downPaymentPercent))}
                  onChange={(e) => handleDownPaymentPercentChange(e.target.value)}
                  style={sliderStyle(Math.min(90, Math.max(0, downPaymentPercent)), 0, 90)}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer accent-[#102B50]"
                />
                <div className="flex justify-between text-[10px] font-medium text-slate-400">
                  <span>0%</span>
                  <span>20% (Recommended)</span>
                  <span>90%</span>
                </div>
                {errors.downPayment && (
                  <p className="text-xs text-rose-600 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.downPayment}</span>
                  </p>
                )}
              </div>

              {/* 3. Calculated Loan Amount (Synchronized) */}
              <div className="p-4 rounded-2xl bg-[#EBF3FC]/70 border border-[#174A85]/15 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#174A85] block">
                    Net Principal Loan Amount
                  </span>
                  <span className="text-xs text-slate-600">
                    Property Price − Down Payment
                  </span>
                </div>
                <div className="text-xl sm:text-2xl font-extrabold text-[#102B50] font-heading">
                  {formatINR(emiResult.principal)}
                </div>
              </div>

              {/* 4. Interest Rate & 5. Loan Tenure (2-Column Grid) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Annual Interest Rate */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="emi-interest-rate"
                      className="text-xs font-bold uppercase tracking-wider text-[#202A35]"
                    >
                      Interest Rate (% p.a.)
                    </label>
                    <span className="text-xs font-bold text-[#174A85]">
                      {Number(annualRate || 0).toFixed(2)}%
                    </span>
                  </div>
                  <div className="relative">
                    <Percent className="w-4 h-4 text-[#174A85] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="emi-interest-rate"
                      type="number"
                      min={0}
                      max={MAX_INTEREST_RATE}
                      step={0.05}
                      value={annualRateInput}
                      onChange={(e) => handleInterestRateChange(e.target.value)}
                      onBlur={(e) => normalizeOnBlur(e.target.value, setAnnualRateInput)}
                      className={`w-full pl-9 pr-4 py-2.5 rounded-xl border text-sm font-semibold text-[#102B50] bg-[#F5F7FA] focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                        errors.annualRate
                          ? 'border-rose-500 focus:ring-rose-500/30'
                          : 'border-slate-200 focus:border-[#C6A15B] focus:ring-[#C6A15B]/25'
                      }`}
                    />
                  </div>
                  <input
                    aria-label="Annual interest rate slider"
                    type="range"
                    min={0}
                    max={20}
                    step={0.05}
                    value={Math.min(20, Math.max(0, Number(annualRate) || 0))}
                    onChange={(e) => handleInterestRateChange(e.target.value)}
                    style={sliderStyle(Math.min(20, Math.max(0, Number(annualRate) || 0)), 0, 20)}
                    className="w-full h-2 rounded-full appearance-none cursor-pointer accent-[#102B50]"
                  />
                  <div className="flex justify-between text-[10px] font-medium text-slate-400">
                    <span>0%</span>
                    <span>8.5%</span>
                    <span>20%</span>
                  </div>
                  {errors.annualRate && (
                    <p className="text-xs text-rose-600 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.annualRate}</span>
                    </p>
                  )}
                </div>

                {/* Loan Tenure */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="emi-tenure-years"
                      className="text-xs font-bold uppercase tracking-wider text-[#202A35]"
                    >
                      Loan Tenure (Years)
                    </label>
                    <span className="text-xs font-bold text-[#174A85]">
                      {displayTenureYears} {displayTenureYears === 1 ? 'Yr' : 'Yrs'} ({emiResult.totalMonths}m)
                    </span>
                  </div>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-[#174A85] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="emi-tenure-years"
                      type="number"
                      min={MIN_TENURE_YEARS}
                      max={MAX_TENURE_YEARS}
                      step={1}
                      value={tenureYearsInput}
                      onChange={(e) => handleTenureChange(e.target.value)}
                      onBlur={(e) => normalizeOnBlur(e.target.value, setTenureYearsInput, { integer: true })}
                      className={`w-full pl-9 pr-4 py-2.5 rounded-xl border text-sm font-semibold text-[#102B50] bg-[#F5F7FA] focus:bg-white focus:outline-none focus:ring-2 transition-all ${
                        errors.tenureYears
                          ? 'border-rose-500 focus:ring-rose-500/30'
                          : 'border-slate-200 focus:border-[#C6A15B] focus:ring-[#C6A15B]/25'
                      }`}
                    />
                  </div>
                  <input
                    aria-label="Loan tenure slider"
                    type="range"
                    min={MIN_TENURE_YEARS}
                    max={MAX_TENURE_YEARS}
                    step={1}
                    value={Math.min(MAX_TENURE_YEARS, Math.max(MIN_TENURE_YEARS, tenureYears || MIN_TENURE_YEARS))}
                    onChange={(e) => handleTenureChange(e.target.value)}
                    style={sliderStyle(
                      Math.min(MAX_TENURE_YEARS, Math.max(MIN_TENURE_YEARS, tenureYears || MIN_TENURE_YEARS)),
                      MIN_TENURE_YEARS,
                      MAX_TENURE_YEARS,
                    )}
                    className="w-full h-2 rounded-full appearance-none cursor-pointer accent-[#102B50]"
                  />
                  <div className="flex justify-between text-[10px] font-medium text-slate-400">
                    <span>1 Yr</span>
                    <span>15 Yrs</span>
                    <span>30 Yrs</span>
                  </div>
                  {errors.tenureYears && (
                    <p className="text-xs text-rose-600 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errors.tenureYears}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT PANEL: EMI Results, Donut Chart & Summary (5 cols) */}
            <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 bg-gradient-to-b from-[#F5F7FA] to-white flex flex-col justify-between gap-6">
              {/* Prominent Monthly EMI Banner */}
              <div className="p-6 rounded-2xl bg-sapphire-gradient text-white border border-[#C6A15B]/35 shadow-lg text-center">
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#E5C378] block mb-1">
                  Your Estimated Monthly EMI
                </span>
                <div className="text-3xl sm:text-4xl font-extrabold font-heading text-white tracking-tight">
                  {formatINR(emiResult.monthlyEmi)}
                  <span className="text-sm font-normal text-slate-300 ml-1">/ month</span>
                </div>
                <p className="text-[11px] text-slate-200 mt-1.5">
                  For {displayTenureYears} {displayTenureYears === 1 ? 'year' : 'years'} ({emiResult.totalMonths} monthly instalments) at {Number(annualRate || 0).toFixed(2)}% p.a.
                </p>
              </div>

              {/* Donut Chart + Legend */}
              <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center justify-center gap-6 py-2">
                <div className="relative w-44 h-44 shrink-0 flex items-center justify-center">
                  <svg
                    viewBox="0 0 180 180"
                    className="w-full h-full -rotate-90"
                    role="img"
                    aria-label={`Principal ${emiResult.principalPercentage.toFixed(1)}% vs Interest ${emiResult.interestPercentage.toFixed(1)}%`}
                  >
                    {/* Track */}
                    <circle
                      cx="90"
                      cy="90"
                      r={DONUT_RADIUS}
                      fill="none"
                      stroke="#E2E8F0"
                      strokeWidth="22"
                    />
                    {/* Interest Segment */}
                    <circle
                      cx="90"
                      cy="90"
                      r={DONUT_RADIUS}
                      fill="none"
                      stroke="#C6A15B"
                      strokeWidth="22"
                      strokeDasharray={`${interestArc} ${DONUT_CIRCUMFERENCE}`}
                      strokeDashoffset={-principalArc}
                      className="transition-all duration-500 ease-out"
                    />
                    {/* Principal Segment */}
                    <circle
                      cx="90"
                      cy="90"
                      r={DONUT_RADIUS}
                      fill="none"
                      stroke="#102B50"
                      strokeWidth="22"
                      strokeDasharray={`${principalArc} ${DONUT_CIRCUMFERENCE}`}
                      strokeDashoffset="0"
                      className="transition-all duration-500 ease-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500">
                      Principal
                    </span>
                    <span className="text-lg font-extrabold text-[#102B50] font-heading">
                      {emiResult.principalPercentage.toFixed(1)}%
                    </span>
                  </div>
                </div>

                {/* Breakdown Metrics */}
                <div className="w-full space-y-3">
                  <div className="p-3 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-[#102B50] shrink-0" />
                      <span className="text-xs font-medium text-slate-600">
                        Principal Amount
                      </span>
                    </div>
                    <span className="text-xs sm:text-sm font-bold text-[#102B50]">
                      {formatINR(emiResult.principal)}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-white border border-slate-200 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-[#C6A15B] shrink-0" />
                      <span className="text-xs font-medium text-slate-600">
                        Total Interest
                      </span>
                    </div>
                    <span className="text-xs sm:text-sm font-bold text-[#9D7B38]">
                      {formatINR(emiResult.totalInterest)}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-[#FDF8ED] border border-[#C6A15B]/40 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#102B50]">
                      Total Repayment
                    </span>
                    <span className="text-xs sm:text-sm font-extrabold text-[#102B50]">
                      {formatINR(emiResult.totalRepayment)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Compact Loan Summary */}
              <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2 text-xs">
                <div className="font-bold uppercase tracking-wider text-[10px] text-[#9D7B38] pb-1.5 border-b border-slate-200">
                  Loan Summary
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Property Value</span>
                  <span className="font-semibold text-[#102B50]">
                    {formatINR(propertyPrice)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Down Payment ({downPaymentPercent}%)</span>
                  <span className="font-semibold text-[#102B50]">
                    {formatINR(downPayment)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Loan Amount</span>
                  <span className="font-semibold text-[#102B50]">
                    {formatINR(emiResult.principal)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Interest Rate & Tenure</span>
                  <span className="font-semibold text-[#102B50]">
                    {Number(annualRate || 0).toFixed(2)}% • {displayTenureYears} {displayTenureYears === 1 ? 'Yr' : 'Yrs'}
                  </span>
                </div>
              </div>

              {/* Action Buttons: Download PDF & Enquire CTA */}
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={!isValid}
                  className="w-full py-3 px-4 rounded-xl border-2 border-[#102B50] text-[#102B50] hover:bg-[#102B50] hover:text-white disabled:opacity-50 disabled:cursor-not-allowed font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Loan Summary</span>
                </button>

                <button
                  type="button"
                  onClick={handleEnquireNow}
                  className="enquiry-pulse-btn w-full py-3.5 px-5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Interested in This Property? Enquire Now</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 pt-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Instant advisory assistance with leading Indian banks</span>
                </div>
              </div>
            </div>
          </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeLoanEmiCalculator;
