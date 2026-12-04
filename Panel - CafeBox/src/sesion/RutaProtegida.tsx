import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

import { Cargando } from '../componentes/Estados';
import { Boton } from '../componentes/ui';
import { useSesion } from './ContextoSesion';

export function RutaProtegida({ children }: { children: ReactNode }) {
  const { estado, esAdmin, cerrarSesion, usuario } = useSesion();
  const ubicacion = useLocation();

  if (estado === 'comprobando') {
    return <Cargando mensaje="Comprobando tu sesión…" />;
  }

  if (estado === 'fuera') {
    return <Navigate to="/ingresar" replace state={{ destino: ubicacion.pathname + ubicacion.search }} />;
  }

  if (!esAdmin) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-rojo-200 bg-rojo-50 p-8 text-center">
        <h1 className="text-lg font-semibold text-rojo-900">Esta cuenta no administra el negocio</h1>
        <p className="mt-2 text-sm leading-relaxed text-rojo-800">
          Entraste con {usuario?.correo}, que es una cuenta de cliente. El panel es sólo para el
          personal. Si eres cliente, tu portal es el otro.
        </p>
        <div className="mt-6 flex justify-center">
          <Boton onClick={cerrarSesion} variante="secundario">
            Entrar con otra cuenta
          </Boton>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
