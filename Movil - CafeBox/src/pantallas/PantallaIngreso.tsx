import { useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';

import { direccionDelServicio } from '../api/cliente';
import { useOperacion } from '../api/consulta';
import { erroresPorCampo } from '../api/errores';
import { AvisoDeError, Boton, Campo } from '../componentes';
import { useSesion } from '../sesion/ContextoSesion';

export function PantallaIngreso() {
  const { estado, iniciarSesion, aviso } = useSesion();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const entrar = useOperacion(iniciarSesion);
  const campos = erroresPorCampo(entrar.error);

  if (estado === 'dentro') return <Navigate to="/" replace />;

  const enviar = (evento: FormEvent) => {
    evento.preventDefault();
    void entrar.ejecutar(correo.trim(), contrasena);
  };

  const sinDireccion = !direccionDelServicio();

  return (
    <div className="zona-superior zona-inferior zona-lados min-h-screen px-5 py-10">
      <div className="mx-auto flex min-h-[80vh] max-w-sm flex-col justify-center">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-cafe-900">CafeBox</h1>
          <p className="mt-1 text-base text-cafe-600">Aplicación del repartidor</p>
        </div>

        {aviso ? (
          <p className="mb-4 rounded-xl border border-ambar-200 bg-ambar-50 px-4 py-3 text-sm text-ambar-900">
            {aviso}
          </p>
        ) : null}

        {sinDireccion ? (
          <div className="mb-4 rounded-xl border border-ambar-200 bg-ambar-50 px-4 py-3">
            <p className="text-sm leading-relaxed text-ambar-900">
              Antes de entrar hay que decirle a la aplicación dónde está el servicio.
            </p>
            <Link to="/ajustes" className="mt-2 inline-block text-sm font-semibold text-ambar-900 underline">
              Ir a Ajustes
            </Link>
          </div>
        ) : null}

        <form onSubmit={enviar} className="space-y-4">
          <Campo
            etiqueta="Correo"
            type="email"
            inputMode="email"
            autoComplete="username"
            autoCapitalize="none"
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

          {entrar.error && Object.keys(campos).length === 0 ? <AvisoDeError error={entrar.error} /> : null}

          <Boton type="submit" grande disabled={entrar.enCurso || sinDireccion}>
            {entrar.enCurso ? 'Entrando…' : 'Entrar'}
          </Boton>
        </form>

        <Link to="/ajustes" className="mt-6 block text-center text-sm text-cafe-500 underline">
          Ajustes de conexión
        </Link>
      </div>
    </div>
  );
}
