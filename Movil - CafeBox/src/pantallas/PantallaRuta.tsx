import { useState } from 'react';
import { Link } from 'react-router-dom';

import { api } from '../api/cliente';
import { useConsulta } from '../api/consulta';
import { Cargando, ErrorDePantalla, Insignia, Tarjeta, Vacio, Boton } from '../componentes';
import type { EstadoEntrega } from '../api/tipos';

const TEXTO_ESTADO: Record<EstadoEntrega, string> = {
  PROGRAMADA: 'Por armar',
  ARMADA: 'Por salir',
  ENVIADA: 'En camino',
  ENTREGADA: 'Entregada',
  SALTADA: 'Saltada',
};

const TONO_ESTADO: Record<EstadoEntrega, 'neutro' | 'verde' | 'ambar' | 'azul'> = {
  PROGRAMADA: 'neutro',
  ARMADA: 'ambar',
  ENVIADA: 'azul',
  ENTREGADA: 'verde',
  SALTADA: 'neutro',
};

function hoyEnTexto(): string {
  const ahora = new Date();
  const mes = String(ahora.getMonth() + 1).padStart(2, '0');
  const dia = String(ahora.getDate()).padStart(2, '0');
  return `${ahora.getFullYear()}-${mes}-${dia}`;
}

export function PantallaRuta() {
  const [dia, setDia] = useState(hoyEnTexto());
  const [soloPendientes, setSoloPendientes] = useState(true);

  const entregas = useConsulta(() => api.entregas({ fecha: dia }), [dia]);

  const visibles = (entregas.datos ?? []).filter((entrega) =>
    soloPendientes ? entrega.estado !== 'ENTREGADA' && entrega.estado !== 'SALTADA' : true,
  );

  const porEntregar = (entregas.datos ?? []).filter((e) => e.estado === 'ENVIADA').length;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-cafe-900">Mi ruta</h1>
        <p className="mt-0.5 text-sm text-cafe-600">
          {porEntregar === 0
            ? 'No traes cajas en camino.'
            : `${porEntregar} ${porEntregar === 1 ? 'caja en camino' : 'cajas en camino'}.`}
        </p>
      </div>

      <div className="flex gap-2">
        <input
          type="date"
          value={dia}
          onChange={(evento) => setDia(evento.target.value)}
          aria-label="Día de la ruta"
          className="min-h-[48px] flex-1 rounded-xl border border-cafe-300 bg-white px-4 text-base text-cafe-900"
        />
        <button
          type="button"
          onClick={() => setSoloPendientes((valor) => !valor)}
          aria-pressed={soloPendientes}
          className={[
            'min-h-[48px] rounded-xl px-4 text-sm font-semibold',
            soloPendientes ? 'bg-cafe-800 text-crema-50' : 'border border-cafe-300 bg-white text-cafe-700',
          ].join(' ')}
        >
          Pendientes
        </button>
      </div>

      {entregas.estado === 'cargando' ? <Cargando mensaje="Cargando tu ruta…" /> : null}

      {entregas.estado === 'error' ? (
        <ErrorDePantalla error={entregas.error} reintentar={entregas.recargar} />
      ) : null}

      {entregas.estado === 'vacio' ? (
        <Vacio
          titulo="No hay entregas este día"
          motivo="Prueba con otra fecha, o pide en el panel que se genere el ciclo."
          accion={
            <Boton variante="secundario" onClick={() => setDia(hoyEnTexto())}>
              Ver las de hoy
            </Boton>
          }
        />
      ) : null}

      {entregas.estado === 'listo' ? (
        visibles.length === 0 ? (
          <Vacio
            titulo="Terminaste la ruta"
            motivo="Todas las cajas de este día ya están entregadas o saltadas."
            accion={
              <Boton variante="secundario" onClick={() => setSoloPendientes(false)}>
                Ver todas
              </Boton>
            }
          />
        ) : (
          <ul className="space-y-3">
            {visibles.map((entrega) => (
              <li key={entrega.id}>
                <Link to={`/entregas/${entrega.id}`} className="block">
                  <Tarjeta className="p-4 active:bg-cafe-50">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-base font-semibold leading-snug text-cafe-900">
                        {entrega.direccionEntrega ?? 'Sin dirección'}
                      </p>
                      <Insignia tono={TONO_ESTADO[entrega.estado]}>
                        {TEXTO_ESTADO[entrega.estado]}
                      </Insignia>
                    </div>
                    <p className="mt-1 text-sm text-cafe-600">{entrega.ciudad ?? '—'}</p>
                    <p className="mt-2 text-sm text-cafe-500">
                      {entrega.plan?.nombre ?? 'Plan no disponible'} · {entrega.bolsas}{' '}
                      {entrega.bolsas === 1 ? 'bolsa' : 'bolsas'}
                    </p>
                  </Tarjeta>
                </Link>
              </li>
            ))}
          </ul>
        )
      ) : null}
    </div>
  );
}
