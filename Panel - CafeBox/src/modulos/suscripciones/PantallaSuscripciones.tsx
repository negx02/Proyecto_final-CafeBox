import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { api } from '../../api/cliente';
import { useConsulta } from '../../api/consulta';
import { CargandoTabla, ErrorDePantalla, Vacio } from '../../componentes/Estados';
import {
  dinero,
  fecha,
  TEXTO_ESTADO_SUSCRIPCION,
  TEXTO_FRECUENCIA,
} from '../../componentes/formato';
import { Tabla, type Columna } from '../../componentes/Tabla';
import { Boton, Campo, Encabezado, Filtros, Insignia, Lista } from '../../componentes/ui';
import type { EstadoSuscripcion, FiltroDeSuscripciones, Suscripcion } from '../../api/tipos';

const TONO_SUSCRIPCION: Record<EstadoSuscripcion, 'neutro' | 'verde' | 'ambar' | 'rojo'> = {
  ACTIVA: 'verde',
  PAUSADA: 'ambar',
  SUSPENDIDA: 'rojo',
  CANCELADA: 'neutro',
};

export function PantallaSuscripciones() {
  const [borrador, setBorrador] = useState<FiltroDeSuscripciones>({});
  const [filtro, setFiltro] = useState<FiltroDeSuscripciones>({});
  const [busqueda, setBusqueda] = useState('');

  const suscripciones = useConsulta(() => api.suscripciones(filtro), [JSON.stringify(filtro)]);
  const planes = useConsulta(() => api.planes(), []);
  const todas = useConsulta(() => api.suscripciones(), []);

  const clientes = useMemo(() => {
    const porId = new Map<string, string>();
    for (const suscripcion of todas.datos ?? []) {
      if (suscripcion.cliente) porId.set(suscripcion.cliente.id, suscripcion.cliente.nombre);
    }
    return [...porId.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [todas.datos]);

  const visibles = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    if (!texto) return suscripciones.datos ?? [];
    return (suscripciones.datos ?? []).filter(
      (suscripcion) =>
        (suscripcion.cliente?.nombre ?? '').toLowerCase().includes(texto) ||
        suscripcion.direccionEntrega.toLowerCase().includes(texto) ||
        suscripcion.ciudad.toLowerCase().includes(texto),
    );
  }, [suscripciones.datos, busqueda]);

  const columnas: Columna<Suscripcion>[] = [
    {
      clave: 'cliente',
      titulo: 'Cliente',
      contenido: (suscripcion) => (
        <div>
          <p className="font-medium text-tinta-900">
            {suscripcion.cliente?.nombre ?? 'Cliente no disponible'}
          </p>
          <p className="max-w-[16rem] truncate text-xs text-tinta-500">
            {suscripcion.direccionEntrega}, {suscripcion.ciudad}
          </p>
        </div>
      ),
    },
    {
      clave: 'plan',
      titulo: 'Plan',
      contenido: (suscripcion) => (
        <div>
          <p>{suscripcion.plan?.nombre ?? '—'}</p>
          <p className="text-xs text-tinta-500">
            {suscripcion.plan ? TEXTO_FRECUENCIA[suscripcion.plan.frecuencia] : ''}
          </p>
        </div>
      ),
    },
    {
      clave: 'precio',
      titulo: 'Por entrega',
      derecha: true,
      contenido: (suscripcion) => (suscripcion.plan ? dinero(suscripcion.plan.precioCiclo) : '—'),
    },
    {
      clave: 'ciclos',
      titulo: 'Ciclos',
      derecha: true,
      contenido: (suscripcion) => suscripcion.ciclosGenerados,
    },
    {
      clave: 'proxima',
      titulo: 'Próxima entrega',
      contenido: (suscripcion) =>
        suscripcion.proximaEntrega ? (
          fecha(suscripcion.proximaEntrega.fechaProgramada)
        ) : (
          <span className="text-tinta-400">Ninguna</span>
        ),
    },
    {
      clave: 'estado',
      titulo: 'Estado',
      contenido: (suscripcion) => (
        <Insignia tono={TONO_SUSCRIPCION[suscripcion.estado]}>
          {TEXTO_ESTADO_SUSCRIPCION[suscripcion.estado]}
        </Insignia>
      ),
    },
    {
      clave: 'acciones',
      titulo: 'Acciones',
      derecha: true,
      contenido: (suscripcion) => (
        <Link to={`/suscripciones/${suscripcion.id}`}>
          <Boton variante="secundario" pequeno>
            Ver
          </Boton>
        </Link>
      ),
    },
  ];

  const limpiar = () => {
    setBorrador({});
    setFiltro({});
    setBusqueda('');
  };

  return (
    <>
      <Encabezado
        titulo="Suscripciones"
        descripcion="Todas las suscripciones del negocio. De aquí sale la respuesta a casi cualquier pregunta de un cliente: en qué plan está, cuántos ciclos lleva y cuándo le toca su siguiente caja."
      />

      <Filtros>
        <Campo
          etiqueta="Buscar"
          placeholder="Cliente, dirección o ciudad"
          value={busqueda}
          className="min-w-[14rem] flex-1"
          onChange={(evento) => setBusqueda(evento.target.value)}
        />
        <Lista
          etiqueta="Plan"
          value={borrador.planId ?? ''}
          onChange={(evento) =>
            setBorrador({ ...borrador, planId: evento.target.value || undefined })
          }
        >
          <option value="">Todos</option>
          {(planes.datos ?? []).map((plan) => (
            <option key={plan.id} value={plan.id}>
              {plan.nombre}
            </option>
          ))}
        </Lista>
        <Lista
          etiqueta="Estado"
          value={borrador.estado ?? ''}
          onChange={(evento) =>
            setBorrador({
              ...borrador,
              estado: (evento.target.value || undefined) as EstadoSuscripcion,
            })
          }
        >
          <option value="">Todos</option>
          <option value="ACTIVA">Activas</option>
          <option value="PAUSADA">Pausadas</option>
          <option value="SUSPENDIDA">Suspendidas</option>
          <option value="CANCELADA">Canceladas</option>
        </Lista>
        <Lista
          etiqueta="Cliente"
          value={borrador.clienteId ?? ''}
          onChange={(evento) =>
            setBorrador({ ...borrador, clienteId: evento.target.value || undefined })
          }
        >
          <option value="">Todos</option>
          {clientes.map(([id, nombre]) => (
            <option key={id} value={id}>
              {nombre}
            </option>
          ))}
        </Lista>
        <Boton onClick={() => setFiltro(borrador)}>Filtrar</Boton>
        <Boton variante="discreto" onClick={limpiar}>
          Limpiar
        </Boton>
      </Filtros>

      {suscripciones.estado === 'cargando' ? <CargandoTabla columnas={7} /> : null}

      {suscripciones.estado === 'error' ? (
        <ErrorDePantalla error={suscripciones.error} reintentar={suscripciones.recargar} />
      ) : null}

      {suscripciones.estado === 'vacio' ? (
        <Vacio
          titulo="No hay suscripciones con estos filtros"
          motivo="Cuando alguien contrate un plan desde el portal, su suscripción aparece aquí."
          accion={
            <Boton variante="secundario" onClick={limpiar}>
              Ver todas
            </Boton>
          }
        />
      ) : null}

      {suscripciones.estado === 'listo' ? (
        visibles.length === 0 ? (
          <Vacio
            titulo="Ninguna coincide con la búsqueda"
            motivo="Prueba con otro nombre, o quita los filtros para ver todas."
            accion={
              <Boton variante="secundario" onClick={limpiar}>
                Quitar los filtros
              </Boton>
            }
          />
        ) : (
          <Tabla
            etiqueta="Suscripciones del negocio"
            columnas={columnas}
            filas={visibles}
            claveDe={(suscripcion) => suscripcion.id}
            resaltar={(suscripcion) => suscripcion.estado === 'SUSPENDIDA'}
            porPagina={20}
          />
        )
      ) : null}
    </>
  );
}
