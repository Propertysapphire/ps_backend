import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Calculator } from 'lucide-react';
import HomeLoanEmiCalculator from '../components/sections/HomeLoanEmiCalculator';
import SeoHead from '../components/common/SeoHead';
import { buildBreadcrumbSchema } from '../utils/structuredData';

const EMI_BREADCRUMB = buildBreadcrumbSchema([
  { name: 'Home', path: '/' },
  { name: 'Home Loan EMI Calculator', path: '/emi-calculator' },
]);

export const EmiCalculatorPage = () => {
  return (
    <div className="bg-[#F5F7FA] min-h-screen">
      <SeoHead
        title="Home Loan EMI Calculator | Property Sapphire"
        description="Calculate your monthly home loan EMI, total interest outgo, and principal breakdown with the Property Sapphire Home Loan EMI Calculator."
        canonicalUrl="/emi-calculator"
        structuredData={EMI_BREADCRUMB}
      />
      {/* Top Breadcrumb Bar */}
      <div className="bg-[#0A1D36] text-white py-10 border-b border-[#C6A15B]/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E5C378] hover:text-white transition-colors mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#C6A15B]/15 border border-[#C6A15B]/40 flex items-center justify-center text-[#E5C378]">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-heading tracking-tight">
                Home Loan EMI Calculator
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                Calculate monthly instalments, interest outgo, and download your personalized loan summary.
              </p>
            </div>
          </div>
        </div>
      </div>

      <HomeLoanEmiCalculator defaultExpanded />
    </div>
  );
};

export default EmiCalculatorPage;
