/**
 * Home Loan EMI calculation, Indian Rupee formatting, and validation utilities.
 * Pure frontend implementation — no external dependencies required.
 */

export const DEFAULT_PROPERTY_PRICE = 10000000; // ₹1,00,00,000 (1 Crore)
export const DEFAULT_DOWN_PAYMENT_PERCENT = 20; // 20%
export const DEFAULT_INTEREST_RATE = 8.5; // 8.5% p.a.
export const DEFAULT_TENURE_YEARS = 2; // 2 years (24 months)

export const MIN_PROPERTY_PRICE = 500000; // ₹5,00,000
export const MAX_PROPERTY_PRICE = 250000000; // ₹25,00,00,000 (25 Crore)
export const MIN_TENURE_YEARS = 1;
export const MAX_TENURE_YEARS = 30;
export const MAX_INTEREST_RATE = 25;

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inrNumberFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

/**
 * Format a numeric value in Indian Rupee notation (e.g., ₹1,00,000).
 */
export function formatINR(amount) {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) return '₹0';
  return inrFormatter.format(Math.round(numeric));
}

/**
 * Format a numeric value with Indian comma grouping without currency symbol.
 */
export function formatIndianNumber(amount) {
  const numeric = Number(amount);
  if (!Number.isFinite(numeric)) return '0';
  return inrNumberFormatter.format(Math.round(numeric));
}

/**
 * Parse a human-readable property price label (e.g. "₹1.45 Cr", "₹85 Lakhs")
 * into a numeric Rupee amount, or return null if unparseable (e.g. "Price on Request").
 */
export function parsePropertyPriceToNumber(priceLabel) {
  if (!priceLabel || typeof priceLabel !== 'string') return null;

  const normalized = priceLabel.toLowerCase().replace(/,/g, '').trim();
  const match = normalized.match(/(\d+(?:\.\d+)?)/);
  if (!match) return null;

  const value = parseFloat(match[1]);
  if (!Number.isFinite(value) || value <= 0) return null;

  if (/\b(cr|crore|crores)\b/.test(normalized)) {
    return Math.round(value * 10000000);
  }
  if (/\b(l|lac|lacs|lakh|lakhs)\b/.test(normalized)) {
    return Math.round(value * 100000);
  }
  if (/\b(k|thousand)\b/.test(normalized)) {
    return Math.round(value * 1000);
  }

  return Math.round(value);
}

/**
 * Validate EMI calculator inputs and return an errors map + boolean validity flag.
 */
export function validateEmiInputs({
  propertyPrice,
  downPayment,
  annualRate,
  tenureYears,
}) {
  const errors = {};

  if (!Number.isFinite(propertyPrice) || propertyPrice <= 0) {
    errors.propertyPrice = 'Please enter a valid property price greater than ₹0.';
  } else if (propertyPrice < MIN_PROPERTY_PRICE) {
    errors.propertyPrice = `Property price should be at least ${formatINR(MIN_PROPERTY_PRICE)}.`;
  }

  if (downPayment === null || downPayment === undefined || !Number.isFinite(downPayment)) {
    errors.downPayment = 'Please enter a valid down payment.';
  } else if (downPayment < 0) {
    errors.downPayment = 'Down payment cannot be negative.';
  } else if (Number.isFinite(propertyPrice) && downPayment > propertyPrice) {
    errors.downPayment = 'Down payment cannot exceed the property price.';
  }

  if (annualRate === null || annualRate === undefined || !Number.isFinite(annualRate)) {
    errors.annualRate = 'Please enter a valid interest rate.';
  } else if (annualRate < 0) {
    errors.annualRate = 'Interest rate cannot be negative.';
  } else if (annualRate > MAX_INTEREST_RATE) {
    errors.annualRate = `Interest rate cannot exceed ${MAX_INTEREST_RATE}% p.a.`;
  }

  if (!Number.isFinite(tenureYears) || tenureYears < MIN_TENURE_YEARS) {
    errors.tenureYears = `Loan tenure must be at least ${MIN_TENURE_YEARS} year.`;
  } else if (tenureYears > MAX_TENURE_YEARS) {
    errors.tenureYears = `Loan tenure cannot exceed ${MAX_TENURE_YEARS} years.`;
  }

  return {
    errors,
    isValid: Object.keys(errors).length === 0,
  };
}

/**
 * Calculate reducing-balance Home Loan EMI:
 * EMI = P * R * (1 + R)^N / ((1 + R)^N - 1)
 * Safely handles zero-interest and zero-principal cases without division errors.
 */
export function calculateHomeLoanEmi({
  propertyPrice,
  downPayment,
  annualRate,
  tenureYears,
}) {
  const safePrice = Math.max(0, Number(propertyPrice) || 0);
  const safeDownPayment = Math.min(safePrice, Math.max(0, Number(downPayment) || 0));
  const principal = Math.max(0, safePrice - safeDownPayment);
  const safeRate = Math.max(0, Number(annualRate) || 0);
  const safeTenureYears = Math.min(
    MAX_TENURE_YEARS,
    Math.max(MIN_TENURE_YEARS, Number(tenureYears) || MIN_TENURE_YEARS),
  );
  const totalMonths = Math.round(safeTenureYears * 12);

  if (principal <= 0 || totalMonths <= 0) {
    return {
      principal: 0,
      monthlyEmi: 0,
      totalInterest: 0,
      totalRepayment: 0,
      totalMonths,
      principalPercentage: 100,
      interestPercentage: 0,
    };
  }

  let monthlyEmi = 0;

  if (safeRate === 0) {
    monthlyEmi = principal / totalMonths;
  } else {
    const monthlyRate = safeRate / 12 / 100;
    const factor = Math.pow(1 + monthlyRate, totalMonths);
    const denominator = factor - 1;
    monthlyEmi = denominator > 0 ? (principal * monthlyRate * factor) / denominator : principal / totalMonths;
  }

  const totalRepayment = monthlyEmi * totalMonths;
  const totalInterest = Math.max(0, totalRepayment - principal);
  const principalPercentage = totalRepayment > 0 ? (principal / totalRepayment) * 100 : 100;
  const interestPercentage = totalRepayment > 0 ? (totalInterest / totalRepayment) * 100 : 0;

  return {
    principal,
    monthlyEmi,
    totalInterest,
    totalRepayment,
    totalMonths,
    principalPercentage,
    interestPercentage,
  };
}
