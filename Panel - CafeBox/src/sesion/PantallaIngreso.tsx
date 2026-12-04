import { useState, type FormEvent } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

import { erroresPorCampo } from '../api/errores';
import { useOperacion } from '../api/consulta';
import { AvisoDeError } from '../componentes/Estados';
import { IconoTaza } from '../componentes/Iconos';
import { Boton, Campo } from '../componentes/ui';
import { useSesion } from './ContextoSesion';

export function PantallaIngreso() {
  const { estado, iniciarSesion, aviso } = useSesion();
  const ubicacion = useLocation();
  const destino = (ubicacion.state as { destino?: string } | null)?.destino ?? '/';

  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const entrar = useOperacion(iniciarSesion);
  const campos = erroresPorCampo(entrar.error);

  if (estado === 'dentro') {
    return <Navigate to={destino} replace />;
  }

  const enviar = (evento: FormEvent) => {
    evento.preventDefault();
    void entrar.ejecutar(correo.trim(), contrasena);
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-tinta-800 text-tinta-50">
            <IconoTaza className="h-6 w-6" />
          </span>
          <h1 className="text-xl font-semibold text-tinta-900">Panel administrativo</h1>
          <p className="mt-1 text-sm text-tinta-600">
            Entra con tu cuenta del personal para administrar el negocio.
          </p>
        </div>

        {aviso ? (
          <p className="mb-4 rounded-lg border border-ambar-200 bg-ambar-50 px-4 py-3 text-sm text-ambar-900">
            {aviso}
          </p>
        ) : null}

        <form onSubmit={enviar} className="space-y-4 rounded-xl border border-tinta-200 bg-white p-5">
          <Campo
            etiqueta="Correo"
            type="email"
            autoComplete="username"
            autoFocus
            required
            value={correo}
            error={campos.correo}
            onChange={(evento) => setCorreo(evento.target.value)}
          />
          <Campo
            etiqueta="Contraseña"
            type="password"
            autoComplete="current-password"
            required
            value={contrasena}
            error={campos.contrasena}
            onChange={(evento) => setContrasena(evento.target.value)}
          />

          {entrar.error && Object.keys(campos).length === 0 ? (
            <AvisoDeError error={entrar.error} />
          ) : null}

          <Boton type="submit" anchoCompleto disabled={entrar.enCurso}>
            {entrar.enCurso ? 'Entrando…' : 'Entrar'}
          </Boton>
        </form>

        <p className="mt-4 text-center text-xs leading-relaxed text-tinta-500">
          El panel sólo acepta cuentas con rol de administrador. Las cuentas de cliente se usan en el
          portal, no aquí.
        </p>
      </div>
    </div>
  );
}
