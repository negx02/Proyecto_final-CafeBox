import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { api } from '../api/cliente';
import { useConsulta, useOperacion } from '../api/consulta';
import { ErrorDelServicio } from '../api/errores';
import { pedirUbicacion, type ResultadoDeUbicacion } from '../aparato/ubicacion';
import {
  AvisoDeError,
  AvisoDeExito,
  Boton,
  Cargando,
  ErrorDePantalla,
  Insignia,
  Tarjeta,
  Vacio,
} from '../componentes';
import type { EstadoEntrega, Ubicacion } from '../api/tipos';

type ProblemaDeUbicacion = Exclude<ResultadoDeUbicacion, { tipo: 'obtenida' }>;

const SIGUIENTE: Partial<Record<EstadoEntrega, { estado: EstadoEntrega; texto: string }>> = {
  PROGRAMADA: { estado: 'ARMADA', texto: 'Marcar armada' },
  ARMADA: { estado: 'ENVIADA', texto: 'Salí con esta caja' },
  ENVIADA: { estado: 'ENTREGADA', texto: 'Entregué la caja' },
};

export function PantallaEntrega() {
  const { id = '' } = useParams();
  const navegar = useNavigate();
  const entrega = useConsulta(() => api.entrega(id), [id]);

  const [buscandoUbicacion, setBuscandoUbicacion] = useState(false);
  const [problemaDeUbicacion, setProblemaDeUbicacion] = useState<ProblemaDeUbicacion | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  const avanzar = useOperacion(async (siguiente: EstadoEntrega, ubicacion?: Ubicacion) => {
    if (siguiente === 'ARMADA') await api.armar(id);
    if (siguiente === 'ENVIADA') await api.enviar(id);
    if (siguiente === 'ENTREGADA') await api.entregar(id, ubicacion);
    await entrega.refrescarEnSilencio();
    setExito(
      siguiente === 'ENTREGADA'
        ? ubicacion
          ? 'Entrega registrada con su ubicación.'
          : 'Entrega registrada sin ubicación.'
        : 'Listo, quedó registrado.',
    );
  });

  async function entregarConUbicacion() {
    setExito(null);
    setProblemaDeUbicacion(null);
    setBuscandoUbicacion(true);
    const resultado = await pedirUbicacion();
    setBuscandoUbicacion(false);

    if (resultado.tipo === 'obtenida') {
      await avanzar.ejecutar('ENTREGADA', resultado.ubicacion);
      return;
    }

    setProblemaDeUbicacion(resultado);
  }

  if (entrega.estado === 'cargando') return <Cargando mensaje="Abriendo la entrega…" />;

  if (entrega.estado === 'error') {
    const error = entrega.error;
    if (error instanceof ErrorDelServicio && error.esNoEncontrado) {
      return (
        <Vacio
          titulo="Esta entrega no existe"
          motivo="Puede que ya no esté en el sistema. Regresa a tu ruta y vuelve a entrar."
          accion={
            <Boton variante="secundario" onClick={() => navegar('/')}>
              Volver a mi ruta
            </Boton>
          }
        />
      );
    }
    return <ErrorDePantalla error={error} reintentar={entrega.recargar} />;
  }

  const datos = entrega.datos;
  if (!datos) return null;

  const siguiente = SIGUIENTE[datos.estado];
  const cobroPendiente = datos.cobro !== null && datos.cobro.estado !== 'COBRADO';

  return (
    <div className="space-y-4">
      <Link to="/" className="inline-block text-sm text-cafe-600 underline">
        Volver a mi ruta
      </Link>

      <Tarjeta className="p-5">
        <p className="text-sm font-medium uppercase tracking-wide text-cafe-500">Entregar en</p>
        <p className="mt-1 text-xl font-bold leading-snug text-cafe-900">
          {datos.direccionEntrega ?? 'Sin dirección'}
        </p>
        <p className="mt-1 text-base text-cafe-600">{datos.ciudad ?? '—'}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          <Insignia tono={datos.estado === 'ENTREGADA' ? 'verde' : 'azul'}>{datos.estado}</Insignia>
          {datos.cobro ? (
            <Insignia tono={datos.cobro.estado === 'COBRADO' ? 'verde' : 'ambar'}>
              {datos.cobro.estado === 'COBRADO' ? 'Pagada' : 'Sin pagar'}
            </Insignia>
          ) : null}
        </div>

        <p className="mt-4 text-sm text-cafe-600">
          {datos.plan?.nombre ?? 'Plan no disponible'} · {datos.bolsas}{' '}
          {datos.bolsas === 1 ? 'bolsa' : 'bolsas'} · ciclo {datos.ciclo}
        </p>
      </Tarjeta>

      {exito ? <AvisoDeExito>{exito}</AvisoDeExito> : null}
      {avanzar.error ? <AvisoDeError error={avanzar.error} /> : null}

      {datos.entregadaLatitud !== null && datos.entregadaLongitud !== null ? (
        <Tarjeta className="p-5">
          <p className="text-sm font-semibold text-cafe-800">Se entregó aquí</p>
          <p className="mt-1 font-mono text-sm text-cafe-700">
            {datos.entregadaLatitud.toFixed(6)}, {datos.entregadaLongitud.toFixed(6)}
          </p>
          {datos.entregadaPrecision !== null ? (
            <p className="mt-1 text-sm text-cafe-500">
              Precisión de {datos.entregadaPrecision} metros
            </p>
          ) : null}
        </Tarjeta>
      ) : null}

      {problemaDeUbicacion ? (
        <Tarjeta className="border-ambar-200 bg-ambar-50 p-5">
          <p className="text-sm font-semibold text-ambar-900">
            {problemaDeUbicacion.tipo === 'sin-permiso'
              ? 'Sin permiso de ubicación'
              : problemaDeUbicacion.tipo === 'no-disponible'
                ? 'Este aparato no da ubicación'
                : 'No se pudo leer la ubicación'}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-ambar-900">
            {problemaDeUbicacion.motivo}
          </p>
          <div className="mt-4 space-y-2">
            <Boton
              grande
              disabled={avanzar.enCurso}
              onClick={() => {
                setProblemaDeUbicacion(null);
                void avanzar.ejecutar('ENTREGADA');
              }}
            >
              Registrar la entrega sin ubicación
            </Boton>
            <Boton variante="secundario" disabled={buscandoUbicacion} onClick={entregarConUbicacion}>
              Volver a intentar con ubicación
            </Boton>
          </div>
        </Tarjeta>
      ) : null}

      {siguiente && !problemaDeUbicacion ? (
        <div className="space-y-2">
          {siguiente.estado === 'ENVIADA' && cobroPendiente ? (
            <p className="rounded-xl border border-ambar-200 bg-ambar-50 px-4 py-3 text-sm leading-relaxed text-ambar-900">
              Esta caja todavía no está pagada. El servicio no va a dejar que salga hasta que el
              cobro quede registrado.
            </p>
          ) : null}

          <Boton
            grande
            disabled={avanzar.enCurso || buscandoUbicacion}
            onClick={() => {
              setExito(null);
              if (siguiente.estado === 'ENTREGADA') {
                void entregarConUbicacion();
                return;
              }
              void avanzar.ejecutar(siguiente.estado);
            }}
          >
            {buscandoUbicacion
              ? 'Buscando tu ubicación…'
              : avanzar.enCurso
                ? 'Registrando…'
                : siguiente.texto}
          </Boton>

          {siguiente.estado === 'ENTREGADA' ? (
            <p className="px-1 text-center text-xs leading-relaxed text-cafe-500">
              Al registrarla se guarda dónde estabas, como constancia de la entrega.
            </p>
          ) : null}
        </div>
      ) : null}

      {datos.estado === 'ENTREGADA' ? (
        <Boton variante="secundario" onClick={() => navegar('/')}>
          Siguiente parada
        </Boton>
      ) : null}
    </div>
  );
}
