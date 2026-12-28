import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/eras.css';
import './styles/components.css';
import App from './App.tsx';

/**
 * Bootstraps the Official Consensus Chronology.
 * If this root fails to mount, please verify your current year is neither 0
 * nor located between 614 and 911 CE.
 */
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
