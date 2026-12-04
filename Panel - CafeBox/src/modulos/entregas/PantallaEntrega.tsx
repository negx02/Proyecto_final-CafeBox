import { Link, useParams } from 'react-router-dom';

import { api } from '../../api/cliente';
import { useConsulta, useOperacion } from '../../api/consulta';
import { ErrorDelServicio } from '../../api/errores';
import { AvisoDeError, Cargando, ErrorDePantalla } from '../../componentes/Estados';
import {
  fecha,
  identificadorCorto,
  TEXTO_ESTADO_COBRO,
  TEXTO_ESTADO_ENTREGA,
  TONO_COBRO,
  TONO_ENTREGA,
} from '../../componentes/formato';
import { NoEncontrado } from '../../PantallaNoEncontrada';
import { Boton, Encabezado, Insignia, Tarjeta } from '../../componentes/ui';
import type { EstadoEntrega } from '../../api/tipos';

const PASOS: EstadoEntrega[] = ['PROGRAMADA', 'ARMADA', 'ENVIADA', 'ENTREGADA'];

export function PantallaEntrega() {
  const { id = '' } = useParams();
  const entrega = useConsulta(() => api.entrega(id), [id]);

  const avanzar = useOperacion(async (siguiente: EstadoEntrega) => {
    if (siguiente === 'ARMADA') await api.armarEntrega(id);
    if (siguiente === 'ENVIADA') await api.enviarEntrega(id);
    if (siguiente === 'ENTREGADA') await api.recibirEntrega(id);
    await entrega.refrescarEnSilencio();
  });

  if (entrega.estado === 'cargando') return <Cargando mensaje="Buscando la entrega…" />;

  if (entrega.estado === 'error') {
    const error = entrega.error;
    if (error instanceof ErrorDelServicio && error.esNoEncontrado) {
      return (
        <NoEncontrado
          titulo="Esta entrega no existe"
          motivo={`No hay ninguna entrega con el identificador ${identificadorCorto(id)}. Puede que se haya escrito mal, o que ya no exista.`}
          enlace={{ a: '/entregas', texto: 'Ver todas las entregas' }}
        />
      );
    }
    return <ErrorDePantalla error={error} reintentar={entrega.recargar} />;
  }

  const datos = entrega.datos;
  if (!datos) return null;

  const posicion = PASOS.indexOf(datos.estado);
  const siguiente = posicion >= 0 && posicion < PASOS.length - 1 ? PASOS[posicion + 1] : null;

  return (
    <>
      <Encabezado
        titulo={`Entrega del ${fecha(datos.fechaProgramada)}`}
        descripcion={`Ciclo ${datos.ciclo} · ${datos.plan?.nombre ?? 'Plan no disponible'}`}
        acciones={
          <>
            <Link to="/entregas">
              <Boton variante="secundario">Volver a la lista</Boton>
            </Link>
            {siguiente ? (
              <Boton disabled={avanzar.enCurso} onClick={() => void avanzar.ejecutar(siguiente)}>
                {siguiente === 'ARMADA'
                  ? 'Armar'
                  : siguiente === 'ENVIADA'
                    ? 'Enviar'
                    : 'Marcar entregada'}
              </Boton>
            ) : null}
          </>
        }
      />

      {avanzar.error ? (
        <div className="mb-4">
          <AvisoDeError error={avanzar.error} />
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-3">
        <Tarjeta className="p-5 lg:col-span-2">
          <h2 className="text-sm font-semibold text-tinta-800">Recorrido</h2>
          <ol className="mt-4 space-y-3">
            {PASOS.map((paso, indice) => {
              const hecho = posicion >= indice;
              return (
                <li key={paso} className="flex items-start gap-3">
                  <span
                    className={[
                      'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-medium',
                      hecho ? 'bg-tinta-800 text-tinta-50' : 'bg-tinta-100 text-tinta-400',
                    ].join(' ')}
                  >
                    {indice + 1}
                  </span>
                  <div>
                    <p className={hecho ? 'text-tinta-900' : 'text-tinta-500'}>
                      {TEXTO_ESTADO_ENTREGA[paso]}
                    </p>
                    {paso === 'ARMADA' && datos.armadaEn ? (
                      <p className="text-xs text-tinta-500">{fecha(datos.armadaEn)}</p>
                    ) : null}
                    {paso === 'ENVIADA' && datos.enviadaEn ? (
                      <p className="text-xs text-tinta-500">{fecha(datos.enviadaEn)}</p>
                    ) : null}
                    {paso === 'ENTREGADA' && datos.entregadaEn ? (
                      <p className="text-xs text-tinta-500">{fecha(datos.entregadaEn)}</p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>

          {datos.estado === 'SALTADA' ? (
            <p className="mt-4 rounded-lg border border-tinta-200 bg-tinta-50 px-4 py-3 text-sm text-tinta-700">
              Esta entrega se saltó{datos.motivoSalto ? `: ${datos.motivoSalto.toLowerCase()}` : ''}. No
              se arma ni se cobra.
            </p>
          ) : null}
        </Tarjeta>

        <div className="space-y-4">
          <Tarjeta className="p-5">
            <h2 className="text-sm font-semibold text-tinta-800">Estado</h2>
            <div className="mt-3 space-y-2">
              <Insignia tono={TONO_ENTREGA[datos.estado]}>
                {TEXTO_ESTADO_ENTREGA[datos.estado]}
              </Insignia>
              {datos.cobro ? (
                <div>
                  <Insignia tono={TONO_COBRO[datos.cobro.estado]}>
                    Cobro {TEXTO_ESTADO_COBRO[datos.cobro.estado].toLowerCase()}
                  </Insignia>
                </div>
              ) : null}
            </div>
          </Tarjeta>

          <Tarjeta className="p-5">
            <h2 className="text-sm font-semibold text-tinta-800">Destino</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div>
                <dt className="text-xs text-tinta-500">Ciudad</dt>
                <dd className="text-tinta-900">{datos.ciudad ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-xs text-tinta-500">Dirección</dt>
                <dd className="leading-relaxed text-tinta-900">{datos.direccionEntrega ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-xs text-tinta-500">Contenido</dt>
                <dd className="text-tinta-900">
                  {datos.bolsas} {datos.bolsas === 1 ? 'bolsa' : 'bolsas'}
                </dd>
              </div>
            </dl>
          </Tarjeta>
        </div>
      </div>
    </>
  );
}
