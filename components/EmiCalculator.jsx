import { useEffect, useId, useMemo, useState } from 'react';
import { CURRENCIES, LIMITS, calculateEmi, formatCurrency, validateEmiInputs } from '../utils/emi';
import './EmiCalculator.css';

export function EmiCalculator({
  defaultAmount = 50000,
  defaultRate = 8.5,
  defaultTenure = 5,
  defaultTenureUnit = 'years',
  defaultCurrency = 'USD',
  onCalculate,
}) {
  const uid = useId();
  const normalizedDefaultUnit = defaultTenureUnit === 'months' ? 'months' : 'years';
  const normalizedDefaultCurrency = CURRENCIES[defaultCurrency] ? defaultCurrency : 'USD';

  const [amount, setAmount] = useState(String(defaultAmount));
  const [rate, setRate] = useState(String(defaultRate));
  const [tenure, setTenure] = useState(String(defaultTenure));
  const [tenureUnit, setTenureUnit] = useState(normalizedDefaultUnit);
  const [currency, setCurrency] = useState(normalizedDefaultCurrency);

  useEffect(() => {
    setAmount(String(defaultAmount));
  }, [defaultAmount]);

  useEffect(() => {
    setRate(String(defaultRate));
  }, [defaultRate]);

  useEffect(() => {
    setTenure(String(defaultTenure));
  }, [defaultTenure]);

  useEffect(() => {
    setTenureUnit(normalizedDefaultUnit);
  }, [normalizedDefaultUnit]);

  useEffect(() => {
    setCurrency(normalizedDefaultCurrency);
  }, [normalizedDefaultCurrency]);

  const validation = useMemo(
    () => validateEmiInputs({ amount, rate, tenure, tenureUnit }),
    [amount, rate, tenure, tenureUnit]
  );

  const result = useMemo(() => {
    if (!validation.isValid || !validation.parsed) {
      return null;
    }
    return calculateEmi(validation.parsed);
  }, [validation]);

  useEffect(() => {
    if (typeof onCalculate === 'function') {
      onCalculate(result);
    }
  }, [result, onCalculate]);

  const handleUnitChange = (nextUnit) => {
    if (nextUnit === tenureUnit) return;

    const numeric = Number(tenure);
    if (Number.isInteger(numeric) && numeric > 0) {
      const converted =
        nextUnit === 'months'
          ? Math.min(LIMITS.tenureMonths.max, numeric * 12)
          : Math.max(LIMITS.tenureYears.min, Math.min(LIMITS.tenureYears.max, Math.round(numeric / 12)));
      setTenure(String(converted));
    }
    setTenureUnit(nextUnit);
  };

  const handleReset = () => {
    setAmount(String(defaultAmount));
    setRate(String(defaultRate));
    setTenure(String(defaultTenure));
    setTenureUnit(normalizedDefaultUnit);
    setCurrency(normalizedDefaultCurrency);
  };

  const currencyMeta = CURRENCIES[currency] ?? CURRENCIES.USD;
  const tenureBounds = tenureUnit === 'months' ? LIMITS.tenureMonths : LIMITS.tenureYears;

  const sliderAmount =
    !validation.errors.amount && Number.isFinite(Number(amount))
      ? Math.min(1_000_000, Math.max(1_000, Number(amount)))
      : 50_000;
  const sliderRate =
    !validation.errors.rate && Number.isFinite(Number(rate))
      ? Math.min(30, Math.max(0, Number(rate)))
      : 8.5;
  const sliderTenure =
    !validation.errors.tenure && Number.isFinite(Number(tenure))
      ? Math.min(tenureBounds.max, Math.max(tenureBounds.min, Number(tenure)))
      : tenureBounds.min;

  const principalPercent =
    result && result.totalPayment > 0 ? (result.principal / result.totalPayment) * 100 : 100;
  const interestPercent = result ? Math.max(0, 100 - principalPercent) : 0;

  const amountId = `${uid}-amount`;
  const amountErrId = `${uid}-amount-error`;
  const rateId = `${uid}-rate`;
  const rateErrId = `${uid}-rate-error`;
  const tenureId = `${uid}-tenure`;
  const tenureErrId = `${uid}-tenure-error`;
  const currencyId = `${uid}-currency`;

  return (
    <section className="emi-card" aria-label="Loan EMI Calculator">
      <header className="emi-header">
        <div>
          <h2 className="emi-title">Loan EMI Calculator</h2>
          <p className="emi-subtitle">Estimate your monthly installment and total interest.</p>
        </div>

        <div className="emi-header-actions">
          <label className="emi-hint" htmlFor={currencyId} style={{ display: 'none' }}>
            Currency
          </label>
          <select
            id={currencyId}
            aria-label="Currency"
            className="emi-currency-select"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
          >
            {Object.keys(CURRENCIES).map((code) => (
              <option key={code} value={code}>
                {code} ({CURRENCIES[code].symbol})
              </option>
            ))}
          </select>

          <button type="button" className="emi-reset-btn" onClick={handleReset}>
            Reset
          </button>
        </div>
      </header>

      <div className="emi-grid">
        <form className="emi-form" onSubmit={(e) => e.preventDefault()} noValidate>
          <div className="emi-field">
            <div className="emi-label-row">
              <label className="emi-label" htmlFor={amountId}>
                Loan Amount
              </label>
              <span className="emi-hint">
                {currencyMeta.symbol}
                {LIMITS.amount.min} – {currencyMeta.symbol}
                {LIMITS.amount.max.toLocaleString('en-US')}
              </span>
            </div>

            <div className={`emi-input-wrap ${validation.errors.amount ? 'is-invalid' : ''}`}>
              <span className="emi-affix">{currencyMeta.symbol}</span>
              <input
                id={amountId}
                type="number"
                inputMode="decimal"
                className="emi-input"
                min={LIMITS.amount.min}
                max={LIMITS.amount.max}
                step="100"
                value={amount}
                aria-invalid={Boolean(validation.errors.amount)}
                aria-describedby={validation.errors.amount ? amountErrId : undefined}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>

            <input
              type="range"
              className="emi-range"
              aria-label="Loan Amount slider"
              min={1000}
              max={1000000}
              step={1000}
              value={sliderAmount}
              onChange={(e) => setAmount(e.target.value)}
            />

            {validation.errors.amount && (
              <p id={amountErrId} className="emi-error" role="alert">
                {validation.errors.amount}
              </p>
            )}
          </div>

          <div className="emi-field">
            <div className="emi-label-row">
              <label className="emi-label" htmlFor={rateId}>
                Interest Rate (Annual)
              </label>
              <span className="emi-hint">
                {LIMITS.rate.min}% – {LIMITS.rate.max}%
              </span>
            </div>

            <div className={`emi-input-wrap ${validation.errors.rate ? 'is-invalid' : ''}`}>
              <input
                id={rateId}
                type="number"
                inputMode="decimal"
                className="emi-input"
                min={LIMITS.rate.min}
                max={LIMITS.rate.max}
                step="0.1"
                value={rate}
                aria-invalid={Boolean(validation.errors.rate)}
                aria-describedby={validation.errors.rate ? rateErrId : undefined}
                onChange={(e) => setRate(e.target.value)}
              />
              <span className="emi-affix is-suffix">%</span>
            </div>

            <input
              type="range"
              className="emi-range"
              aria-label="Interest Rate slider"
              min={0}
              max={30}
              step={0.1}
              value={sliderRate}
              onChange={(e) => setRate(e.target.value)}
            />

            {validation.errors.rate && (
              <p id={rateErrId} className="emi-error" role="alert">
                {validation.errors.rate}
              </p>
            )}
          </div>

          <div className="emi-field">
            <div className="emi-label-row">
              <label className="emi-label" htmlFor={tenureId}>
                Loan Tenure
              </label>

              <div className="emi-unit-toggle" role="group" aria-label="Tenure unit">
                <button
                  type="button"
                  className={`emi-unit-btn ${tenureUnit === 'years' ? 'is-active' : ''}`}
                  aria-pressed={tenureUnit === 'years'}
                  onClick={() => handleUnitChange('years')}
                >
                  Years
                </button>
                <button
                  type="button"
                  className={`emi-unit-btn ${tenureUnit === 'months' ? 'is-active' : ''}`}
                  aria-pressed={tenureUnit === 'months'}
                  onClick={() => handleUnitChange('months')}
                >
                  Months
                </button>
              </div>
            </div>

            <div className={`emi-input-wrap ${validation.errors.tenure ? 'is-invalid' : ''}`}>
              <input
                id={tenureId}
                type="number"
                inputMode="numeric"
                className="emi-input"
                min={tenureBounds.min}
                max={tenureBounds.max}
                step="1"
                value={tenure}
                aria-invalid={Boolean(validation.errors.tenure)}
                aria-describedby={validation.errors.tenure ? tenureErrId : undefined}
                onChange={(e) => setTenure(e.target.value)}
              />
              <span className="emi-affix is-suffix">{tenureUnit}</span>
            </div>

            <input
              type="range"
              className="emi-range"
              aria-label="Loan Tenure slider"
              min={tenureBounds.min}
              max={tenureBounds.max}
              step={1}
              value={sliderTenure}
              onChange={(e) => setTenure(e.target.value)}
            />

            {validation.errors.tenure && (
              <p id={tenureErrId} className="emi-error" role="alert">
                {validation.errors.tenure}
              </p>
            )}
          </div>
        </form>

        <aside className="emi-results" aria-live="polite">
          <div className="emi-primary-output">
            <span className="emi-output-label">Monthly EMI</span>
            <output className="emi-output-value" data-testid="monthly-emi">
              {result ? formatCurrency(result.monthlyEmi, currency) : '—'}
            </output>
          </div>

          <div className="emi-metrics">
            <div className="emi-metric-row">
              <span className="emi-metric-label">Principal Amount</span>
              <span className="emi-metric-value" data-testid="principal-amount">
                {result ? formatCurrency(result.principal, currency) : '—'}
              </span>
            </div>

            <div className="emi-metric-row">
              <span className="emi-metric-label">Total Interest</span>
              <span className="emi-metric-value is-interest" data-testid="total-interest">
                {result ? formatCurrency(result.totalInterest, currency) : '—'}
              </span>
            </div>

            <div className="emi-metric-row">
              <span className="emi-metric-label">Total Payment</span>
              <span className="emi-metric-value" data-testid="total-payment">
                {result ? formatCurrency(result.totalPayment, currency) : '—'}
              </span>
            </div>
          </div>

          {result ? (
            <div className="emi-breakdown">
              <div className="emi-bar" aria-hidden="true">
                <div className="emi-bar-principal" style={{ width: `${principalPercent}%` }} />
                <div className="emi-bar-interest" style={{ width: `${interestPercent}%` }} />
              </div>
              <div className="emi-legend">
                <span className="emi-legend-item">
                  <span className="emi-dot is-principal" />
                  Principal ({principalPercent.toFixed(1)}%)
                </span>
                <span className="emi-legend-item">
                  <span className="emi-dot is-interest" />
                  Interest ({interestPercent.toFixed(1)}%)
                </span>
              </div>
            </div>
          ) : (
            <p className="emi-invalid-note">Fix highlighted fields to see your EMI breakdown.</p>
          )}
        </aside>
      </div>
    </section>
  );
}

export default EmiCalculator;
