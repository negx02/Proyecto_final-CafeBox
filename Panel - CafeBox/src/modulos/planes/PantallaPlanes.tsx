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
import { dinero, TEXTO_FRECUENCIA } from '../../componentes/formato';
import { DialogoDeConfirmacion, DialogoDeFormulario, useFormulario } from '../../componentes/formulario';
import { Tabla, type Columna } from '../../componentes/Tabla';
import { Boton, Campo, CampoLargo, Encabezado, Filtros, Insignia, Lista } from '../../componentes/ui';
import type { DatosDePlan, Frecuencia, Plan, Producto } from '../../api/tipos';

const VACIO = {
  nombre: '',
  descripcion: '',
  productoId: '',
  bolsasPorEntrega: '1',
  precioCiclo: '',
  frecuencia: 'SEMANAL',
};

export function PantallaPlanes() {
  const planes = useConsulta(() => api.planes(), []);
  const productos = useConsulta(() => api.productos(), []);

  const [busqueda, setBusqueda] = useState('');
  const [verRetirados, setVerRetirados] = useState(true);
  const [editando, setEditando] = useState<Plan | null>(null);
  const [creando, setCreando] = useState(false);
  const [retirando, setRetirando] = useState<Plan | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  const retirar = useOperacion(async (plan: Plan) => {
    await api.actualizarPlan(plan.id, { activo: !plan.activo });
    await planes.refrescarEnSilencio();
    setRetirando(null);
    setExito(
      plan.activo
        ? `"${plan.nombre}" quedó retirado del catálogo. Las suscripciones que ya existen no cambian.`
        : `"${plan.nombre}" volvió al catálogo.`,
    );
  });

  const filtrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return (planes.datos ?? []).filter((plan) => {
      if (!verRetirados && !plan.activo) return false;
      if (!texto) return true;
      return (
        plan.nombre.toLowerCase().includes(texto) ||
        plan.producto.nombre.toLowerCase().includes(texto) ||
        plan.producto.origen.toLowerCase().includes(texto)
      );
    });
  }, [planes.datos, busqueda, verRetirados]);

  const columnas: Columna<Plan>[] = [
    {
      clave: 'nombre',
      titulo: 'Plan',
      contenido: (plan) => (
        <div>
          <p className="font-medium text-tinta-900">{plan.nombre}</p>
          <p className="max-w-sm truncate text-xs text-tinta-500" title={plan.descripcion}>
            {plan.descripcion}
          </p>
        </div>
      ),
    },
    {
      clave: 'producto',
      titulo: 'Café',
      contenido: (plan) => (
        <div>
          <p>{plan.producto.nombre}</p>
          <p className="text-xs text-tinta-500">{plan.producto.origen}</p>
        </div>
      ),
    },
    {
      clave: 'frecuencia',
      titulo: 'Frecuencia',
      contenido: (plan) => TEXTO_FRECUENCIA[plan.frecuencia],
    },
    {
      clave: 'contenido',
      titulo: 'Caja',
      derecha: true,
      contenido: (plan) => `${plan.bolsasPorEntrega} × ${plan.producto.gramaje} g`,
    },
    { clave: 'precio', titulo: 'Precio', derecha: true, contenido: (plan) => dinero(plan.precioCiclo) },
    {
      clave: 'estado',
      titulo: 'Estado',
      contenido: (plan) =>
        plan.activo ? (
          <Insignia tono="verde">En catálogo</Insignia>
        ) : (
          <Insignia tono="neutro">Retirado</Insignia>
        ),
    },
    {
      clave: 'acciones',
      titulo: 'Acciones',
      derecha: true,
      contenido: (plan) => (
        <div className="flex justify-end gap-1.5">
          <Link to={`/planes/${plan.id}`}>
            <Boton variante="secundario" pequeno>
              Ver
            </Boton>
          </Link>
          <Boton variante="secundario" pequeno onClick={() => setEditando(plan)}>
            Editar
          </Boton>
          <Boton
            variante={plan.activo ? 'peligro' : 'secundario'}
            pequeno
            onClick={() => setRetirando(plan)}
          >
            {plan.activo ? 'Retirar' : 'Reactivar'}
          </Boton>
        </div>
      ),
    },
  ];

  return (
    <>
      <Encabezado
        titulo="Planes"
        descripcion="Lo que el cliente ve en el portal. Retirar un plan lo saca del catálogo sin tocar las suscripciones que ya existen."
        acciones={
          <Boton onClick={() => setCreando(true)} disabled={(productos.datos ?? []).length === 0}>
            Dar de alta un plan
          </Boton>
        }
      />

      {exito ? (
        <div className="mb-4">
          <AvisoDeExito>{exito}</AvisoDeExito>
        </div>
      ) : null}

      <Filtros>
        <Campo
          etiqueta="Buscar"
          placeholder="Nombre, café u origen"
          value={busqueda}
          className="min-w-[14rem] flex-1"
          onChange={(evento) => setBusqueda(evento.target.value)}
        />
        <label className="flex items-center gap-2 pb-2 text-sm text-tinta-700">
          <input
            type="checkbox"
            checked={verRetirados}
            onChange={(evento) => setVerRetirados(evento.target.checked)}
            className="h-4 w-4 rounded border-tinta-300"
          />
          Incluir los retirados
        </label>
      </Filtros>

      {planes.estado === 'cargando' ? <CargandoTabla columnas={7} /> : null}

      {planes.estado === 'error' ? (
        <ErrorDePantalla error={planes.error} reintentar={planes.recargar} />
      ) : null}

      {planes.estado === 'vacio' ? (
        <Vacio
          titulo="Todavía no hay planes"
          motivo="Un plan es lo que el cliente contrata: un café, una cantidad de bolsas y cada cuánto llega."
          accion={<Boton onClick={() => setCreando(true)}>Dar de alta el primero</Boton>}
        />
      ) : null}

      {planes.estado === 'listo' ? (
        filtrados.length === 0 ? (
          <Vacio
            titulo="Ningún plan coincide con la búsqueda"
            motivo="Prueba con otro nombre, o quita el filtro para ver todo el catálogo."
            accion={
              <Boton
                variante="secundario"
                onClick={() => {
                  setBusqueda('');
                  setVerRetirados(true);
                }}
              >
                Quitar los filtros
              </Boton>
            }
          />
        ) : (
          <Tabla
            etiqueta="Planes del catálogo"
            columnas={columnas}
            filas={filtrados}
            claveDe={(plan) => plan.id}
            resaltar={(plan) => !plan.activo}
          />
        )
      ) : null}

      {creando ? (
        <FormularioDePlan
          productos={productos.datos ?? []}
          alCerrar={() => setCreando(false)}
          alGuardar={async (datos) => {
            await api.crearPlan(datos);
            await planes.refrescarEnSilencio();
            setCreando(false);
            setExito(`El plan "${datos.nombre}" ya está en el catálogo.`);
          }}
        />
      ) : null}

      {editando ? (
        <FormularioDePlan
          plan={editando}
          productos={productos.datos ?? []}
          alCerrar={() => setEditando(null)}
          alGuardar={async (datos) => {
            await api.actualizarPlan(editando.id, datos);
            await planes.refrescarEnSilencio();
            setEditando(null);
            setExito(`Se guardaron los cambios de "${datos.nombre}".`);
          }}
        />
      ) : null}

      {retirando ? (
        <DialogoDeConfirmacion
          titulo={retirando.activo ? 'Retirar el plan del catálogo' : 'Devolver el plan al catálogo'}
          mensaje={
            retirando.activo
              ? `"${retirando.nombre}" deja de aparecer en el portal y nadie más se puede suscribir. Quienes ya lo tienen conservan sus condiciones, sus entregas y sus cobros.`
              : `"${retirando.nombre}" vuelve a aparecer en el portal y se podrá contratar otra vez.`
          }
          textoConfirmar={retirando.activo ? 'Sí, retirarlo' : 'Sí, reactivarlo'}
          enCurso={retirar.enCurso}
          alConfirmar={() => void retirar.ejecutar(retirando)}
          alCerrar={() => {
            retirar.limpiarError();
            setRetirando(null);
          }}
        >
          <AvisoDeError error={retirar.error} />
        </DialogoDeConfirmacion>
      ) : null}
    </>
  );
}

export function FormularioDePlan({
  plan,
  productos,
  alGuardar,
  alCerrar,
}: {
  plan?: Plan;
  productos: Producto[];
  alGuardar: (datos: DatosDePlan) => Promise<void>;
  alCerrar: () => void;
}) {
  const { valores, cambiar, sucio } = useFormulario(
    plan
      ? {
          nombre: plan.nombre,
          descripcion: plan.descripcion,
          productoId: plan.productoId,
          bolsasPorEntrega: String(plan.bolsasPorEntrega),
          precioCiclo: String(plan.precioCiclo),
          frecuencia: plan.frecuencia,
        }
      : { ...VACIO, productoId: productos[0]?.id ?? '' },
  );

  const guardar = useOperacion(alGuardar);
  const campos = erroresPorCampo(guardar.error);

  return (
    <DialogoDeFormulario
      titulo={plan ? `Editar "${plan.nombre}"` : 'Dar de alta un plan'}
      sucio={sucio}
      enCurso={guardar.enCurso}
      textoGuardar={plan ? 'Guardar los cambios' : 'Crear el plan'}
      alCerrar={alCerrar}
      alGuardar={() =>
        void guardar.ejecutar({
          nombre: valores.nombre.trim(),
          descripcion: valores.descripcion.trim(),
          productoId: valores.productoId,
          bolsasPorEntrega: Number(valores.bolsasPorEntrega),
          precioCiclo: Number(valores.precioCiclo),
          frecuencia: valores.frecuencia as Frecuencia,
        })
      }
    >
      <Campo
        etiqueta="Nombre del plan"
        required
        value={valores.nombre}
        error={campos.nombre}
        onChange={(evento) => cambiar('nombre', evento.target.value)}
      />
      <CampoLargo
        etiqueta="Descripción"
        required
        value={valores.descripcion}
        error={campos.descripcion}
        onChange={(evento) => cambiar('descripcion', evento.target.value)}
      />
      <Lista
        etiqueta="Café que lleva"
        value={valores.productoId}
        error={campos.productoId}
        onChange={(evento) => cambiar('productoId', evento.target.value)}
      >
        {productos.map((producto) => (
          <option key={producto.id} value={producto.id}>
            {producto.nombre} — {producto.origen} ({producto.gramaje} g)
          </option>
        ))}
      </Lista>
      <div className="grid gap-4 sm:grid-cols-3">
        <Lista
          etiqueta="Frecuencia"
          value={valores.frecuencia}
          error={campos.frecuencia}
          onChange={(evento) => cambiar('frecuencia', evento.target.value)}
        >
          <option value="SEMANAL">Cada semana</option>
          <option value="QUINCENAL">Cada quince días</option>
          <option value="MENSUAL">Cada mes</option>
        </Lista>
        <Campo
          etiqueta="Bolsas por entrega"
          type="number"
          min={1}
          required
          value={valores.bolsasPorEntrega}
          error={campos.bolsasPorEntrega}
          onChange={(evento) => cambiar('bolsasPorEntrega', evento.target.value)}
        />
        <Campo
          etiqueta="Precio por entrega"
          type="number"
          min={0}
          step="0.01"
          required
          value={valores.precioCiclo}
          error={campos.precioCiclo}
          onChange={(evento) => cambiar('precioCiclo', evento.target.value)}
        />
      </div>

      {guardar.error && Object.keys(campos).length === 0 ? (
        <AvisoDeError error={guardar.error} />
      ) : null}
    </DialogoDeFormulario>
  );
}
