import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { registerEmiCalculator } from './webComponent';

// Register <emi-calculator> as a standard Custom Element as well
registerEmiCalculator();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
