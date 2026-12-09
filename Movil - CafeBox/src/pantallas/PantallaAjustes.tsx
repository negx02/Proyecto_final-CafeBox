import { useState } from 'react';
import { Link } from 'react-router-dom';

import { api, direccionDelServicio, guardarDireccionDelServicio } from '../api/cliente';
import { useOperacion } from '../api/consulta';
import { elAparatoTieneUbicacion } from '../aparato/ubicacion';
import { AvisoDeError, AvisoDeExito, Boton, Campo, Tarjeta } from '../componentes';
import { useSesion } from '../sesion/ContextoSesion';

export function PantallaAjustes() {
  const { estado, usuario, cerrarSesion } = useSesion();
  const [direccion, setDireccion] = useState(direccionDelServicio());
  const [guardado, setGuardado] = useState(false);

  const probar = useOperacion(async () => {
    guardarDireccionDelServicio(direccion);
    setGuardado(true);
    return api.salud();
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-cafe-900">Ajustes</h1>
        <p className="mt-0.5 text-sm leading-relaxed text-cafe-600">
          La aplicación corre en el teléfono, así que necesita la dirección del servicio en la red,
          no <span className="font-mono">localhost</span>.
        </p>
      </div>

      <Tarjeta className="p-5">
        <Campo
          etiqueta="Dirección del servicio"
          type="url"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          placeholder="http://192.168.1.100:3000"
          ayuda="Es la dirección de la computadora donde corre el servicio, con su puerto."
          value={direccion}
          onChange={(evento) => {
            setDireccion(evento.target.value);
            setGuardado(false);
          }}
        />

        <div className="mt-4 space-y-2">
          <Boton grande disabled={probar.enCurso || !direccion.trim()} onClick={() => void probar.ejecutar()}>
            {probar.enCurso ? 'Probando…' : 'Guardar y probar'}
          </Boton>
        </div>

        <div className="mt-4 space-y-3">
          {probar.error ? <AvisoDeError error={probar.error} /> : null}
          {guardado && !probar.error && !probar.enCurso ? (
            <AvisoDeExito>La dirección quedó guardada y el servicio respondió.</AvisoDeExito>
          ) : null}
        </div>
      </Tarjeta>

      <Tarjeta className="p-5">
        <h2 className="text-sm font-semibold text-cafe-800">Ubicación</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-cafe-600">
          {elAparatoTieneUbicacion()
            ? 'Este aparato puede dar su ubicación. Se pide al registrar una entrega, no antes.'
            : 'Este aparato no da ubicación. Las entregas se pueden registrar igual, sin ella.'}
        </p>
      </Tarjeta>

      {estado === 'dentro' ? (
        <Tarjeta className="p-5">
          <h2 className="text-sm font-semibold text-cafe-800">Sesión</h2>
          <p className="mt-1 text-sm text-cafe-600">{usuario?.correo}</p>
          <div className="mt-4">
            <Boton variante="peligro" onClick={cerrarSesion}>
              Cerrar sesión
            </Boton>
          </div>
        </Tarjeta>
      ) : null}

      <Link to={estado === 'dentro' ? '/' : '/ingresar'} className="block text-center text-sm text-cafe-600 underline">
        {estado === 'dentro' ? 'Volver a mi ruta' : 'Volver al ingreso'}
      </Link>
    </div>
  );
}
