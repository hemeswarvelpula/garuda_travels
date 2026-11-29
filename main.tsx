import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './garuda_self_drive_cars';
import './style.css';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
