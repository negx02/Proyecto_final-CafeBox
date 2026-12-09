import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { api } from '../../api/cliente';
import { useConsulta, useOperacion } from '../../api/consulta';
import { esRecursoInexistente } from '../../api/errores';
import { AvisoDeError, Cargando, ErrorDePantalla } from '../../componentes/Estados';
import { dinero, fecha, identificadorCorto, TEXTO_FRECUENCIA } from '../../componentes/formato';
import { DialogoDeConfirmacion } from '../../componentes/formulario';
import { Boton, Encabezado, Insignia, Tarjeta } from '../../componentes/ui';
import { NoEncontrado } from '../../PantallaNoEncontrada';
import { FormularioDePlan } from './PantallaPlanes';

export function PantallaPlan() {
  const { id = '' } = useParams();
  const plan = useConsulta(() => api.plan(id), [id]);
  const productos = useConsulta(() => api.productos(), []);

  const [editando, setEditando] = useState(false);
  const [retirando, setRetirando] = useState(false);

  const cambiarActivo = useOperacion(async (activo: boolean) => {
    await api.actualizarPlan(id, { activo });
    await plan.refrescarEnSilencio();
    setRetirando(false);
  });

  if (plan.estado === 'cargando') return <Cargando mensaje="Buscando el plan…" />;

  if (plan.estado === 'error') {
    const error = plan.error;
    if (esRecursoInexistente(error)) {
      return (
        <NoEncontrado
          titulo="Este plan no existe"
          motivo={`No hay ningún plan con el identificador ${identificadorCorto(id)}. Puede que se haya escrito mal, o que nunca haya existido.`}
          enlace={{ a: '/planes', texto: 'Ver todos los planes' }}
        />
      );
    }
    return <ErrorDePantalla error={error} reintentar={plan.recargar} />;
  }

  const datos = plan.datos;
  if (!datos) return null;

  const sinStock = datos.producto.stockDisponible < datos.bolsasPorEntrega;

  return (
    <>
      <Encabezado
        titulo={datos.nombre}
        descripcion={datos.descripcion}
        acciones={
          <>
            <Link to="/planes">
              <Boton variante="secundario">Volver al listado</Boton>
            </Link>
            <Boton variante="secundario" onClick={() => setEditando(true)}>
              Editar
            </Boton>
            <Boton
              variante={datos.activo ? 'peligro' : 'secundario'}
              onClick={() => setRetirando(true)}
            >
              {datos.activo ? 'Retirar del catálogo' : 'Devolver al catálogo'}
            </Boton>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Tarjeta className="p-5 lg:col-span-2">
          <h2 className="text-sm font-semibold text-tinta-800">Lo que recibe el cliente</h2>
          <dl className="mt-3 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-tinta-500">Café</dt>
              <dd className="text-tinta-900">{datos.producto.nombre}</dd>
            </div>
            <div>
              <dt className="text-xs text-tinta-500">Origen</dt>
              <dd className="text-tinta-900">{datos.producto.origen || '—'}</dd>
            </div>
            <div>
              <dt className="text-xs text-tinta-500">Cada entrega</dt>
              <dd className="text-tinta-900">
                {datos.bolsasPorEntrega} {datos.bolsasPorEntrega === 1 ? 'bolsa' : 'bolsas'} de{' '}
                {datos.producto.gramaje} g
              </dd>
            </div>
            <div>
              <dt className="text-xs text-tinta-500">Frecuencia</dt>
              <dd className="text-tinta-900">{TEXTO_FRECUENCIA[datos.frecuencia]}</dd>
            </div>
            <div>
              <dt className="text-xs text-tinta-500">Precio por entrega</dt>
              <dd className="tabular text-tinta-900">{dinero(datos.precioCiclo)}</dd>
            </div>
            <div>
              <dt className="text-xs text-tinta-500">Café apartado por entrega</dt>
              <dd className="tabular text-tinta-900">
                {datos.bolsasPorEntrega * datos.producto.gramaje} g
              </dd>
            </div>
          </dl>
        </Tarjeta>

        <div className="space-y-4">
          <Tarjeta className="p-5">
            <h2 className="text-sm font-semibold text-tinta-800">Estado</h2>
            <div className="mt-3 space-y-2">
              {datos.activo ? (
                <Insignia tono="verde">En catálogo</Insignia>
              ) : (
                <Insignia tono="neutro">Retirado</Insignia>
              )}
              {datos.retiradoEn ? (
                <p className="text-xs text-tinta-500">Retirado el {fecha(datos.retiradoEn)}</p>
              ) : null}
              {sinStock ? (
                <div>
                  <Insignia tono="rojo">Sin inventario</Insignia>
                  <p className="mt-1 text-xs text-tinta-600">
                    Quedan {datos.producto.stockDisponible} bolsas y cada caja lleva{' '}
                    {datos.bolsasPorEntrega}.
                  </p>
                </div>
              ) : (
                <p className="text-xs text-tinta-500">
                  {datos.producto.stockDisponible} bolsas disponibles
                </p>
              )}
            </div>
          </Tarjeta>

          <Tarjeta className="p-5">
            <h2 className="text-sm font-semibold text-tinta-800">Identificador</h2>
            <p className="mt-2 break-all font-mono text-xs text-tinta-600">{datos.id}</p>
          </Tarjeta>
        </div>
      </div>

      {editando ? (
        <FormularioDePlan
          plan={datos}
          productos={productos.datos ?? []}
          alCerrar={() => setEditando(false)}
          alGuardar={async (cambios) => {
            await api.actualizarPlan(datos.id, cambios);
            await plan.refrescarEnSilencio();
            setEditando(false);
          }}
        />
      ) : null}

      {retirando ? (
        <DialogoDeConfirmacion
          titulo={datos.activo ? 'Retirar el plan del catálogo' : 'Devolver el plan al catálogo'}
          mensaje={
            datos.activo
              ? `"${datos.nombre}" deja de aparecer en el portal y nadie más se puede suscribir. Quienes ya lo tienen conservan sus condiciones, sus entregas y sus cobros.`
              : `"${datos.nombre}" vuelve a aparecer en el portal y se podrá contratar otra vez.`
          }
          textoConfirmar={datos.activo ? 'Sí, retirarlo' : 'Sí, reactivarlo'}
          enCurso={cambiarActivo.enCurso}
          alConfirmar={() => void cambiarActivo.ejecutar(!datos.activo)}
          alCerrar={() => {
            cambiarActivo.limpiarError();
            setRetirando(false);
          }}
        >
          <AvisoDeError error={cambiarActivo.error} />
        </DialogoDeConfirmacion>
      ) : null}
    </>
  );
}
