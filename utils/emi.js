export const LIMITS = {
  amount: { min: 1, max: 100_000_000 },
  rate: { min: 0, max: 100 },
  tenureYears: { min: 1, max: 30 },
  tenureMonths: { min: 1, max: 360 },
};

export const CURRENCIES = {
  USD: { code: 'USD', locale: 'en-US', symbol: '$' },
  INR: { code: 'INR', locale: 'en-IN', symbol: '₹' },
  EUR: { code: 'EUR', locale: 'en-IE', symbol: '€' },
};

/**
 * Parse a numeric input string safely, returning null when blank or invalid.
 */
function parseNumericInput(raw) {
  if (raw === '' || raw === null || raw === undefined) {
    return { empty: true, value: NaN };
  }
  const trimmed = String(raw).trim();
  if (trimmed === '') {
    return { empty: true, value: NaN };
  }
  const value = Number(trimmed);
  return { empty: false, value };
}

/**
 * Validate loan amount, annual interest rate, and tenure.
 * Returns { isValid, errors, parsed }.
 */
export function validateEmiInputs({ amount, rate, tenure, tenureUnit = 'years' }) {
  const errors = {};

  const parsedAmount = parseNumericInput(amount);
  if (parsedAmount.empty) {
    errors.amount = 'Loan amount is required.';
  } else if (!Number.isFinite(parsedAmount.value)) {
    errors.amount = 'Enter a valid numeric loan amount.';
  } else if (parsedAmount.value < LIMITS.amount.min) {
    errors.amount = `Loan amount must be at least ${LIMITS.amount.min}.`;
  } else if (parsedAmount.value > LIMITS.amount.max) {
    errors.amount = `Loan amount cannot exceed ${LIMITS.amount.max.toLocaleString('en-US')}.`;
  }

  const parsedRate = parseNumericInput(rate);
  if (parsedRate.empty) {
    errors.rate = 'Interest rate is required.';
  } else if (!Number.isFinite(parsedRate.value)) {
    errors.rate = 'Enter a valid numeric interest rate.';
  } else if (parsedRate.value < LIMITS.rate.min || parsedRate.value > LIMITS.rate.max) {
    errors.rate = `Interest rate must be between ${LIMITS.rate.min}% and ${LIMITS.rate.max}%.`;
  }

  const parsedTenure = parseNumericInput(tenure);
  const tenureBounds = tenureUnit === 'months' ? LIMITS.tenureMonths : LIMITS.tenureYears;
  const unitLabel = tenureUnit === 'months' ? 'months' : 'years';

  if (parsedTenure.empty) {
    errors.tenure = 'Loan tenure is required.';
  } else if (!Number.isFinite(parsedTenure.value) || !Number.isInteger(parsedTenure.value)) {
    errors.tenure = `Enter a whole number of ${unitLabel}.`;
  } else if (parsedTenure.value < tenureBounds.min || parsedTenure.value > tenureBounds.max) {
    errors.tenure = `Tenure must be between ${tenureBounds.min} and ${tenureBounds.max} ${unitLabel}.`;
  }

  const isValid = Object.keys(errors).length === 0;
  const totalMonths =
    !errors.tenure
      ? tenureUnit === 'months'
        ? parsedTenure.value
        : parsedTenure.value * 12
      : 0;

  return {
    isValid,
    errors,
    parsed: isValid
      ? {
          principal: parsedAmount.value,
          annualRate: parsedRate.value,
          totalMonths,
        }
      : null,
  };
}

/**
 * Compute monthly EMI, total payment, and total interest.
 */
export function calculateEmi({ principal, annualRate, totalMonths }) {
  const monthlyRate = annualRate / 12 / 100;

  let monthlyEmi;
  if (monthlyRate === 0) {
    monthlyEmi = principal / totalMonths;
  } else {
    const factor = Math.pow(1 + monthlyRate, totalMonths);
    monthlyEmi = (principal * monthlyRate * factor) / (factor - 1);
  }

  const totalPayment = monthlyEmi * totalMonths;
  const totalInterest = Math.max(0, totalPayment - principal);

  return {
    monthlyEmi,
    totalInterest,
    totalPayment,
    principal,
    totalMonths,
  };
}

/**
 * Format a numeric value as localized currency.
 */
export function formatCurrency(value, currencyCode = 'USD') {
  const config = CURRENCIES[currencyCode] ?? CURRENCIES.USD;
  return new Intl.NumberFormat(config.locale, {
    style: 'currency',
    currency: config.code,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}
