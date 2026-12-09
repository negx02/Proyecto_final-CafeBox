import { useState } from 'react';

import { api } from '../../api/cliente';
import { useConsulta, useOperacion } from '../../api/consulta';
import {
  AvisoDeError,
  AvisoDeExito,
  CargandoTabla,
  ErrorDePantalla,
  Vacio,
} from '../../componentes/Estados';
import { fecha, identificadorCorto, TEXTO_ESTADO_CAMBIO, TONO_CAMBIO } from '../../componentes/formato';
import { DialogoDeConfirmacion } from '../../componentes/formulario';
import { Tabla, type Columna } from '../../componentes/Tabla';
import { Boton, Campo, Encabezado, Filtros, Insignia, Lista } from '../../componentes/ui';
import type { CambioDePlan, EstadoCambioDePlan } from '../../api/tipos';

export function PantallaCambios() {
  const [estado, setEstado] = useState<EstadoCambioDePlan | ''>('SOLICITADO');
  const [decidiendo, setDecidiendo] = useState<{
    cambio: CambioDePlan;
    decision: 'CONFIRMADO' | 'RECHAZADO';
  } | null>(null);
  const [cicloAplica, setCicloAplica] = useState('');
  const [exito, setExito] = useState<string | null>(null);

  const cambios = useConsulta(() => api.cambiosDePlan(estado || undefined), [estado]);

  const resolver = useOperacion(
    async (cambio: CambioDePlan, decision: 'CONFIRMADO' | 'RECHAZADO', ciclo?: number) => {
      await api.resolverCambioDePlan(cambio.id, decision, ciclo);
      await cambios.refrescarEnSilencio();
      setDecidiendo(null);
      setExito(
        decision === 'CONFIRMADO'
          ? `El cambio a "${cambio.planNuevo}" queda aprobado y aplica desde el ciclo ${ciclo ?? cambio.cicloAplica}.`
          : `El cambio a "${cambio.planNuevo}" quedó rechazado. La suscripción sigue en "${cambio.planAnterior}".`,
      );
    },
  );

  const columnas: Columna<CambioDePlan>[] = [
    {
      clave: 'cliente',
      titulo: 'Cliente',
      contenido: (cambio) => (
        <div>
          <p className="font-medium text-tinta-900">{cambio.cliente?.nombre ?? 'Cliente no disponible'}</p>
          <p className="font-mono text-xs text-tinta-500">
            {identificadorCorto(cambio.suscripcionId)}
          </p>
        </div>
      ),
    },
    {
      clave: 'cambio',
      titulo: 'Cambio',
      contenido: (cambio) => (
        <div className="text-sm">
          <p className="text-tinta-500 line-through">{cambio.planAnterior ?? '—'}</p>
          <p className="font-medium text-tinta-900">{cambio.planNuevo ?? '—'}</p>
        </div>
      ),
    },
    {
      clave: 'ciclo',
      titulo: 'Aplica desde',
      derecha: true,
      contenido: (cambio) => (
        <div>
          <p>Ciclo {cambio.cicloAplica}</p>
          {cambio.cicloActual !== null ? (
            <p className="text-xs text-tinta-500">van {cambio.cicloActual}</p>
          ) : null}
        </div>
      ),
    },
    {
      clave: 'solicitado',
      titulo: 'Solicitado',
      contenido: (cambio) => fecha(cambio.solicitadoEn),
    },
    {
      clave: 'estado',
      titulo: 'Estado',
      contenido: (cambio) => (
        <Insignia tono={TONO_CAMBIO[cambio.estado]}>{TEXTO_ESTADO_CAMBIO[cambio.estado]}</Insignia>
      ),
    },
    {
      clave: 'acciones',
      titulo: 'Acciones',
      derecha: true,
      contenido: (cambio) =>
        cambio.estado === 'SOLICITADO' ? (
          <div className="flex justify-end gap-1.5">
            <Boton
              pequeno
              onClick={() => {
                setCicloAplica(String(cambio.cicloAplica));
                setDecidiendo({ cambio, decision: 'CONFIRMADO' });
              }}
            >
              Aprobar
            </Boton>
            <Boton
              variante="peligro"
              pequeno
              onClick={() => setDecidiendo({ cambio, decision: 'RECHAZADO' })}
            >
              Rechazar
            </Boton>
          </div>
        ) : (
          <span className="text-xs text-tinta-400">
            {cambio.resueltoEn ? fecha(cambio.resueltoEn) : 'Ya resuelto'}
          </span>
        ),
    },
  ];

  return (
    <>
      <Encabezado
        titulo="Cambios de plan"
        descripcion="Lo que los clientes pidieron cambiar. Un cambio aprobado aplica desde el ciclo que indica, nunca a media entrega ya generada."
      />

      {exito ? (
        <div className="mb-4">
          <AvisoDeExito>{exito}</AvisoDeExito>
        </div>
      ) : null}

      <Filtros>
        <Lista
          etiqueta="Estado"
          value={estado}
          onChange={(evento) => setEstado(evento.target.value as EstadoCambioDePlan | '')}
        >
          <option value="SOLICITADO">Pendientes de revisar</option>
          <option value="CONFIRMADO">Aprobados</option>
          <option value="RECHAZADO">Rechazados</option>
          <option value="">Todos</option>
        </Lista>
      </Filtros>

      {cambios.estado === 'cargando' ? <CargandoTabla columnas={6} filas={4} /> : null}

      {cambios.estado === 'error' ? (
        <ErrorDePantalla error={cambios.error} reintentar={cambios.recargar} />
      ) : null}

      {cambios.estado === 'vacio' ? (
        <Vacio
          titulo={
            estado === 'SOLICITADO'
              ? 'No hay cambios esperando revisión'
              : 'No hay cambios con este filtro'
          }
          motivo="Cuando un cliente pida cambiar de plan desde el portal, su solicitud aparece aquí para que alguien la revise."
          accion={
            estado !== '' ? (
              <Boton variante="secundario" onClick={() => setEstado('')}>
                Ver todos
              </Boton>
            ) : undefined
          }
        />
      ) : null}

      {cambios.estado === 'listo' && cambios.datos ? (
        <Tabla
          etiqueta="Cambios de plan solicitados"
          columnas={columnas}
          filas={cambios.datos}
          claveDe={(cambio) => cambio.id}
          resaltar={(cambio) => cambio.estado === 'SOLICITADO'}
        />
      ) : null}

      {decidiendo ? (
        <DialogoDeConfirmacion
          titulo={decidiendo.decision === 'CONFIRMADO' ? 'Aprobar el cambio' : 'Rechazar el cambio'}
          mensaje={
            decidiendo.decision === 'CONFIRMADO'
              ? `La suscripción de ${decidiendo.cambio.cliente?.nombre ?? 'este cliente'} pasa de "${decidiendo.cambio.planAnterior}" a "${decidiendo.cambio.planNuevo}" desde el ciclo ${cicloAplica || decidiendo.cambio.cicloAplica}. Las entregas ya generadas no cambian.`
              : `La suscripción se queda en "${decidiendo.cambio.planAnterior}". El cliente lo va a ver en su portal.`
          }
          textoConfirmar={decidiendo.decision === 'CONFIRMADO' ? 'Sí, aprobar' : 'Sí, rechazar'}
          enCurso={resolver.enCurso}
          alConfirmar={() =>
            void resolver.ejecutar(
              decidiendo.cambio,
              decidiendo.decision,
              decidiendo.decision === 'CONFIRMADO' ? Number(cicloAplica) : undefined,
            )
          }
          alCerrar={() => {
            resolver.limpiarError();
            setDecidiendo(null);
          }}
        >
          {decidiendo.decision === 'CONFIRMADO' ? (
            <Campo
              etiqueta="Aplica desde el ciclo"
              type="number"
              min={(decidiendo.cambio.cicloActual ?? 0) + 1}
              value={cicloAplica}
              ayuda="Puedes moverlo si el cliente pidió que empezara en otro ciclo. Nunca en uno ya generado."
              onChange={(evento) => setCicloAplica(evento.target.value)}
            />
          ) : null}
          <div className="mt-3">
            <AvisoDeError error={resolver.error} />
          </div>
        </DialogoDeConfirmacion>
      ) : null}
    </>
  );
}
