import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react';
import { useId } from 'react';

import { ErrorDeRed, ErrorDelServicio, mensajeParaElUsuario, valeLaPenaReintentar } from './api/errores';

type Variante = 'primario' | 'secundario' | 'peligro';

const ESTILO: Record<Variante, string> = {
  primario: 'bg-cafe-800 text-crema-50 active:bg-cafe-900 disabled:bg-cafe-300',
  secundario: 'border border-cafe-300 bg-white text-cafe-800 active:bg-cafe-100',
  peligro: 'border border-rojo-200 bg-rojo-50 text-rojo-700 active:bg-rojo-100',
};

export function Boton({
  variante = 'primario',
  grande = false,
  className = '',
  children,
  ...resto
}: ButtonHTMLAttributes<HTMLButtonElement> & { variante?: Variante; grande?: boolean }) {
  return (
    <button
      type="button"
      className={[
        'inline-flex w-full items-center justify-center gap-2 rounded-xl font-semibold transition-colors disabled:cursor-not-allowed',
        grande ? 'min-h-[56px] px-5 text-base' : 'min-h-[44px] px-4 text-sm',
        ESTILO[variante],
        className,
      ].join(' ')}
      {...resto}
    >
      {children}
    </button>
  );
}

export function Campo({
  etiqueta,
  error,
  ayuda,
  className = '',
  ...resto
}: InputHTMLAttributes<HTMLInputElement> & { etiqueta: string; error?: string; ayuda?: string }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-medium text-cafe-700">
        {etiqueta}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        className={[
          'mt-1.5 min-h-[52px] w-full rounded-xl border bg-white px-4 text-base text-cafe-900',
          error ? 'border-rojo-200 bg-rojo-50' : 'border-cafe-300',
        ].join(' ')}
        {...resto}
      />
      {error ? (
        <p className="mt-1 text-sm text-rojo-700" role="alert">
          {error}
        </p>
      ) : ayuda ? (
        <p className="mt-1 text-sm leading-relaxed text-cafe-500">{ayuda}</p>
      ) : null}
    </div>
  );
}

type Tono = 'neutro' | 'verde' | 'ambar' | 'rojo' | 'azul';

const TONO: Record<Tono, string> = {
  neutro: 'bg-cafe-100 text-cafe-700',
  verde: 'bg-verde-50 text-verde-900',
  ambar: 'bg-ambar-50 text-ambar-900',
  rojo: 'bg-rojo-50 text-rojo-900',
  azul: 'bg-azul-50 text-azul-900',
};

export function Insignia({ tono = 'neutro', children }: { tono?: Tono; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-semibold ${TONO[tono]}`}>
      {children}
    </span>
  );
}

export function Tarjeta({ className = '', children }: { className?: string; children: ReactNode }) {
  return <div className={`rounded-2xl border border-cafe-200 bg-white ${className}`}>{children}</div>;
}

export function Cargando({ mensaje = 'Cargando…' }: { mensaje?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16" role="status" aria-live="polite">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-cafe-200 border-t-cafe-700" />
      <p className="text-sm text-cafe-600">{mensaje}</p>
    </div>
  );
}

export function Vacio({ titulo, motivo, accion }: { titulo: string; motivo: string; accion?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-cafe-300 bg-white px-5 py-12 text-center">
      <h2 className="text-base font-semibold text-cafe-900">{titulo}</h2>
      <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-cafe-600">{motivo}</p>
      {accion ? <div className="mt-5">{accion}</div> : null}
    </div>
  );
}

export function ErrorDePantalla({ error, reintentar }: { error: unknown; reintentar?: () => void }) {
  const esDeRed = error instanceof ErrorDeRed;
  return (
    <div className="rounded-2xl border border-rojo-200 bg-rojo-50 px-5 py-10 text-center" role="alert">
      <h2 className="text-base font-semibold text-rojo-900">
        {esDeRed ? 'Sin conexión con el servicio' : 'No se pudo cargar'}
      </h2>
      <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-rojo-700">
        {mensajeParaElUsuario(error)}
      </p>
      {reintentar && valeLaPenaReintentar(error) ? (
        <div className="mt-5">
          <Boton variante="secundario" onClick={reintentar}>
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
        'rounded-xl border px-4 py-3 text-sm leading-relaxed',
        esRegla ? 'border-ambar-200 bg-ambar-50 text-ambar-900' : 'border-rojo-200 bg-rojo-50 text-rojo-700',
      ].join(' ')}
      role="alert"
    >
      {esRegla ? (
        <p className="text-xs font-semibold uppercase tracking-wide text-ambar-800">
          No se pudo registrar
        </p>
      ) : null}
      <p className={esRegla ? 'mt-1' : ''}>{mensajeParaElUsuario(error)}</p>
    </div>
  );
}

export function AvisoDeExito({ children }: { children: ReactNode }) {
  return (
    <div
      className="rounded-xl border border-verde-200 bg-verde-50 px-4 py-3 text-sm leading-relaxed text-verde-900"
      role="status"
    >
      {children}
    </div>
  );
}
