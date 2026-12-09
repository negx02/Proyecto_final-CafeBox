import type { ReactNode } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';

import { Cargando } from './componentes';
import { PantallaAjustes } from './pantallas/PantallaAjustes';
import { PantallaEntrega } from './pantallas/PantallaEntrega';
import { PantallaIngreso } from './pantallas/PantallaIngreso';
import { PantallaRuta } from './pantallas/PantallaRuta';
import { useSesion } from './sesion/ContextoSesion';

function Marco({ children }: { children: ReactNode }) {
  const { usuario, aviso, descartarAviso } = useSesion();

  return (
    <div className="zona-lados zona-inferior min-h-screen">
      <header className="zona-superior sticky top-0 z-10 border-b border-cafe-200 bg-crema-50/95 backdrop-blur">
        <div className="flex items-center justify-between px-5 py-3">
          <span className="text-base font-bold text-cafe-900">CafeBox</span>
          <Link
            to="/ajustes"
            className="min-h-[40px] rounded-lg px-3 py-2 text-sm font-medium text-cafe-700 active:bg-cafe-100"
          >
            Ajustes
          </Link>
        </div>
        {usuario ? (
          <p className="truncate px-5 pb-2 text-xs text-cafe-500">{usuario.correo}</p>
        ) : null}
      </header>

      {aviso ? (
        <div className="flex items-start justify-between gap-3 border-b border-ambar-200 bg-ambar-50 px-5 py-3">
          <p className="text-sm text-ambar-900">{aviso}</p>
          <button
            type="button"
            onClick={descartarAviso}
            aria-label="Descartar aviso"
            className="shrink-0 rounded-lg px-2 py-1 text-sm text-ambar-900"
          >
            Cerrar
          </button>
        </div>
      ) : null}

      <main className="px-5 py-5">{children}</main>
    </div>
  );
}

function Protegida({ children }: { children: ReactNode }) {
  const { estado } = useSesion();
  const ubicacion = useLocation();

  if (estado === 'comprobando') return <Cargando mensaje="Comprobando tu sesión…" />;
  if (estado === 'fuera') {
    return <Navigate to="/ingresar" replace state={{ destino: ubicacion.pathname }} />;
  }
  return <Marco>{children}</Marco>;
}

export function App() {
  return (
    <Routes>
      <Route path="/ingresar" element={<PantallaIngreso />} />
      <Route
        path="/ajustes"
        element={
          <Marco>
            <PantallaAjustes />
          </Marco>
        }
      />
      <Route
        path="/"
        element={
          <Protegida>
            <PantallaRuta />
          </Protegida>
        }
      />
      <Route
        path="/entregas/:id"
        element={
          <Protegida>
            <PantallaEntrega />
          </Protegida>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
