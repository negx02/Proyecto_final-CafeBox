import { Link, useParams } from 'react-router-dom';

import { api } from '../../api/cliente';
import { useConsulta } from '../../api/consulta';
import { esRecursoInexistente } from '../../api/errores';
import { Cargando, ErrorDePantalla } from '../../componentes/Estados';
import {
  dinero,
  fecha,
  identificadorCorto,
  TEXTO_ESTADO_CAMBIO,
  TEXTO_ESTADO_COBRO,
  TEXTO_ESTADO_ENTREGA,
  TEXTO_ESTADO_SUSCRIPCION,
  TEXTO_FRECUENCIA,
  TONO_CAMBIO,
  TONO_COBRO,
  TONO_ENTREGA,
} from '../../componentes/formato';
import { Tabla, type Columna } from '../../componentes/Tabla';
import { Boton, Encabezado, Insignia, Tarjeta } from '../../componentes/ui';
import { NoEncontrado } from '../../PantallaNoEncontrada';
import type {
  CambioDePlanCrudo,
  CobroCrudo,
  EntregaCruda,
  EstadoSuscripcion,
} from '../../api/tipos';

const TONO_SUSCRIPCION: Record<EstadoSuscripcion, 'neutro' | 'verde' | 'ambar' | 'rojo'> = {
  ACTIVA: 'verde',
  PAUSADA: 'ambar',
  SUSPENDIDA: 'rojo',
  CANCELADA: 'neutro',
};

export function PantallaSuscripcion() {
  const { id = '' } = useParams();
  const suscripcion = useConsulta(() => api.suscripcion(id), [id]);

  if (suscripcion.estado === 'cargando') return <Cargando mensaje="Buscando la suscripción…" />;

  if (suscripcion.estado === 'error') {
    if (esRecursoInexistente(suscripcion.error)) {
      return (
        <NoEncontrado
          titulo="Esta suscripción no existe"
          motivo={`No hay ninguna suscripción con el identificador ${identificadorCorto(id)}. Puede que se haya escrito mal, o que nunca haya existido.`}
          enlace={{ a: '/suscripciones', texto: 'Ver todas las suscripciones' }}
        />
      );
    }
    return <ErrorDePantalla error={suscripcion.error} reintentar={suscripcion.recargar} />;
  }

  const datos = suscripcion.datos;
  if (!datos) return null;

  const entregas = [...datos.entregas].sort((a, b) => b.ciclo - a.ciclo);
  const cobros = [...datos.cobros].sort((a, b) => b.ciclo - a.ciclo);

  const columnasDeEntregas: Columna<EntregaCruda>[] = [
    { clave: 'ciclo', titulo: 'Ciclo', derecha: true, contenido: (e) => e.ciclo },
    { clave: 'fecha', titulo: 'Programada', contenido: (e) => fecha(e.fechaProgramada) },
    {
      clave: 'estado',
      titulo: 'Estado',
      contenido: (e) => (
        <div>
          <Insignia tono={TONO_ENTREGA[e.estado]}>{TEXTO_ESTADO_ENTREGA[e.estado]}</Insignia>
          {e.motivoSalto ? <p className="mt-1 text-xs text-tinta-500">{e.motivoSalto}</p> : null}
        </div>
      ),
    },
    { clave: 'bolsas', titulo: 'Bolsas', derecha: true, contenido: (e) => e.bolsas },
    {
      clave: 'entregada',
      titulo: 'Entregada',
      contenido: (e) =>
        e.entregadaEn ? (
          <div>
            <p>{fecha(e.entregadaEn)}</p>
            {e.entregadaLatitud !== null && e.entregadaLongitud !== null ? (
              <p className="text-xs text-tinta-500">con ubicación</p>
            ) : null}
          </div>
        ) : (
          <span className="text-tinta-400">—</span>
        ),
    },
    {
      clave: 'acciones',
      titulo: '',
      derecha: true,
      contenido: (e) => (
        <Link to={`/entregas/${e.id}`} className="text-xs text-azul-800 underline">
          Ver
        </Link>
      ),
    },
  ];

  const columnasDeCobros: Columna<CobroCrudo>[] = [
    { clave: 'ciclo', titulo: 'Ciclo', derecha: true, contenido: (c) => c.ciclo },
    { clave: 'fecha', titulo: 'Fecha', contenido: (c) => fecha(c.fecha) },
    { clave: 'monto', titulo: 'Monto', derecha: true, contenido: (c) => dinero(c.monto) },
    {
      clave: 'estado',
      titulo: 'Estado',
      contenido: (c) => (
        <div>
          <Insignia tono={TONO_COBRO[c.estado]}>{TEXTO_ESTADO_COBRO[c.estado]}</Insignia>
          {c.motivoFallo ? (
            <p className="mt-1 max-w-[14rem] truncate text-xs text-rojo-800" title={c.motivoFallo}>
              {c.motivoFallo}
            </p>
          ) : null}
        </div>
      ),
    },
  ];

  const columnasDeCambios: Columna<CambioDePlanCrudo>[] = [
    { clave: 'solicitado', titulo: 'Solicitado', contenido: (c) => fecha(c.solicitadoEn) },
    { clave: 'ciclo', titulo: 'Aplica desde', derecha: true, contenido: (c) => c.cicloAplica },
    {
      clave: 'estado',
      titulo: 'Estado',
      contenido: (c) => (
        <Insignia tono={TONO_CAMBIO[c.estado]}>{TEXTO_ESTADO_CAMBIO[c.estado]}</Insignia>
      ),
    },
    {
      clave: 'resuelto',
      titulo: 'Resuelto',
      contenido: (c) => (c.resueltoEn ? fecha(c.resueltoEn) : <span className="text-tinta-400">—</span>),
    },
  ];

  return (
    <>
      <Encabezado
        titulo={datos.cliente?.nombre ?? 'Cliente no disponible'}
        descripcion={`${datos.plan?.nombre ?? 'Plan no disponible'} · ${datos.direccionEntrega}, ${datos.ciudad}`}
        acciones={
          <Link to="/suscripciones">
            <Boton variante="secundario">Volver al listado</Boton>
          </Link>
        }
      />

      <div className="mb-6 grid gap-4 lg:grid-cols-3">
        <Tarjeta className="p-5 lg:col-span-2">
          <h2 className="text-sm font-semibold text-tinta-800">La suscripción</h2>
          <dl className="mt-3 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs text-tinta-500">Plan</dt>
              <dd className="text-tinta-900">{datos.plan?.nombre ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-xs text-tinta-500">Frecuencia</dt>
              <dd className="text-tinta-900">
                {datos.plan ? TEXTO_FRECUENCIA[datos.plan.frecuencia] : '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-tinta-500">Por entrega</dt>
              <dd className="tabular text-tinta-900">
                {datos.plan ? dinero(datos.plan.precioCiclo) : '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-tinta-500">Contrató</dt>
              <dd className="text-tinta-900">{fecha(datos.fechaInicio)}</dd>
            </div>
            <div>
              <dt className="text-xs text-tinta-500">Ciclos generados</dt>
              <dd className="tabular text-tinta-900">{datos.ciclosGenerados}</dd>
            </div>
            <div>
              <dt className="text-xs text-tinta-500">Próxima entrega</dt>
              <dd className="text-tinta-900">
                {datos.proximaEntrega ? fecha(datos.proximaEntrega.fechaProgramada) : 'Ninguna'}
              </dd>
            </div>
          </dl>
        </Tarjeta>

        <div className="space-y-4">
          <Tarjeta className="p-5">
            <h2 className="text-sm font-semibold text-tinta-800">Estado</h2>
            <div className="mt-3 space-y-2">
              <Insignia tono={TONO_SUSCRIPCION[datos.estado]}>
                {TEXTO_ESTADO_SUSCRIPCION[datos.estado]}
              </Insignia>
              {datos.pausadaDesde && datos.pausadaHasta ? (
                <p className="text-xs text-tinta-600">
                  En pausa del {fecha(datos.pausadaDesde)} al {fecha(datos.pausadaHasta)}
                </p>
              ) : null}
              {datos.canceladaEn ? (
                <p className="text-xs text-tinta-600">Cancelada el {fecha(datos.canceladaEn)}</p>
              ) : null}
              {datos.estado === 'SUSPENDIDA' ? (
                <p className="text-xs leading-relaxed text-rojo-800">
                  La suspendió un cobro fallido. Se reactiva sola cuando el cobro se reintenta con
                  éxito.
                </p>
              ) : null}
              {datos.omisionesConsecutivas > 0 ? (
                <p className="text-xs text-tinta-600">
                  {datos.omisionesConsecutivas} entregas saltadas seguidas
                </p>
              ) : null}
            </div>
          </Tarjeta>

          <Tarjeta className="p-5">
            <h2 className="text-sm font-semibold text-tinta-800">Identificador</h2>
            <p className="mt-2 break-all font-mono text-xs text-tinta-600">{datos.id}</p>
          </Tarjeta>
        </div>
      </div>

      <section className="mb-6">
        <h2 className="mb-2 text-sm font-semibold text-tinta-800">
          Historial de entregas ({entregas.length})
        </h2>
        {entregas.length === 0 ? (
          <p className="rounded-xl border border-dashed border-tinta-300 bg-white px-4 py-6 text-sm text-tinta-600">
            Todavía no se ha generado ninguna entrega de esta suscripción.
          </p>
        ) : (
          <Tabla
            etiqueta="Entregas de la suscripción"
            columnas={columnasDeEntregas}
            filas={entregas}
            claveDe={(e) => e.id}
            porPagina={10}
          />
        )}
      </section>

      <section className="mb-6">
        <h2 className="mb-2 text-sm font-semibold text-tinta-800">
          Historial de cobros ({cobros.length})
        </h2>
        {cobros.length === 0 ? (
          <p className="rounded-xl border border-dashed border-tinta-300 bg-white px-4 py-6 text-sm text-tinta-600">
            Todavía no hay cobros registrados.
          </p>
        ) : (
          <Tabla
            etiqueta="Cobros de la suscripción"
            columnas={columnasDeCobros}
            filas={cobros}
            claveDe={(c) => c.id}
            porPagina={10}
          />
        )}
      </section>

      {datos.cambiosDePlan.length > 0 ? (
        <section>
          <h2 className="mb-2 text-sm font-semibold text-tinta-800">
            Cambios de plan ({datos.cambiosDePlan.length})
          </h2>
          <Tabla
            etiqueta="Cambios de plan de la suscripción"
            columnas={columnasDeCambios}
            filas={datos.cambiosDePlan}
            claveDe={(c) => c.id}
            porPagina={5}
          />
        </section>
      ) : null}
    </>
  );
}
