import { useEffect, useMemo, useState, type ReactNode } from 'react';

import { Boton } from './ui';

export interface Columna<T> {
  clave: string;
  titulo: string;
  ancho?: string;
  derecha?: boolean;
  contenido: (fila: T) => ReactNode;
}

export function Tabla<T>({
  columnas,
  filas,
  claveDe,
  porPagina = 15,
  etiqueta,
  resaltar,
}: {
  columnas: Columna<T>[];
  filas: T[];
  claveDe: (fila: T) => string;
  porPagina?: number;
  etiqueta: string;
  resaltar?: (fila: T) => boolean;
}) {
  const [pagina, setPagina] = useState(1);
  const paginas = Math.max(1, Math.ceil(filas.length / porPagina));

  useEffect(() => {
    if (pagina > paginas) setPagina(1);
  }, [paginas, pagina]);

  const visibles = useMemo(
    () => filas.slice((pagina - 1) * porPagina, pagina * porPagina),
    [filas, pagina, porPagina],
  );

  const desde = filas.length === 0 ? 0 : (pagina - 1) * porPagina + 1;
  const hasta = Math.min(pagina * porPagina, filas.length);

  return (
    <div className="overflow-hidden rounded-xl border border-tinta-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <caption className="sr-only">{etiqueta}</caption>
          <thead>
            <tr className="border-b border-tinta-200 bg-tinta-50 text-left">
              {columnas.map((columna) => (
                <th
                  key={columna.clave}
                  scope="col"
                  style={columna.ancho ? { width: columna.ancho } : undefined}
                  className={[
                    'px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-tinta-600',
                    columna.derecha ? 'text-right' : '',
                  ].join(' ')}
                >
                  {columna.titulo}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibles.map((fila) => (
              <tr
                key={claveDe(fila)}
                className={[
                  'border-b border-tinta-100 last:border-0 hover:bg-tinta-50',
                  resaltar?.(fila) ? 'bg-ambar-50/60' : '',
                ].join(' ')}
              >
                {columnas.map((columna) => (
                  <td
                    key={columna.clave}
                    className={[
                      'px-4 py-2.5 align-middle text-tinta-800',
                      columna.derecha ? 'text-right tabular' : '',
                    ].join(' ')}
                  >
                    {columna.contenido(fila)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {paginas > 1 ? (
        <div className="flex items-center justify-between gap-3 border-t border-tinta-200 bg-tinta-50 px-4 py-2">
          <p className="text-xs text-tinta-600" aria-live="polite">
            {desde}–{hasta} de {filas.length}
          </p>
          <div className="flex gap-2">
            <Boton
              variante="secundario"
              pequeno
              onClick={() => setPagina((n) => Math.max(1, n - 1))}
              disabled={pagina === 1}
            >
              Anterior
            </Boton>
            <Boton
              variante="secundario"
              pequeno
              onClick={() => setPagina((n) => Math.min(paginas, n + 1))}
              disabled={pagina === paginas}
            >
              Siguiente
            </Boton>
          </div>
        </div>
      ) : (
        <div className="border-t border-tinta-200 bg-tinta-50 px-4 py-2">
          <p className="text-xs text-tinta-600">
            {filas.length} {filas.length === 1 ? 'renglón' : 'renglones'}
          </p>
        </div>
      )}
    </div>
  );
}
