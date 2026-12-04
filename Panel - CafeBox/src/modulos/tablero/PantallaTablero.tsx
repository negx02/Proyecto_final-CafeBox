import { useState } from 'react';
import { Link } from 'react-router-dom';

import { api } from '../../api/cliente';
import { useConsulta } from '../../api/consulta';
import { Cargando, ErrorDePantalla, Vacio } from '../../componentes/Estados';
import { dinero, fecha, hoyEnTexto, TEXTO_FRECUENCIA } from '../../componentes/formato';
import { Tabla, type Columna } from '../../componentes/Tabla';
import { Boton, Campo, Encabezado, Filtros, Insignia, Tarjeta } from '../../componentes/ui';
import type { ResumenDelTablero } from '../../api/tipos';

type RenglonPorPlan = ResumenDelTablero['porPlan'][number];

function Numero({
  titulo,
  valor,
  detalle,
  tono = 'neutro',
}: {
  titulo: string;
  valor: string;
  detalle?: string;
  tono?: 'neutro' | 'verde' | 'ambar' | 'rojo';
}) {
  const borde = {
    neutro: 'border-tinta-200',
    verde: 'border-verde-200',
    ambar: 'border-ambar-200',
    rojo: 'border-rojo-200',
  }[tono];

  return (
    <Tarjeta className={`${borde} p-4`}>
      <p className="text-xs font-medium uppercase tracking-wide text-tinta-500">{titulo}</p>
      <p className="mt-1.5 text-2xl font-semibold tabular text-tinta-900">{valor}</p>
      {detalle ? <p className="mt-1 text-xs text-tinta-500">{detalle}</p> : null}
    </Tarjeta>
  );
}

export function PantallaTablero() {
  const [desde, setDesde] = useState(`${hoyEnTexto().slice(0, 7)}-01`);
  const [hasta, setHasta] = useState(hoyEnTexto());
  const [periodo, setPeriodo] = useState({ desde, hasta });

  const resumen = useConsulta(() => api.tablero(periodo), [periodo.desde, periodo.hasta], {
    estaVacio: (datos) =>
      datos.suscriptores.activos === 0 &&
      datos.suscriptores.pausados === 0 &&
      datos.suscriptores.suspendidos === 0 &&
      datos.suscriptores.cancelados === 0,
  });

  const columnas: Columna<RenglonPorPlan>[] = [
    { clave: 'plan', titulo: 'Plan', contenido: (fila) => <span className="font-medium">{fila.plan}</span> },
    {
      clave: 'frecuencia',
      titulo: 'Frecuencia',
      contenido: (fila) => <span className="text-tinta-600">{TEXTO_FRECUENCIA[fila.frecuencia]}</span>,
    },
    { clave: 'precio', titulo: 'Precio', derecha: true, contenido: (fila) => dinero(fila.precioCiclo) },
    { clave: 'activas', titulo: 'Activas', derecha: true, contenido: (fila) => fila.activas },
    { clave: 'pausadas', titulo: 'Pausadas', derecha: true, contenido: (fila) => fila.pausadas },
    {
      clave: 'suspendidas',
      titulo: 'Suspendidas',
      derecha: true,
      contenido: (fila) =>
        fila.suspendidas > 0 ? <Insignia tono="rojo">{fila.suspendidas}</Insignia> : fila.suspendidas,
    },
    { clave: 'canceladas', titulo: 'Canceladas', derecha: true, contenido: (fila) => fila.canceladas },
  ];

  return (
    <>
      <Encabezado
        titulo="Tablero"
        descripcion="Cómo va el negocio en el periodo que elijas: cuántos suscriptores hay, cuánto se cobró y qué entregas están detenidas."
        acciones={
          <Link to="/operacion">
            <Boton variante="secundario">Generar el ciclo</Boton>
          </Link>
        }
      />

      <Filtros>
        <Campo
          etiqueta="Desde"
          type="date"
          value={desde}
          onChange={(evento) => setDesde(evento.target.value)}
        />
        <Campo
          etiqueta="Hasta"
          type="date"
          value={hasta}
          onChange={(evento) => setHasta(evento.target.value)}
        />
        <Boton onClick={() => setPeriodo({ desde, hasta })}>Aplicar</Boton>
      </Filtros>

      {resumen.estado === 'cargando' ? <Cargando mensaje="Juntando los números…" /> : null}

      {resumen.estado === 'error' ? (
        <ErrorDePantalla error={resumen.error} reintentar={resumen.recargar} />
      ) : null}

      {resumen.estado === 'vacio' ? (
        <Vacio
          titulo="Todavía no hay suscriptores"
          motivo="Cuando alguien contrate un plan desde el portal, aquí vas a ver cómo va el negocio."
          accion={
            <Link to="/planes">
              <Boton>Revisar el catálogo</Boton>
            </Link>
          }
        />
      ) : null}

      {resumen.estado === 'listo' && resumen.datos ? (
        <div className="space-y-6">
          <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Numero
              titulo="Suscriptores activos"
              valor={String(resumen.datos.suscriptores.activos)}
              detalle={`${resumen.datos.suscriptores.pausados} en pausa`}
              tono="verde"
            />
            <Numero
              titulo="Suspendidos"
              valor={String(resumen.datos.suscriptores.suspendidos)}
              detalle="Por cobro fallido"
              tono={resumen.datos.suscriptores.suspendidos > 0 ? 'rojo' : 'neutro'}
            />
            <Numero
              titulo="Cobrado en el periodo"
              valor={dinero(resumen.datos.dinero.cobradoEnPeriodo)}
              detalle={`${fecha(resumen.datos.periodo.desde)} a ${fecha(resumen.datos.periodo.hasta)}`}
            />
            <Numero
              titulo="Ingreso recurrente al mes"
              valor={dinero(resumen.datos.dinero.ingresoRecurrenteMensual)}
              detalle="Si nadie se da de baja"
            />
          </section>

          <section className="grid gap-3 sm:grid-cols-3">
            <Numero
              titulo="Cajas por armar"
              valor={String(resumen.datos.entregas.pendientesDeArmar)}
              detalle="Entregas programadas"
              tono={resumen.datos.entregas.pendientesDeArmar > 0 ? 'ambar' : 'neutro'}
            />
            <Numero
              titulo="Armadas, sin enviar"
              valor={String(resumen.datos.entregas.armadas)}
              detalle="Esperando salida"
            />
            <Numero
              titulo="En camino"
              valor={String(resumen.datos.entregas.enviadas)}
              detalle="Enviadas sin confirmar"
            />
          </section>

          <section>
            <h2 className="mb-2 text-sm font-semibold text-tinta-800">Suscripciones por plan</h2>
            {resumen.datos.porPlan.length === 0 ? (
              <Vacio
                titulo="No hay planes publicados"
                motivo="Da de alta un plan para empezar a recibir suscripciones."
              />
            ) : (
              <Tabla
                etiqueta="Suscripciones por plan"
                columnas={columnas}
                filas={resumen.datos.porPlan}
                claveDe={(fila) => fila.planId}
                porPagina={10}
              />
            )}
          </section>

          {resumen.datos.suscriptores.canceladosEnPeriodo > 0 ? (
            <p className="text-sm text-tinta-600">
              En este periodo se dieron de baja{' '}
              <strong className="text-tinta-900">
                {resumen.datos.suscriptores.canceladosEnPeriodo}
              </strong>{' '}
              suscripciones.
            </p>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
