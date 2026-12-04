import type { ReactNode } from 'react';

import { ErrorDeRed, ErrorDelServicio, mensajeParaElUsuario, valeLaPenaReintentar } from '../api/errores';
import { Boton } from './ui';

export function Cargando({ mensaje = 'Cargando…' }: { mensaje?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16" role="status" aria-live="polite">
      <span className="h-7 w-7 animate-spin rounded-full border-2 border-tinta-300 border-t-tinta-700" />
      <p className="text-sm text-tinta-600">{mensaje}</p>
    </div>
  );
}

export function CargandoTabla({ filas = 6, columnas = 5 }: { filas?: number; columnas?: number }) {
  return (
    <div className="overflow-hidden rounded-xl border border-tinta-200 bg-white" role="status" aria-live="polite">
      <span className="sr-only">Cargando…</span>
      <div className="h-10 border-b border-tinta-200 bg-tinta-50" />
      {Array.from({ length: filas }).map((_, fila) => (
        <div key={fila} className="flex animate-pulse gap-4 border-b border-tinta-100 px-4 py-3 last:border-0">
          {Array.from({ length: columnas }).map((__, columna) => (
            <div
              key={columna}
              className="h-3 rounded bg-tinta-100"
              style={{ width: `${100 / columnas - 3}%` }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export function Vacio({
  titulo,
  motivo,
  accion,
}: {
  titulo: string;
  motivo: string;
  accion?: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-dashed border-tinta-300 bg-white px-6 py-12 text-center">
      <h2 className="text-base font-semibold text-tinta-900">{titulo}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-tinta-600">{motivo}</p>
      {accion ? <div className="mt-5 flex justify-center">{accion}</div> : null}
    </div>
  );
}

export function ErrorDePantalla({
  error,
  reintentar,
  titulo,
}: {
  error: unknown;
  reintentar?: () => void;
  titulo?: string;
}) {
  const esDeRed = error instanceof ErrorDeRed;
  const esDelServidor = error instanceof ErrorDelServicio && error.estado >= 500;

  const encabezado =
    titulo ??
    (esDeRed
      ? 'No se pudo contactar el servicio'
      : esDelServidor
        ? 'El servicio tuvo un problema'
        : 'No se pudo cargar esta pantalla');

  return (
    <div className="rounded-xl border border-rojo-200 bg-rojo-50 px-6 py-10 text-center" role="alert">
      <h2 className="text-base font-semibold text-rojo-900">{encabezado}</h2>
      <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-rojo-800">
        {mensajeParaElUsuario(error)}
      </p>
      {esDeRed ? (
        <p className="mx-auto mt-2 max-w-lg text-xs text-rojo-700">
          Revisa que el servicio del avance 2 esté encendido en la dirección configurada.
        </p>
      ) : null}
      {reintentar && valeLaPenaReintentar(error) ? (
        <div className="mt-5 flex justify-center">
          <Boton onClick={reintentar} variante="secundario">
            Volver a intentar
          </Boton>
        </div>
      ) : null}
    </div>
  );
}

export function AvisoDeError({ error }: { error: unknown }) {
  if (!error) return null;

  const esRegla = error instanceof ErrorDelServicio && error.esReglaDeNegocio;

  return (
    <div
      className={[
        'rounded-lg border px-4 py-3 text-sm leading-relaxed',
        esRegla ? 'border-ambar-200 bg-ambar-50 text-ambar-900' : 'border-rojo-200 bg-rojo-50 text-rojo-800',
      ].join(' ')}
      role="alert"
    >
      {esRegla ? (
        <p className="text-xs font-semibold uppercase tracking-wide text-ambar-800">
          La operación no se pudo hacer
        </p>
      ) : null}
      <p className={esRegla ? 'mt-1' : ''}>{mensajeParaElUsuario(error)}</p>
      {esRegla && error instanceof ErrorDelServicio ? (
        <p className="mt-1 font-mono text-xs text-ambar-800">{error.codigo}</p>
      ) : null}
    </div>
  );
}

export function AvisoDeExito({ children }: { children: ReactNode }) {
  return (
    <div
      className="rounded-lg border border-verde-200 bg-verde-50 px-4 py-3 text-sm leading-relaxed text-verde-900"
      role="status"
    >
      {children}
    </div>
  );
}
