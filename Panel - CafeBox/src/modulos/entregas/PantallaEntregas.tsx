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
import {
  fecha,
  hoyEnTexto,
  identificadorCorto,
  TEXTO_ESTADO_ENTREGA,
  TONO_ENTREGA,
} from '../../componentes/formato';
import { DialogoDeConfirmacion } from '../../componentes/formulario';
import { Tabla, type Columna } from '../../componentes/Tabla';
import { Boton, Campo, Encabezado, Filtros, Insignia, Lista } from '../../componentes/ui';
import type { Entrega, EstadoEntrega, FiltroDeEntregas } from '../../api/tipos';

const SIGUIENTE: Partial<Record<EstadoEntrega, { estado: EstadoEntrega; texto: string }>> = {
  PROGRAMADA: { estado: 'ARMADA', texto: 'Armar' },
  ARMADA: { estado: 'ENVIADA', texto: 'Enviar' },
  ENVIADA: { estado: 'ENTREGADA', texto: 'Marcar entregada' },
};

export function PantallaEntregas() {
  const [borrador, setBorrador] = useState<FiltroDeEntregas>({});
  const [filtro, setFiltro] = useState<FiltroDeEntregas>({});
  const [porFecha, setPorFecha] = useState<{ fecha: string; accion: 'armar' | 'enviar' } | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  const entregas = useConsulta(() => api.entregas(filtro), [JSON.stringify(filtro)]);
  const planes = useConsulta(() => api.planes(), []);

  const avanzar = useOperacion(async (entrega: Entrega, siguiente: EstadoEntrega) => {
    if (siguiente === 'ARMADA') await api.armarEntrega(entrega.id);
    if (siguiente === 'ENVIADA') await api.enviarEntrega(entrega.id);
    if (siguiente === 'ENTREGADA') await api.recibirEntrega(entrega.id);
    await entregas.refrescarEnSilencio();
    setExito(`La entrega ${identificadorCorto(entrega.id)} quedó como ${TEXTO_ESTADO_ENTREGA[siguiente].toLowerCase()}.`);
  });

  const avanzarPorFecha = useOperacion(async (dia: string, accion: 'armar' | 'enviar') => {
    const salida = accion === 'armar' ? await api.armarPorFecha(dia) : await api.enviarPorFecha(dia);
    await entregas.refrescarEnSilencio();
    setPorFecha(null);
    setExito(
      `Se ${accion === 'armar' ? 'armaron' : 'enviaron'} ${salida.avanzadas} entregas del ${fecha(dia)}` +
        (salida.rechazadas.length > 0
          ? `. ${salida.rechazadas.length} no se pudieron: el servicio explica cada una.`
          : '.'),
    );
    return salida;
  });

  const columnas: Columna<Entrega>[] = [
    {
      clave: 'fecha',
      titulo: 'Entrega',
      contenido: (entrega) => (
        <div>
          <p className="font-medium text-tinta-900">{fecha(entrega.fechaProgramada)}</p>
          <p className="text-xs text-tinta-500">Ciclo {entrega.ciclo}</p>
        </div>
      ),
    },
    {
      clave: 'plan',
      titulo: 'Plan',
      contenido: (entrega) => (
        <div>
          <p>{entrega.plan?.nombre ?? '—'}</p>
          <p className="text-xs text-tinta-500">
            {entrega.bolsas} {entrega.bolsas === 1 ? 'bolsa' : 'bolsas'}
          </p>
        </div>
      ),
    },
    {
      clave: 'destino',
      titulo: 'Destino',
      contenido: (entrega) => (
        <div>
          <p>{entrega.ciudad ?? '—'}</p>
          <p className="max-w-[14rem] truncate text-xs text-tinta-500" title={entrega.direccionEntrega ?? ''}>
            {entrega.direccionEntrega ?? ''}
          </p>
        </div>
      ),
    },
    {
      clave: 'estado',
      titulo: 'Estado',
      contenido: (entrega) => (
        <Insignia tono={TONO_ENTREGA[entrega.estado]}>
          {TEXTO_ESTADO_ENTREGA[entrega.estado]}
        </Insignia>
      ),
    },
    {
      clave: 'cobro',
      titulo: 'Cobro',
      contenido: (entrega) =>
        entrega.cobro ? (
          <Insignia tono={entrega.cobro.estado === 'COBRADO' ? 'verde' : 'ambar'}>
            {entrega.cobro.estado === 'COBRADO' ? 'Cobrado' : 'Sin cobrar'}
          </Insignia>
        ) : (
          <span className="text-tinta-400">—</span>
        ),
    },
    {
      clave: 'acciones',
      titulo: 'Acciones',
      derecha: true,
      contenido: (entrega) => {
        const siguiente = SIGUIENTE[entrega.estado];
        return (
          <div className="flex justify-end gap-1.5">
            <Link to={`/entregas/${entrega.id}`}>
              <Boton variante="secundario" pequeno>
                Ver
              </Boton>
            </Link>
            {siguiente ? (
              <Boton
                pequeno
                disabled={avanzar.enCurso}
                onClick={() => void avanzar.ejecutar(entrega, siguiente.estado)}
              >
                {siguiente.texto}
              </Boton>
            ) : null}
          </div>
        );
      },
    },
  ];

  return (
    <>
      <Encabezado
        titulo="Entregas"
        descripcion="El recorrido de cada caja: programada, armada, enviada y entregada. Una entrega no se envía si su cobro no está cobrado."
        acciones={
          <>
            <Boton
              variante="secundario"
              onClick={() => setPorFecha({ fecha: borrador.fecha ?? hoyEnTexto(), accion: 'armar' })}
            >
              Armar todo un día
            </Boton>
            <Boton
              variante="secundario"
              onClick={() => setPorFecha({ fecha: borrador.fecha ?? hoyEnTexto(), accion: 'enviar' })}
            >
              Enviar todo un día
            </Boton>
          </>
        }
      />

      {exito ? (
        <div className="mb-4">
          <AvisoDeExito>{exito}</AvisoDeExito>
        </div>
      ) : null}

      {avanzar.error ? (
        <div className="mb-4">
          <AvisoDeError error={avanzar.error} />
        </div>
      ) : null}

      <Filtros>
        <Campo
          etiqueta="De este día"
          type="date"
          value={borrador.fecha ?? ''}
          onChange={(evento) => setBorrador({ ...borrador, fecha: evento.target.value })}
        />
        <Lista
          etiqueta="Estado"
          value={borrador.estado ?? ''}
          onChange={(evento) =>
            setBorrador({ ...borrador, estado: (evento.target.value || undefined) as EstadoEntrega })
          }
        >
          <option value="">Todos</option>
          <option value="PROGRAMADA">Programadas</option>
          <option value="ARMADA">Armadas</option>
          <option value="ENVIADA">Enviadas</option>
          <option value="ENTREGADA">Entregadas</option>
          <option value="SALTADA">Saltadas</option>
        </Lista>
        <Lista
          etiqueta="Plan"
          value={borrador.planId ?? ''}
          onChange={(evento) => setBorrador({ ...borrador, planId: evento.target.value || undefined })}
        >
          <option value="">Todos</option>
          {(planes.datos ?? []).map((plan) => (
            <option key={plan.id} value={plan.id}>
              {plan.nombre}
            </option>
          ))}
        </Lista>
        <Campo
          etiqueta="Ciudad"
          placeholder="Guaymas"
          value={borrador.ciudad ?? ''}
          onChange={(evento) => setBorrador({ ...borrador, ciudad: evento.target.value || undefined })}
        />
        <Boton onClick={() => setFiltro(borrador)}>Filtrar</Boton>
        <Boton
          variante="discreto"
          onClick={() => {
            setBorrador({});
            setFiltro({});
          }}
        >
          Limpiar
        </Boton>
      </Filtros>

      {entregas.estado === 'cargando' ? <CargandoTabla columnas={6} /> : null}

      {entregas.estado === 'error' ? (
        <ErrorDePantalla error={entregas.error} reintentar={entregas.recargar} />
      ) : null}

      {entregas.estado === 'vacio' ? (
        <Vacio
          titulo="No hay entregas con estos filtros"
          motivo="Puede que no se haya generado el ciclo todavía, o que los filtros sean muy estrechos."
          accion={
            <Link to="/operacion">
              <Boton>Generar el siguiente ciclo</Boton>
            </Link>
          }
        />
      ) : null}

      {entregas.estado === 'listo' && entregas.datos ? (
        <Tabla
          etiqueta="Entregas del negocio"
          columnas={columnas}
          filas={entregas.datos}
          claveDe={(entrega) => entrega.id}
          resaltar={(entrega) => entrega.estado === 'PROGRAMADA'}
          porPagina={20}
        />
      ) : null}

      {porFecha ? (
        <DialogoDeConfirmacion
          titulo={porFecha.accion === 'armar' ? 'Armar todas las de un día' : 'Enviar todas las de un día'}
          mensaje={
            porFecha.accion === 'armar'
              ? `Todas las entregas programadas del ${fecha(porFecha.fecha)} van a quedar armadas.`
              : `Todas las entregas armadas del ${fecha(porFecha.fecha)} van a quedar enviadas. Las que no tengan su cobro cobrado se rechazan y se te informan.`
          }
          textoConfirmar={porFecha.accion === 'armar' ? 'Sí, armarlas' : 'Sí, enviarlas'}
          enCurso={avanzarPorFecha.enCurso}
          alConfirmar={() => void avanzarPorFecha.ejecutar(porFecha.fecha, porFecha.accion)}
          alCerrar={() => {
            avanzarPorFecha.limpiarError();
            setPorFecha(null);
          }}
        >
          <Campo
            etiqueta="Día"
            type="date"
            value={porFecha.fecha}
            onChange={(evento) => setPorFecha({ ...porFecha, fecha: evento.target.value })}
          />
          <div className="mt-3">
            <AvisoDeError error={avanzarPorFecha.error} />
          </div>
        </DialogoDeConfirmacion>
      ) : null}
    </>
  );
}
