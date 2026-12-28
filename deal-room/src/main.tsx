import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/red-hat-display';
import '@fontsource-variable/red-hat-text';
import { App } from './App';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
