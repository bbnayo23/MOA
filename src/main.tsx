import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { startSound } from './audio';
import { checkThemes } from './data/themes';
import { connect } from './net/supabase';
import './styles/fonts';
import './styles/global.scss';

if (import.meta.env.DEV) checkThemes();
startSound();
// installable app: offline-capable shell (public/sw.js); dev stays uncached
if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js');

// the server first (the loading screen is up meanwhile): unreachable → the app starts in offline mode
void connect().then(() =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  ),
);
