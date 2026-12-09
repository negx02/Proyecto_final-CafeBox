import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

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
import { dinero } from '../../componentes/formato';
import { DialogoDeConfirmacion, DialogoDeFormulario, useFormulario } from '../../componentes/formulario';
import { Tabla, type Columna } from '../../componentes/Tabla';
import { Boton, Campo, Encabezado, Filtros, Insignia } from '../../componentes/ui';
import type { DatosDeProducto, Producto } from '../../api/tipos';

export function PantallaProductos() {
  const productos = useConsulta(() => api.productos(), []);

  const [busqueda, setBusqueda] = useState('');
  const [soloBajos, setSoloBajos] = useState(false);
  const [creando, setCreando] = useState(false);
  const [editando, setEditando] = useState<Producto | null>(null);
  const [dandoDeBaja, setDandoDeBaja] = useState<Producto | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  const cambiarActivo = useOperacion(async (producto: Producto) => {
    await api.actualizarProducto(producto.id, { activo: !producto.activo });
    await productos.refrescarEnSilencio();
    setDandoDeBaja(null);
    setExito(
      producto.activo
        ? `"${producto.nombre}" quedó dado de baja.`
        : `"${producto.nombre}" volvió a estar disponible.`,
    );
  });

  const filtrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return (productos.datos ?? []).filter((producto) => {
      if (soloBajos && producto.stockDisponible > 5) return false;
      if (!texto) return true;
      return (
        producto.nombre.toLowerCase().includes(texto) ||
        producto.origen.toLowerCase().includes(texto)
      );
    });
  }, [productos.datos, busqueda, soloBajos]);

  const columnas: Columna<Producto>[] = [
    {
      clave: 'nombre',
      titulo: 'Producto',
      contenido: (producto) => (
        <div>
          <p className="font-medium text-tinta-900">{producto.nombre}</p>
          <p className="text-xs text-tinta-500">{producto.origen}</p>
        </div>
      ),
    },
    { clave: 'gramaje', titulo: 'Bolsa', derecha: true, contenido: (producto) => `${producto.gramaje} g` },
    {
      clave: 'precio',
      titulo: 'Precio unitario',
      derecha: true,
      contenido: (producto) => dinero(producto.precioUnitario),
    },
    {
      clave: 'stock',
      titulo: 'Stock',
      derecha: true,
      contenido: (producto) =>
        producto.stockDisponible === 0 ? (
          <Insignia tono="rojo">Agotado</Insignia>
        ) : producto.stockDisponible <= 5 ? (
          <Insignia tono="ambar">{producto.stockDisponible} bolsas</Insignia>
        ) : (
          `${producto.stockDisponible} bolsas`
        ),
    },
    {
      clave: 'estado',
      titulo: 'Estado',
      contenido: (producto) =>
        producto.activo ? (
          <Insignia tono="verde">Disponible</Insignia>
        ) : (
          <Insignia tono="neutro">De baja</Insignia>
        ),
    },
    {
      clave: 'acciones',
      titulo: 'Acciones',
      derecha: true,
      contenido: (producto) => (
        <div className="flex justify-end gap-1.5">
          <Link to={`/productos/${producto.id}`}>
            <Boton variante="secundario" pequeno>
              Ver
            </Boton>
          </Link>
          <Boton variante="secundario" pequeno onClick={() => setEditando(producto)}>
            Editar
          </Boton>
          <Boton
            variante={producto.activo ? 'peligro' : 'secundario'}
            pequeno
            onClick={() => setDandoDeBaja(producto)}
          >
            {producto.activo ? 'Dar de baja' : 'Reactivar'}
          </Boton>
        </div>
      ),
    },
  ];

  return (
    <>
      <Encabezado
        titulo="Productos"
        descripcion="El café que entra en las cajas. El stock se descuenta al generar el ciclo: si no alcanza, esa entrega queda reportada y no se pierde."
        acciones={<Boton onClick={() => setCreando(true)}>Dar de alta un producto</Boton>}
      />

      {exito ? (
        <div className="mb-4">
          <AvisoDeExito>{exito}</AvisoDeExito>
        </div>
      ) : null}

      <Filtros>
        <Campo
          etiqueta="Buscar"
          placeholder="Nombre u origen"
          value={busqueda}
          className="min-w-[14rem] flex-1"
          onChange={(evento) => setBusqueda(evento.target.value)}
        />
        <label className="flex items-center gap-2 pb-2 text-sm text-tinta-700">
          <input
            type="checkbox"
            checked={soloBajos}
            onChange={(evento) => setSoloBajos(evento.target.checked)}
            className="h-4 w-4 rounded border-tinta-300"
          />
          Sólo los que están por acabarse
        </label>
      </Filtros>

      {productos.estado === 'cargando' ? <CargandoTabla columnas={6} /> : null}

      {productos.estado === 'error' ? (
        <ErrorDePantalla error={productos.error} reintentar={productos.recargar} />
      ) : null}

      {productos.estado === 'vacio' ? (
        <Vacio
          titulo="Todavía no hay productos"
          motivo="Antes de armar un plan hay que dar de alta el café que va adentro de la caja."
          accion={<Boton onClick={() => setCreando(true)}>Dar de alta el primero</Boton>}
        />
      ) : null}

      {productos.estado === 'listo' ? (
        filtrados.length === 0 ? (
          <Vacio
            titulo="Ningún producto coincide"
            motivo="Prueba con otro nombre o quita el filtro de existencias."
            accion={
              <Boton
                variante="secundario"
                onClick={() => {
                  setBusqueda('');
                  setSoloBajos(false);
                }}
              >
                Quitar los filtros
              </Boton>
            }
          />
        ) : (
          <Tabla
            etiqueta="Productos del inventario"
            columnas={columnas}
            filas={filtrados}
            claveDe={(producto) => producto.id}
            resaltar={(producto) => producto.stockDisponible <= 5}
          />
        )
      ) : null}

      {creando ? (
        <FormularioDeProducto
          alCerrar={() => setCreando(false)}
          alGuardar={async (datos) => {
            await api.crearProducto(datos);
            await productos.refrescarEnSilencio();
            setCreando(false);
            setExito(`"${datos.nombre}" ya está en el inventario.`);
          }}
        />
      ) : null}

      {editando ? (
        <FormularioDeProducto
          producto={editando}
          alCerrar={() => setEditando(null)}
          alGuardar={async (datos) => {
            await api.actualizarProducto(editando.id, datos);
            await productos.refrescarEnSilencio();
            setEditando(null);
            setExito(`Se guardaron los cambios de "${datos.nombre}".`);
          }}
        />
      ) : null}

      {dandoDeBaja ? (
        <DialogoDeConfirmacion
          titulo={dandoDeBaja.activo ? 'Dar de baja el producto' : 'Reactivar el producto'}
          mensaje={
            dandoDeBaja.activo
              ? `"${dandoDeBaja.nombre}" deja de estar disponible para armar cajas nuevas. Revisa antes si algún plan del catálogo lo usa.`
              : `"${dandoDeBaja.nombre}" vuelve a estar disponible.`
          }
          textoConfirmar={dandoDeBaja.activo ? 'Sí, darlo de baja' : 'Sí, reactivarlo'}
          enCurso={cambiarActivo.enCurso}
          alConfirmar={() => void cambiarActivo.ejecutar(dandoDeBaja)}
          alCerrar={() => {
            cambiarActivo.limpiarError();
            setDandoDeBaja(null);
          }}
        >
          <AvisoDeError error={cambiarActivo.error} />
        </DialogoDeConfirmacion>
      ) : null}
    </>
  );
}

export function FormularioDeProducto({
  producto,
  alGuardar,
  alCerrar,
}: {
  producto?: Producto;
  alGuardar: (datos: DatosDeProducto) => Promise<void>;
  alCerrar: () => void;
}) {
  const { valores, cambiar, sucio } = useFormulario({
    nombre: producto?.nombre ?? '',
    origen: producto?.origen ?? '',
    gramaje: String(producto?.gramaje ?? 250),
    precioUnitario: String(producto?.precioUnitario ?? ''),
    stockDisponible: String(producto?.stockDisponible ?? 0),
  });

  const guardar = useOperacion(alGuardar);
  const campos = erroresPorCampo(guardar.error);

  return (
    <DialogoDeFormulario
      titulo={producto ? `Editar "${producto.nombre}"` : 'Dar de alta un producto'}
      sucio={sucio}
      enCurso={guardar.enCurso}
      textoGuardar={producto ? 'Guardar los cambios' : 'Crear el producto'}
      alCerrar={alCerrar}
      alGuardar={() =>
        void guardar.ejecutar({
          nombre: valores.nombre.trim(),
          origen: valores.origen.trim(),
          gramaje: Number(valores.gramaje),
          precioUnitario: Number(valores.precioUnitario),
          stockDisponible: Number(valores.stockDisponible),
        })
      }
    >
      <Campo
        etiqueta="Nombre"
        required
        value={valores.nombre}
        error={campos.nombre}
        onChange={(evento) => cambiar('nombre', evento.target.value)}
      />
      <Campo
        etiqueta="Origen"
        required
        ayuda="La región de donde viene el café."
        value={valores.origen}
        error={campos.origen}
        onChange={(evento) => cambiar('origen', evento.target.value)}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <Campo
          etiqueta="Gramos por bolsa"
          type="number"
          min={1}
          required
          value={valores.gramaje}
          error={campos.gramaje}
          onChange={(evento) => cambiar('gramaje', evento.target.value)}
        />
        <Campo
          etiqueta="Precio unitario"
          type="number"
          min={0}
          step="0.01"
          required
          value={valores.precioUnitario}
          error={campos.precioUnitario}
          onChange={(evento) => cambiar('precioUnitario', evento.target.value)}
        />
        <Campo
          etiqueta="Stock en bolsas"
          type="number"
          min={0}
          required
          value={valores.stockDisponible}
          error={campos.stockDisponible}
          onChange={(evento) => cambiar('stockDisponible', evento.target.value)}
        />
      </div>

      {guardar.error && Object.keys(campos).length === 0 ? (
        <AvisoDeError error={guardar.error} />
      ) : null}
    </DialogoDeFormulario>
  );
}
