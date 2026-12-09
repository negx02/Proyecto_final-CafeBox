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
import { DialogoDeConfirmacion, DialogoDeFormulario, useFormulario } from '../../componentes/formulario';
import { Tabla, type Columna } from '../../componentes/Tabla';
import { Boton, Campo, Encabezado } from '../../componentes/ui';

export function PantallaCobertura() {
  const zonas = useConsulta(() => api.zonas(), []);
  const [agregando, setAgregando] = useState(false);
  const [quitando, setQuitando] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  const quitar = useOperacion(async (ciudad: string) => {
    await api.quitarZona(ciudad);
    await zonas.refrescarEnSilencio();
    setQuitando(null);
    setExito(`${ciudad} ya no aparece como ciudad con entrega.`);
  });

  const columnas: Columna<string>[] = [
    {
      clave: 'ciudad',
      titulo: 'Ciudad',
      contenido: (ciudad) => <span className="font-medium text-tinta-900">{ciudad}</span>,
    },
    {
      clave: 'acciones',
      titulo: 'Acciones',
      derecha: true,
      contenido: (ciudad) => (
        <Boton variante="peligro" pequeno onClick={() => setQuitando(ciudad)}>
          Quitar
        </Boton>
      ),
    },
  ];

  return (
    <>
      <Encabezado
        titulo="Cobertura"
        descripcion="Las ciudades donde se entrega. Si una ciudad no está aquí, el servicio rechaza la suscripción con un conflicto y el portal le explica al cliente por qué."
        acciones={<Boton onClick={() => setAgregando(true)}>Abrir una ciudad</Boton>}
      />

      {exito ? (
        <div className="mb-4">
          <AvisoDeExito>{exito}</AvisoDeExito>
        </div>
      ) : null}

      {zonas.estado === 'cargando' ? <CargandoTabla columnas={2} filas={3} /> : null}

      {zonas.estado === 'error' ? (
        <ErrorDePantalla error={zonas.error} reintentar={zonas.recargar} />
      ) : null}

      {zonas.estado === 'vacio' ? (
        <Vacio
          titulo="No hay ninguna ciudad abierta"
          motivo="Mientras no haya cobertura, nadie puede suscribirse: el servicio rechaza todas las altas."
          accion={<Boton onClick={() => setAgregando(true)}>Abrir la primera ciudad</Boton>}
        />
      ) : null}

      {zonas.estado === 'listo' && zonas.datos ? (
        <Tabla
          etiqueta="Ciudades con entrega"
          columnas={columnas}
          filas={zonas.datos}
          claveDe={(ciudad) => ciudad}
          porPagina={20}
        />
      ) : null}

      {agregando ? (
        <FormularioDeCiudad
          alCerrar={() => setAgregando(false)}
          alGuardar={async (ciudad) => {
            await api.agregarZona(ciudad);
            await zonas.refrescarEnSilencio();
            setAgregando(false);
            setExito(`${ciudad} ya aparece como ciudad con entrega.`);
          }}
        />
      ) : null}

      {quitando ? (
        <DialogoDeConfirmacion
          titulo="Cerrar la cobertura de esta ciudad"
          mensaje={`Nadie en ${quitando} va a poder suscribirse. Las suscripciones que ya existen ahí siguen generando entregas: esto no las cancela.`}
          textoConfirmar="Sí, cerrar la ciudad"
          enCurso={quitar.enCurso}
          alConfirmar={() => void quitar.ejecutar(quitando)}
          alCerrar={() => {
            quitar.limpiarError();
            setQuitando(null);
          }}
        >
          <AvisoDeError error={quitar.error} />
        </DialogoDeConfirmacion>
      ) : null}
    </>
  );
}

function FormularioDeCiudad({
  alGuardar,
  alCerrar,
}: {
  alGuardar: (ciudad: string) => Promise<void>;
  alCerrar: () => void;
}) {
  const { valores, cambiar, sucio } = useFormulario({ ciudad: '' });
  const guardar = useOperacion(alGuardar);
  const campos = erroresPorCampo(guardar.error);

  return (
    <DialogoDeFormulario
      titulo="Abrir una ciudad"
      sucio={sucio}
      enCurso={guardar.enCurso}
      textoGuardar="Abrir la ciudad"
      alCerrar={alCerrar}
      alGuardar={() => void guardar.ejecutar(valores.ciudad.trim())}
    >
      <Campo
        etiqueta="Nombre de la ciudad"
        required
        autoFocus
        placeholder="Guaymas"
        ayuda="Escríbelo igual que como lo captura el cliente en su dirección."
        value={valores.ciudad}
        error={campos.ciudad}
        onChange={(evento) => cambiar('ciudad', evento.target.value)}
      />

      {guardar.error && Object.keys(campos).length === 0 ? (
        <AvisoDeError error={guardar.error} />
      ) : null}
    </DialogoDeFormulario>
  );
}
