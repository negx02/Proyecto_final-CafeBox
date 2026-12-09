import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';

import { App } from './App';
import { ProveedorDeSesion } from './sesion/ContextoSesion';
import './estilos.css';

const raiz = document.getElementById('raiz');

if (!raiz) {
  throw new Error('No existe el elemento con id "raiz" en index.html');
}

createRoot(raiz).render(
  <StrictMode>
    <HashRouter>
      <ProveedorDeSesion>
        <App />
      </ProveedorDeSesion>
    </HashRouter>
  </StrictMode>,
);
