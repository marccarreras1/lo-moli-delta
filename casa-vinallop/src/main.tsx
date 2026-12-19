import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// caché local: las visitas siguientes cargan el estudio sin volver a descargarlo (solo en la web compilada;
// donde el navegador no lo permite, p. ej. dentro de un marco aislado, se sigue igual sin caché)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    try { navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => undefined); } catch { /* sin caché local */ }
  });
}
