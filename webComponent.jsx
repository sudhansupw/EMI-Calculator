import React from 'react';
import { createRoot } from 'react-dom/client';
import { EmiCalculator } from './components/EmiCalculator';
import calculatorStyles from './components/EmiCalculator.css?inline';

const OBSERVED_ATTRIBUTES = ['amount', 'rate', 'tenure', 'tenure-unit', 'currency'];

export class EmiCalculatorElement extends HTMLElement {
  static get observedAttributes() {
    return OBSERVED_ATTRIBUTES;
  }

  constructor() {
    super();
    this._root = null;
    this._mountPoint = null;
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    if (!this._mountPoint) {
      const style = document.createElement('style');
      style.textContent = calculatorStyles;

      this._mountPoint = document.createElement('div');
      this.shadowRoot.append(style, this._mountPoint);
      this._root = createRoot(this._mountPoint);
    }
    this._render();
  }

  disconnectedCallback() {
    if (this._root) {
      this._root.unmount();
      this._root = null;
      this._mountPoint = null;
    }
  }

  attributeChangedCallback() {
    if (this._root) {
      this._render();
    }
  }

  _getProps() {
    const amountAttr = this.getAttribute('amount');
    const rateAttr = this.getAttribute('rate');
    const tenureAttr = this.getAttribute('tenure');
    const tenureUnitAttr = this.getAttribute('tenure-unit');
    const currencyAttr = this.getAttribute('currency');

    return {
      defaultAmount: amountAttr !== null ? Number(amountAttr) : 50000,
      defaultRate: rateAttr !== null ? Number(rateAttr) : 8.5,
      defaultTenure: tenureAttr !== null ? Number(tenureAttr) : 5,
      defaultTenureUnit: tenureUnitAttr === 'months' ? 'months' : 'years',
      defaultCurrency: currencyAttr || 'USD',
      onCalculate: (detail) => {
        this.dispatchEvent(
          new CustomEvent('emi-change', {
            detail,
            bubbles: true,
            composed: true,
          })
        );
      },
    };
  }

  _render() {
    if (!this._root) return;
    this._root.render(React.createElement(EmiCalculator, this._getProps()));
  }
}

export function registerEmiCalculator(tagName = 'emi-calculator') {
  if (typeof window !== 'undefined' && 'customElements' in window) {
    if (!customElements.get(tagName)) {
      customElements.define(tagName, EmiCalculatorElement);
    }
  }
}
