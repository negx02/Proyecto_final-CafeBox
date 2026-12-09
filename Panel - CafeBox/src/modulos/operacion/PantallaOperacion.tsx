import { useState } from 'react';
import { Link } from 'react-router-dom';

import { api } from '../../api/cliente';
import { useConsulta, useOperacion } from '../../api/consulta';
import {
  AvisoDeError,
  AvisoDeExito,
  CargandoTabla,
  ErrorDePantalla,
  Vacio,
} from '../../componentes/Estados';
import { fecha, hoyEnTexto } from '../../componentes/formato';
import { DialogoDeConfirmacion } from '../../componentes/formulario';
import { Tabla, type Columna } from '../../componentes/Tabla';
import { Boton, Campo, Encabezado, Filtros, Insignia, Tarjeta } from '../../componentes/ui';
import type { RenglonDeCajas, ResultadoDeCiclo } from '../../api/tipos';

export function PantallaOperacion() {
  const [dia, setDia] = useState(hoyEnTexto());
  const [fechaDelReporte, setFechaDelReporte] = useState(hoyEnTexto());
  const [confirmando, setConfirmando] = useState(false);
  const [resultado, setResultado] = useState<ResultadoDeCiclo | null>(null);

  const reporte = useConsulta(() => api.cajasPorArmar(fechaDelReporte), [fechaDelReporte], {
    estaVacio: (datos) => datos.renglones.length === 0,
  });

  const generar = useOperacion(async () => {
    const salida = await api.generarCiclo();
    setResultado(salida);
    setConfirmando(false);
    await reporte.refrescarEnSilencio();
    return salida;
  });

  const columnas: Columna<RenglonDeCajas>[] = [
    {
      clave: 'plan',
      titulo: 'Plan',
      contenido: (renglon) => <span className="font-medium text-tinta-900">{renglon.plan}</span>,
    },
    { clave: 'producto', titulo: 'Café', contenido: (renglon) => renglon.producto ?? '—' },
    { clave: 'cajas', titulo: 'Cajas', derecha: true, contenido: (renglon) => renglon.cajas },
    { clave: 'bolsas', titulo: 'Bolsas', derecha: true, contenido: (renglon) => renglon.bolsas },
    {
      clave: 'stock',
      titulo: 'Stock',
      derecha: true,
      contenido: (renglon) =>
        renglon.stockDisponible === null ? (
          '—'
        ) : renglon.stockDisponible < renglon.bolsas ? (
          <Insignia tono="rojo">{renglon.stockDisponible} y faltan</Insignia>
        ) : (
          renglon.stockDisponible
        ),
    },
  ];

  return (
    <>
      <Encabezado
        titulo="Generar el ciclo"
        descripcion="Genera las entregas y los cobros del siguiente ciclo de cada suscripción activa, y muestra cuántas cajas hay que armar para una fecha."
      />

      <Tarjeta className="mb-6 p-5">
        <h2 className="text-sm font-semibold text-tinta-800">Siguiente ciclo</h2>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-tinta-600">
          Cada suscripción activa recibe su siguiente entrega con su cobro pendiente. Las pausadas y
          las que pidieron saltarse el ciclo se reportan sin generar nada. Repetir la operación no
          duplica entregas: las que ya existían se informan como tales.
        </p>
        <div className="mt-4">
          <Boton onClick={() => setConfirmando(true)}>Generar el siguiente ciclo</Boton>
        </div>

        {resultado ? (
          <div className="mt-4 space-y-3">
            <AvisoDeExito>
              Se generaron <strong>{resultado.generadas}</strong>{' '}
              {resultado.generadas === 1 ? 'entrega' : 'entregas'}
              {resultado.cicloGenerado ? ` del ciclo ${resultado.cicloGenerado}` : ''}.{' '}
              <Link to="/entregas" className="underline">
                Ver las entregas
              </Link>
            </AvisoDeExito>

            <dl className="grid gap-3 text-sm sm:grid-cols-4">
              <div className="rounded-lg border border-tinta-200 p-3">
                <dt className="text-xs text-tinta-500">Ya existían</dt>
                <dd className="mt-0.5 text-lg font-semibold tabular">{resultado.yaExistian}</dd>
              </div>
              <div className="rounded-lg border border-tinta-200 p-3">
                <dt className="text-xs text-tinta-500">Saltadas por pausa</dt>
                <dd className="mt-0.5 text-lg font-semibold tabular">{resultado.saltadasPorPausa}</dd>
              </div>
              <div className="rounded-lg border border-tinta-200 p-3">
                <dt className="text-xs text-tinta-500">Saltadas a petición</dt>
                <dd className="mt-0.5 text-lg font-semibold tabular">
                  {resultado.saltadasPorPeticion}
                </dd>
              </div>
              <div
                className={`rounded-lg border p-3 ${
                  resultado.sinStock.length > 0 ? 'border-rojo-200 bg-rojo-50' : 'border-tinta-200'
                }`}
              >
                <dt className="text-xs text-tinta-500">Sin inventario</dt>
                <dd className="mt-0.5 text-lg font-semibold tabular">{resultado.sinStock.length}</dd>
              </div>
            </dl>

            {resultado.omitidas.length > 0 ? (
              <p className="text-sm text-tinta-600">
                {resultado.omitidas.length}{' '}
                {resultado.omitidas.length === 1 ? 'suscripción quedó' : 'suscripciones quedaron'}{' '}
                fuera: suspendidas, canceladas o fuera del periodo. Ninguna se pierde, todas se
                reportan.
              </p>
            ) : null}
          </div>
        ) : null}

        {generar.error ? (
          <div className="mt-4">
            <AvisoDeError error={generar.error} />
          </div>
        ) : null}
      </Tarjeta>

      <h2 className="mb-2 text-sm font-semibold text-tinta-800">Cajas por armar</h2>

      <Filtros>
        <Campo
          etiqueta="Fecha de entrega"
          type="date"
          value={dia}
          onChange={(evento) => setDia(evento.target.value)}
        />
        <Boton onClick={() => setFechaDelReporte(dia)}>Ver el reporte</Boton>
      </Filtros>

      {reporte.estado === 'cargando' ? <CargandoTabla columnas={5} filas={4} /> : null}

      {reporte.estado === 'error' ? (
        <ErrorDePantalla error={reporte.error} reintentar={reporte.recargar} />
      ) : null}

      {reporte.estado === 'vacio' ? (
        <Vacio
          titulo={`No hay cajas por armar el ${fecha(fechaDelReporte)}`}
          motivo="Ese día no hay entregas programadas. Prueba con otra fecha, o genera el siguiente ciclo."
        />
      ) : null}

      {reporte.estado === 'listo' && reporte.datos ? (
        <>
          <Tabla
            etiqueta={`Cajas por armar del ${fechaDelReporte}`}
            columnas={columnas}
            filas={reporte.datos.renglones}
            claveDe={(renglon) => renglon.planId}
            resaltar={(renglon) =>
              renglon.stockDisponible !== null && renglon.stockDisponible < renglon.bolsas
            }
          />
          <p className="mt-3 text-sm text-tinta-700">
            Para el {fecha(reporte.datos.fecha)} hay que armar{' '}
            <strong className="tabular">{reporte.datos.totalCajas}</strong> cajas con{' '}
            <strong className="tabular">{reporte.datos.totalBolsas}</strong> bolsas en total.
          </p>
        </>
      ) : null}

      {confirmando ? (
        <DialogoDeConfirmacion
          titulo="Generar el siguiente ciclo"
          mensaje="Se van a crear las entregas y los cobros del siguiente ciclo de cada suscripción activa. La operación no se deshace desde el panel, pero repetirla no duplica nada."
          textoConfirmar="Sí, generar"
          enCurso={generar.enCurso}
          alConfirmar={() => void generar.ejecutar()}
          alCerrar={() => {
            generar.limpiarError();
            setConfirmando(false);
          }}
        >
          <AvisoDeError error={generar.error} />
        </DialogoDeConfirmacion>
      ) : null}
    </>
  );
}
