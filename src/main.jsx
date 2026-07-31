import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App.jsx';

/* The original stylesheet is reused unchanged as the single source of truth
   for the design system. */
import '../assets/css/styles.css';

/* HashRouter rather than BrowserRouter: the build is served from a
   sub-directory under MAMP with no rewrite rules, so deep links must not
   hit Apache. */
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>
);
