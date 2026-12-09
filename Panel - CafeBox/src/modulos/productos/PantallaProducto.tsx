import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { api } from '../../api/cliente';
import { useConsulta, useOperacion } from '../../api/consulta';
import { AvisoDeError, Cargando, ErrorDePantalla } from '../../componentes/Estados';
import { dinero, identificadorCorto } from '../../componentes/formato';
import { DialogoDeConfirmacion } from '../../componentes/formulario';
import { Boton, Encabezado, Insignia, Tarjeta } from '../../componentes/ui';
import { NoEncontrado } from '../../PantallaNoEncontrada';
import { FormularioDeProducto } from './PantallaProductos';

export function PantallaProducto() {
  const { id = '' } = useParams();
  const productos = useConsulta(() => api.productos(), []);
  const planes = useConsulta(() => api.planes(), []);

  const [editando, setEditando] = useState(false);
  const [dandoDeBaja, setDandoDeBaja] = useState(false);

  const cambiarActivo = useOperacion(async (activo: boolean) => {
    await api.actualizarProducto(id, { activo });
    await productos.refrescarEnSilencio();
    setDandoDeBaja(false);
  });

  if (productos.estado === 'cargando') return <Cargando mensaje="Buscando el producto…" />;

  if (productos.estado === 'error') {
    return <ErrorDePantalla error={productos.error} reintentar={productos.recargar} />;
  }

  const datos = (productos.datos ?? []).find((producto) => producto.id === id);

  if (!datos) {
    return (
      <NoEncontrado
        titulo="Este producto no existe"
        motivo={`No hay ningún producto con el identificador ${identificadorCorto(id)}. Puede que se haya escrito mal, o que nunca haya existido.`}
        enlace={{ a: '/productos', texto: 'Ver todo el inventario' }}
      />
    );
  }

  const planesQueLoUsan = (planes.datos ?? []).filter((plan) => plan.productoId === datos.id);

  return (
    <>
      <Encabezado
        titulo={datos.nombre}
        descripcion={`Origen: ${datos.origen || 'sin especificar'}`}
        acciones={
          <>
            <Link to="/productos">
              <Boton variante="secundario">Volver al inventario</Boton>
            </Link>
            <Boton variante="secundario" onClick={() => setEditando(true)}>
              Editar
            </Boton>
            <Boton
              variante={datos.activo ? 'peligro' : 'secundario'}
              onClick={() => setDandoDeBaja(true)}
            >
              {datos.activo ? 'Dar de baja' : 'Reactivar'}
            </Boton>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Tarjeta className="p-5 lg:col-span-2">
          <h2 className="text-sm font-semibold text-tinta-800">Datos del producto</h2>
          <dl className="mt-3 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-tinta-500">Gramos por bolsa</dt>
              <dd className="tabular text-tinta-900">{datos.gramaje} g</dd>
            </div>
            <div>
              <dt className="text-xs text-tinta-500">Precio unitario</dt>
              <dd className="tabular text-tinta-900">{dinero(datos.precioUnitario)}</dd>
            </div>
            <div>
              <dt className="text-xs text-tinta-500">Stock disponible</dt>
              <dd className="tabular text-tinta-900">{datos.stockDisponible} bolsas</dd>
            </div>
            <div>
              <dt className="text-xs text-tinta-500">Café en existencia</dt>
              <dd className="tabular text-tinta-900">
                {((datos.stockDisponible * datos.gramaje) / 1000).toFixed(1)} kg
              </dd>
            </div>
          </dl>

          <h2 className="mt-6 text-sm font-semibold text-tinta-800">Planes que lo usan</h2>
          {planesQueLoUsan.length === 0 ? (
            <p className="mt-2 text-sm text-tinta-600">
              Ningún plan lleva este café todavía. Se puede dar de baja sin afectar el catálogo.
            </p>
          ) : (
            <ul className="mt-2 space-y-1.5 text-sm">
              {planesQueLoUsan.map((plan) => (
                <li key={plan.id} className="flex items-center justify-between gap-3">
                  <Link to={`/planes/${plan.id}`} className="text-azul-800 underline">
                    {plan.nombre}
                  </Link>
                  <span className="text-xs text-tinta-500">
                    {plan.bolsasPorEntrega} {plan.bolsasPorEntrega === 1 ? 'bolsa' : 'bolsas'} por
                    entrega
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Tarjeta>

        <div className="space-y-4">
          <Tarjeta className="p-5">
            <h2 className="text-sm font-semibold text-tinta-800">Estado</h2>
            <div className="mt-3 space-y-2">
              {datos.activo ? (
                <Insignia tono="verde">Disponible</Insignia>
              ) : (
                <Insignia tono="neutro">De baja</Insignia>
              )}
              {datos.stockDisponible === 0 ? (
                <div>
                  <Insignia tono="rojo">Agotado</Insignia>
                </div>
              ) : datos.stockDisponible <= 5 ? (
                <div>
                  <Insignia tono="ambar">Por acabarse</Insignia>
                </div>
              ) : null}
            </div>
          </Tarjeta>

          <Tarjeta className="p-5">
            <h2 className="text-sm font-semibold text-tinta-800">Identificador</h2>
            <p className="mt-2 break-all font-mono text-xs text-tinta-600">{datos.id}</p>
          </Tarjeta>
        </div>
      </div>

      {editando ? (
        <FormularioDeProducto
          producto={datos}
          alCerrar={() => setEditando(false)}
          alGuardar={async (cambios) => {
            await api.actualizarProducto(datos.id, cambios);
            await productos.refrescarEnSilencio();
            setEditando(false);
          }}
        />
      ) : null}

      {dandoDeBaja ? (
        <DialogoDeConfirmacion
          titulo={datos.activo ? 'Dar de baja el producto' : 'Reactivar el producto'}
          mensaje={
            datos.activo
              ? `"${datos.nombre}" deja de estar disponible para armar cajas nuevas.${planesQueLoUsan.length > 0 ? ` Hay ${planesQueLoUsan.length} plan o planes que lo usan.` : ''}`
              : `"${datos.nombre}" vuelve a estar disponible.`
          }
          textoConfirmar={datos.activo ? 'Sí, darlo de baja' : 'Sí, reactivarlo'}
          enCurso={cambiarActivo.enCurso}
          alConfirmar={() => void cambiarActivo.ejecutar(!datos.activo)}
          alCerrar={() => {
            cambiarActivo.limpiarError();
            setDandoDeBaja(false);
          }}
        >
          <AvisoDeError error={cambiarActivo.error} />
        </DialogoDeConfirmacion>
      ) : null}
    </>
  );
}
