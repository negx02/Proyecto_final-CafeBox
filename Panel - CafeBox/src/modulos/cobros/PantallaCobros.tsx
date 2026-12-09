import { useState } from 'react';

import { api } from '../../api/cliente';
import { useConsulta, useOperacion } from '../../api/consulta';
import { erroresPorCampo } from '../../api/errores';
import {
  AvisoDeError,
  AvisoDeExito,
  CargandoTabla,
  ErrorDePantalla,
  Vacio,
} from '../../componentes/Estados';
import {
  dinero,
  fecha,
  identificadorCorto,
  TEXTO_ESTADO_COBRO,
  TONO_COBRO,
} from '../../componentes/formato';
import { DialogoDeConfirmacion, DialogoDeFormulario, useFormulario } from '../../componentes/formulario';
import { Tabla, type Columna } from '../../componentes/Tabla';
import { Boton, Campo, Encabezado, Filtros, Insignia, Lista } from '../../componentes/ui';
import type { Cobro, EstadoCobro, FiltroDeCobros } from '../../api/tipos';

export function PantallaCobros() {
  const [borrador, setBorrador] = useState<FiltroDeCobros>({ estado: 'PENDIENTE' });
  const [filtro, setFiltro] = useState<FiltroDeCobros>({ estado: 'PENDIENTE' });
  const [cobrando, setCobrando] = useState<Cobro | null>(null);
  const [fallando, setFallando] = useState<Cobro | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  const cobros = useConsulta(() => api.cobros(filtro), [JSON.stringify(filtro)]);

  const registrarCobrado = useOperacion(async (cobro: Cobro) => {
    await api.registrarCobro(cobro.id, 'COBRADO');
    await cobros.refrescarEnSilencio();
    setCobrando(null);
    setExito(
      `Quedó cobrado el ciclo ${cobro.ciclo} por ${dinero(cobro.monto)}. Ya se puede enviar su entrega.`,
    );
  });

  const columnas: Columna<Cobro>[] = [
    {
      clave: 'fecha',
      titulo: 'Fecha',
      contenido: (cobro) => (
        <div>
          <p className="font-medium text-tinta-900">{fecha(cobro.fecha)}</p>
          <p className="text-xs text-tinta-500">Ciclo {cobro.ciclo}</p>
        </div>
      ),
    },
    {
      clave: 'plan',
      titulo: 'Plan',
      contenido: (cobro) => cobro.plan?.nombre ?? '—',
    },
    {
      clave: 'suscripcion',
      titulo: 'Suscripción',
      contenido: (cobro) => (
        <span className="font-mono text-xs text-tinta-500">
          {identificadorCorto(cobro.suscripcionId)}
        </span>
      ),
    },
    { clave: 'monto', titulo: 'Monto', derecha: true, contenido: (cobro) => dinero(cobro.monto) },
    {
      clave: 'estado',
      titulo: 'Estado',
      contenido: (cobro) => (
        <div>
          <Insignia tono={TONO_COBRO[cobro.estado]}>{TEXTO_ESTADO_COBRO[cobro.estado]}</Insignia>
          {cobro.motivoFallo ? (
            <p className="mt-1 max-w-[14rem] truncate text-xs text-rojo-800" title={cobro.motivoFallo}>
              {cobro.motivoFallo}
            </p>
          ) : null}
        </div>
      ),
    },
    {
      clave: 'acciones',
      titulo: 'Acciones',
      derecha: true,
      contenido: (cobro) =>
        cobro.estado === 'PENDIENTE' ? (
          <div className="flex justify-end gap-1.5">
            <Boton pequeno onClick={() => setCobrando(cobro)}>
              Cobrado
            </Boton>
            <Boton variante="peligro" pequeno onClick={() => setFallando(cobro)}>
              Falló
            </Boton>
          </div>
        ) : (
          <span className="text-xs text-tinta-400">Ya resuelto</span>
        ),
    },
  ];

  return (
    <>
      <Encabezado
        titulo="Cobros"
        descripcion="Un cobro por ciclo. Dos cobros fallidos seguidos suspenden la suscripción, y el cliente ve el motivo en su portal."
      />

      {exito ? (
        <div className="mb-4">
          <AvisoDeExito>{exito}</AvisoDeExito>
        </div>
      ) : null}

      <Filtros>
        <Lista
          etiqueta="Estado"
          value={borrador.estado ?? ''}
          onChange={(evento) =>
            setBorrador({ ...borrador, estado: (evento.target.value || undefined) as EstadoCobro })
          }
        >
          <option value="">Todos</option>
          <option value="PENDIENTE">Pendientes</option>
          <option value="COBRADO">Cobrados</option>
          <option value="FALLIDO">Fallidos</option>
          <option value="CANCELADO">Cancelados</option>
        </Lista>
        <Campo
          etiqueta="Desde"
          type="date"
          value={borrador.desde ?? ''}
          onChange={(evento) => setBorrador({ ...borrador, desde: evento.target.value || undefined })}
        />
        <Campo
          etiqueta="Hasta"
          type="date"
          value={borrador.hasta ?? ''}
          onChange={(evento) => setBorrador({ ...borrador, hasta: evento.target.value || undefined })}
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

      {cobros.estado === 'cargando' ? <CargandoTabla columnas={6} /> : null}

      {cobros.estado === 'error' ? (
        <ErrorDePantalla error={cobros.error} reintentar={cobros.recargar} />
      ) : null}

      {cobros.estado === 'vacio' ? (
        <Vacio
          titulo="No hay cobros con estos filtros"
          motivo={
            filtro.estado === 'PENDIENTE'
              ? 'Ningún cobro está esperando resultado. Si acabas de generar el ciclo, revisa la fecha.'
              : 'Prueba con otro estado o amplía el periodo.'
          }
          accion={
            <Boton
              variante="secundario"
              onClick={() => {
                setBorrador({});
                setFiltro({});
              }}
            >
              Ver todos
            </Boton>
          }
        />
      ) : null}

      {cobros.estado === 'listo' && cobros.datos ? (
        <Tabla
          etiqueta="Cobros del negocio"
          columnas={columnas}
          filas={cobros.datos}
          claveDe={(cobro) => cobro.id}
          resaltar={(cobro) => cobro.estado === 'FALLIDO'}
          porPagina={20}
        />
      ) : null}

      {cobrando ? (
        <DialogoDeConfirmacion
          titulo="Registrar el cobro como cobrado"
          mensaje={`Vas a registrar ${dinero(cobrando.monto)} del ciclo ${cobrando.ciclo} como cobrados. Con esto su entrega ya se puede enviar.`}
          textoConfirmar="Sí, quedó cobrado"
          enCurso={registrarCobrado.enCurso}
          alConfirmar={() => void registrarCobrado.ejecutar(cobrando)}
          alCerrar={() => {
            registrarCobrado.limpiarError();
            setCobrando(null);
          }}
        >
          <AvisoDeError error={registrarCobrado.error} />
        </DialogoDeConfirmacion>
      ) : null}

      {fallando ? (
        <FormularioDeFallo
          cobro={fallando}
          alCerrar={() => setFallando(null)}
          alGuardar={async (motivo) => {
            await api.registrarCobro(fallando.id, 'FALLIDO', motivo);
            await cobros.refrescarEnSilencio();
            setFallando(null);
            setExito(
              `Se registró el fallo del ciclo ${fallando.ciclo}. Si es el segundo seguido, la suscripción queda suspendida.`,
            );
          }}
        />
      ) : null}
    </>
  );
}

function FormularioDeFallo({
  cobro,
  alGuardar,
  alCerrar,
}: {
  cobro: Cobro;
  alGuardar: (motivo: string) => Promise<void>;
  alCerrar: () => void;
}) {
  const { valores, cambiar, sucio } = useFormulario({ motivo: '' });
  const guardar = useOperacion(alGuardar);
  const campos = erroresPorCampo(guardar.error);

  return (
    <DialogoDeFormulario
      titulo="Registrar un cobro fallido"
      sucio={sucio}
      enCurso={guardar.enCurso}
      textoGuardar="Registrar el fallo"
      alCerrar={alCerrar}
      alGuardar={() => void guardar.ejecutar(valores.motivo.trim())}
    >
      <p className="rounded-lg border border-ambar-200 bg-ambar-50 px-4 py-3 text-sm leading-relaxed text-ambar-900">
        Ciclo {cobro.ciclo} por {dinero(cobro.monto)}. Si este es el segundo fallo seguido de la
        misma suscripción, queda suspendida y el cliente lo ve en su portal.
      </p>
      <Campo
        etiqueta="Motivo"
        required
        autoFocus
        placeholder="Tarjeta rechazada por fondos insuficientes"
        ayuda="Lo lee quien atienda al cliente, así que escríbelo claro."
        value={valores.motivo}
        error={campos.motivoFallo}
        onChange={(evento) => cambiar('motivo', evento.target.value)}
      />

      {guardar.error && Object.keys(campos).length === 0 ? (
        <AvisoDeError error={guardar.error} />
      ) : null}
    </DialogoDeFormulario>
  );
}
