import { useCallback, useEffect, useState, type ReactNode } from 'react';

import { Boton, Dialogo } from './ui';

export function useFormulario<T extends Record<string, string>>(inicial: T) {
  const [valores, setValores] = useState<T>(inicial);
  const [sucio, setSucio] = useState(false);

  const cambiar = useCallback((campo: keyof T, valor: string) => {
    setValores((previos) => ({ ...previos, [campo]: valor }));
    setSucio(true);
  }, []);

  const reiniciar = useCallback((nuevos?: T) => {
    setValores(nuevos ?? inicial);
    setSucio(false);
  }, []);

  return { valores, cambiar, sucio, reiniciar };
}

export function useAvisoAlSalir(activo: boolean) {
  useEffect(() => {
    if (!activo) return;
    const alSalir = (evento: BeforeUnloadEvent) => {
      evento.preventDefault();
      evento.returnValue = '';
    };
    window.addEventListener('beforeunload', alSalir);
    return () => window.removeEventListener('beforeunload', alSalir);
  }, [activo]);
}

export function DialogoDeFormulario({
  titulo,
  sucio,
  enCurso,
  textoGuardar = 'Guardar',
  alGuardar,
  alCerrar,
  children,
}: {
  titulo: string;
  sucio: boolean;
  enCurso: boolean;
  textoGuardar?: string;
  alGuardar: () => void;
  alCerrar: () => void;
  children: ReactNode;
}) {
  const [confirmandoSalida, setConfirmandoSalida] = useState(false);

  useAvisoAlSalir(sucio);

  const intentarCerrar = useCallback(() => {
    if (sucio) setConfirmandoSalida(true);
    else alCerrar();
  }, [sucio, alCerrar]);

  if (confirmandoSalida) {
    return (
      <Dialogo
        titulo="Tienes cambios sin guardar"
        alCerrar={() => setConfirmandoSalida(false)}
        acciones={
          <>
            <Boton variante="secundario" onClick={() => setConfirmandoSalida(false)}>
              Seguir editando
            </Boton>
            <Boton variante="peligro" onClick={alCerrar}>
              Descartar los cambios
            </Boton>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-tinta-700">
          Si sales ahora, lo que escribiste en este formulario se pierde.
        </p>
      </Dialogo>
    );
  }

  return (
    <Dialogo
      titulo={titulo}
      alCerrar={intentarCerrar}
      acciones={
        <>
          <Boton variante="secundario" onClick={intentarCerrar} disabled={enCurso}>
            Cancelar
          </Boton>
          <Boton onClick={alGuardar} disabled={enCurso}>
            {enCurso ? 'Guardando…' : textoGuardar}
          </Boton>
        </>
      }
    >
      <form
        onSubmit={(evento) => {
          evento.preventDefault();
          alGuardar();
        }}
        className="space-y-4"
      >
        {children}
        <button type="submit" className="sr-only">
          {textoGuardar}
        </button>
      </form>
    </Dialogo>
  );
}

export function DialogoDeConfirmacion({
  titulo,
  mensaje,
  textoConfirmar,
  enCurso,
  alConfirmar,
  alCerrar,
  children,
}: {
  titulo: string;
  mensaje: string;
  textoConfirmar: string;
  enCurso: boolean;
  alConfirmar: () => void;
  alCerrar: () => void;
  children?: ReactNode;
}) {
  return (
    <Dialogo
      titulo={titulo}
      alCerrar={alCerrar}
      acciones={
        <>
          <Boton variante="secundario" onClick={alCerrar} disabled={enCurso}>
            Cancelar
          </Boton>
          <Boton variante="peligro" onClick={alConfirmar} disabled={enCurso}>
            {enCurso ? 'Un momento…' : textoConfirmar}
          </Boton>
        </>
      }
    >
      <p className="text-sm leading-relaxed text-tinta-700">{mensaje}</p>
      {children ? <div className="mt-4">{children}</div> : null}
    </Dialogo>
  );
}
