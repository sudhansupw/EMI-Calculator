import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EmiCalculator } from './EmiCalculator';
import { registerEmiCalculator } from '../webComponent';

describe('EmiCalculator', () => {
  it('renders default EMI and total interest outputs', () => {
    render(<EmiCalculator />);

    expect(screen.getByTestId('monthly-emi')).toHaveTextContent('$1,025.83');
    expect(screen.getByTestId('total-interest')).toHaveTextContent('$11,549.59');
  });

  it('recalculates outputs when inputs change', () => {
    render(<EmiCalculator defaultAmount={100000} defaultRate={10} defaultTenure={1} />);

    expect(screen.getByTestId('monthly-emi')).toHaveTextContent('$8,791.59');
    expect(screen.getByTestId('total-interest')).toHaveTextContent('$5,499.06');

    fireEvent.change(screen.getByLabelText('Interest Rate (Annual)'), {
      target: { value: '0' },
    });

    expect(screen.getByTestId('monthly-emi')).toHaveTextContent('$8,333.33');
    expect(screen.getByTestId('total-interest')).toHaveTextContent('$0.00');
  });

  it('shows validation errors and hides stale outputs on invalid input', () => {
    render(<EmiCalculator />);

    fireEvent.change(screen.getByLabelText('Loan Amount'), {
      target: { value: '-100' },
    });

    expect(screen.getByRole('alert')).toHaveTextContent('Loan amount must be at least 1.');
    expect(screen.getByTestId('monthly-emi')).toHaveTextContent('—');
    expect(screen.getByTestId('total-interest')).toHaveTextContent('—');
  });

  it('converts tenure when toggling between years and months and supports reset', () => {
    render(<EmiCalculator defaultAmount={50000} defaultRate={8.5} defaultTenure={5} />);

    fireEvent.click(screen.getByRole('button', { name: 'Months' }));
    expect(screen.getByLabelText('Loan Tenure')).toHaveValue(60);

    fireEvent.change(screen.getByLabelText('Loan Amount'), { target: { value: '20000' } });
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByLabelText('Loan Amount')).toHaveValue(50000);
    expect(screen.getByLabelText('Loan Tenure')).toHaveValue(5);
  });

  it('registers <emi-calculator> as a Web Component', () => {
    registerEmiCalculator();
    expect(customElements.get('emi-calculator')).toBeDefined();
  });
});
