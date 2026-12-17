import { describe, expect, it } from 'vitest';
import { calculateEmi, validateEmiInputs } from './emi';

describe('validateEmiInputs', () => {
  it('accepts valid loan inputs in years', () => {
    const result = validateEmiInputs({
      amount: '50000',
      rate: '8.5',
      tenure: '5',
      tenureUnit: 'years',
    });

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
    expect(result.parsed).toEqual({
      principal: 50000,
      annualRate: 8.5,
      totalMonths: 60,
    });
  });

  it('rejects empty or non-positive loan amounts', () => {
    expect(validateEmiInputs({ amount: '', rate: '8', tenure: '5' }).errors.amount).toBeDefined();
    expect(validateEmiInputs({ amount: '0', rate: '8', tenure: '5' }).errors.amount).toBeDefined();
    expect(validateEmiInputs({ amount: '-500', rate: '8', tenure: '5' }).errors.amount).toBeDefined();
  });

  it('rejects interest rates outside 0% to 100%', () => {
    expect(validateEmiInputs({ amount: '10000', rate: '', tenure: '3' }).errors.rate).toBeDefined();
    expect(validateEmiInputs({ amount: '10000', rate: '-1', tenure: '3' }).errors.rate).toBeDefined();
    expect(validateEmiInputs({ amount: '10000', rate: '105', tenure: '3' }).errors.rate).toBeDefined();
  });

  it('validates whole-number tenure bounds for years and months', () => {
    expect(
      validateEmiInputs({ amount: '10000', rate: '8', tenure: '2.5', tenureUnit: 'years' }).errors
        .tenure
    ).toBeDefined();
    expect(
      validateEmiInputs({ amount: '10000', rate: '8', tenure: '31', tenureUnit: 'years' }).errors
        .tenure
    ).toBeDefined();
    expect(
      validateEmiInputs({ amount: '10000', rate: '8', tenure: '361', tenureUnit: 'months' }).errors
        .tenure
    ).toBeDefined();
    expect(
      validateEmiInputs({ amount: '10000', rate: '8', tenure: '24', tenureUnit: 'months' }).isValid
    ).toBe(true);
  });
});

describe('calculateEmi', () => {
  it('computes accurate monthly EMI and total interest', () => {
    const result = calculateEmi({
      principal: 100000,
      annualRate: 10,
      totalMonths: 12,
    });

    expect(result.monthlyEmi).toBeCloseTo(8791.59, 2);
    expect(result.totalPayment).toBeCloseTo(105499.06, 2);
    expect(result.totalInterest).toBeCloseTo(5499.06, 2);
  });

  it('handles 0% interest rate without division by zero', () => {
    const result = calculateEmi({
      principal: 12000,
      annualRate: 0,
      totalMonths: 12,
    });

    expect(result.monthlyEmi).toBe(1000);
    expect(result.totalInterest).toBe(0);
    expect(result.totalPayment).toBe(12000);
  });
});
