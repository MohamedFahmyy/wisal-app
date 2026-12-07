import React from 'react';
import { createRoot } from 'react-dom/client';
import { inject } from '@vercel/analytics';
import Clarity from '@microsoft/clarity';
import App from './App';
import './styles/global.css';
import './styles/templates.css';

inject();

const clarityProjectId = import.meta.env.VITE_CLARITY_PROJECT_ID || 'zpbwz7bcgg';
if (typeof window !== 'undefined' && clarityProjectId) {
  Clarity.init(clarityProjectId);
}

const container = document.getElementById('root');
const root = createRoot(container);

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
