import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';

type Variante = 'primario' | 'secundario' | 'peligro' | 'discreto';

const ESTILO_POR_VARIANTE: Record<Variante, string> = {
  primario: 'bg-tinta-800 text-tinta-50 hover:bg-tinta-900 disabled:bg-tinta-300',
  secundario:
    'border border-tinta-300 bg-white text-tinta-800 hover:bg-tinta-100 disabled:text-tinta-400',
  peligro: 'border border-rojo-200 bg-rojo-50 text-rojo-800 hover:bg-rojo-100 disabled:text-rojo-200',
  discreto: 'text-tinta-600 hover:bg-tinta-200 hover:text-tinta-900',
};

export function Boton({
  variante = 'primario',
  pequeno = false,
  anchoCompleto = false,
  className = '',
  children,
  ...resto
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: Variante;
  pequeno?: boolean;
  anchoCompleto?: boolean;
}) {
  return (
    <button
      type="button"
      className={[
        'inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-colors disabled:cursor-not-allowed',
        pequeno ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-2 text-sm',
        anchoCompleto ? 'w-full' : '',
        ESTILO_POR_VARIANTE[variante],
        className,
      ].join(' ')}
      {...resto}
    >
      {children}
    </button>
  );
}

export const Campo = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement> & { etiqueta: string; error?: string; ayuda?: string }
>(function Campo({ etiqueta, error, ayuda, className = '', ...resto }, ref) {
  const id = useId();
  const idAyuda = `${id}-ayuda`;
  const idError = `${id}-error`;

  return (
    <div className={className}>
      <label htmlFor={id} className="block text-xs font-medium text-tinta-600">
        {etiqueta}
      </label>
      <input
        ref={ref}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={[error ? idError : null, ayuda ? idAyuda : null].filter(Boolean).join(' ') || undefined}
        className={[
          'mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm text-tinta-900 placeholder:text-tinta-400',
          error ? 'border-rojo-200 bg-rojo-50' : 'border-tinta-300',
        ].join(' ')}
        {...resto}
      />
      {error ? (
        <p id={idError} className="mt-1 text-xs text-rojo-800" role="alert">
          {error}
        </p>
      ) : ayuda ? (
        <p id={idAyuda} className="mt-1 text-xs text-tinta-500">
          {ayuda}
        </p>
      ) : null}
    </div>
  );
});

export function CampoLargo({
  etiqueta,
  error,
  className = '',
  ...resto
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { etiqueta: string; error?: string }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-xs font-medium text-tinta-600">
        {etiqueta}
      </label>
      <textarea
        id={id}
        rows={3}
        aria-invalid={error ? true : undefined}
        className={[
          'mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm leading-relaxed text-tinta-900',
          error ? 'border-rojo-200 bg-rojo-50' : 'border-tinta-300',
        ].join(' ')}
        {...resto}
      />
      {error ? (
        <p className="mt-1 text-xs text-rojo-800" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function Lista({
  etiqueta,
  error,
  className = '',
  children,
  ...resto
}: SelectHTMLAttributes<HTMLSelectElement> & { etiqueta: string; error?: string }) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-xs font-medium text-tinta-600">
        {etiqueta}
      </label>
      <select
        id={id}
        aria-invalid={error ? true : undefined}
        className={[
          'mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm text-tinta-900',
          error ? 'border-rojo-200 bg-rojo-50' : 'border-tinta-300',
        ].join(' ')}
        {...resto}
      >
        {children}
      </select>
      {error ? (
        <p className="mt-1 text-xs text-rojo-800" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

type Tono = 'neutro' | 'verde' | 'ambar' | 'rojo' | 'azul';

const ESTILO_POR_TONO: Record<Tono, string> = {
  neutro: 'bg-tinta-100 text-tinta-700 ring-tinta-200',
  verde: 'bg-verde-50 text-verde-900 ring-verde-200',
  ambar: 'bg-ambar-50 text-ambar-900 ring-ambar-200',
  rojo: 'bg-rojo-50 text-rojo-900 ring-rojo-200',
  azul: 'bg-azul-50 text-azul-900 ring-azul-200',
};

export function Insignia({ tono = 'neutro', children }: { tono?: Tono; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${ESTILO_POR_TONO[tono]}`}
    >
      {children}
    </span>
  );
}

export function Tarjeta({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <div className={`rounded-xl border border-tinta-200 bg-white ${className}`}>{children}</div>
  );
}

export function Encabezado({
  titulo,
  descripcion,
  acciones,
}: {
  titulo: string;
  descripcion?: string;
  acciones?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-tinta-900">{titulo}</h1>
        {descripcion ? (
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-tinta-600">{descripcion}</p>
        ) : null}
      </div>
      {acciones ? <div className="flex flex-wrap gap-2">{acciones}</div> : null}
    </div>
  );
}

export function Dialogo({
  titulo,
  children,
  alCerrar,
  acciones,
}: {
  titulo: string;
  children: ReactNode;
  alCerrar: () => void;
  acciones: ReactNode;
}) {
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const alTeclear = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') alCerrar();
    };
    window.addEventListener('keydown', alTeclear);
    caja.current?.querySelector<HTMLElement>('input, select, textarea, button')?.focus();
    return () => window.removeEventListener('keydown', alTeclear);
  }, [alCerrar]);

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-tinta-900/40 p-0 sm:items-center sm:p-6">
      <div
        ref={caja}
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl"
      >
        <h2 className="text-base font-semibold text-tinta-900">{titulo}</h2>
        <div className="mt-4">{children}</div>
        <div className="mt-6 flex flex-wrap justify-end gap-2">{acciones}</div>
      </div>
    </div>
  );
}

export function Filtros({ children }: { children: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-end gap-3 rounded-xl border border-tinta-200 bg-white p-3">
      {children}
    </div>
  );
}
