import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import {
  alPerderLaSesion,
  api,
  credencialGuardada,
  direccionDelServicio,
  guardarCredencial,
} from '../api/cliente';
import type { Usuario } from '../api/tipos';

type EstadoSesion = 'comprobando' | 'dentro' | 'fuera';

interface ValorSesion {
  estado: EstadoSesion;
  usuario: Usuario | null;
  esAdmin: boolean;
  aviso: string | null;
  iniciarSesion: (correo: string, contrasena: string) => Promise<void>;
  cerrarSesion: () => void;
  descartarAviso: () => void;
}

const Contexto = createContext<ValorSesion | null>(null);

export function ProveedorDeSesion({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<EstadoSesion>(
    credencialGuardada() && direccionDelServicio() ? 'comprobando' : 'fuera',
  );
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const cerrarSesion = useCallback(() => {
    guardarCredencial(null);
    setUsuario(null);
    setEstado('fuera');
  }, []);

  useEffect(() => {
    alPerderLaSesion(() => {
      setUsuario(null);
      setEstado('fuera');
      setAviso('Tu sesión terminó. Vuelve a entrar para seguir con la ruta.');
    });
  }, []);

  useEffect(() => {
    if (!credencialGuardada() || !direccionDelServicio()) return;
    let cancelado = false;
    void (async () => {
      try {
        const perfil = await api.perfil();
        if (cancelado) return;
        setUsuario(perfil.usuario);
        setEstado('dentro');
      } catch {
        if (cancelado) return;
        guardarCredencial(null);
        setEstado('fuera');
      }
    })();
    return () => {
      cancelado = true;
    };
  }, []);

  const iniciarSesion = useCallback(async (correo: string, contrasena: string) => {
    const sesion = await api.iniciarSesion(correo, contrasena);
    guardarCredencial(sesion.credencial);
    setUsuario(sesion.usuario);
    setAviso(null);
    setEstado('dentro');
  }, []);

  const valor = useMemo<ValorSesion>(
    () => ({
      estado,
      usuario,
      esAdmin: usuario?.rol === 'ADMIN',
      aviso,
      iniciarSesion,
      cerrarSesion,
      descartarAviso: () => setAviso(null),
    }),
    [estado, usuario, aviso, iniciarSesion, cerrarSesion],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useSesion(): ValorSesion {
  const valor = useContext(Contexto);
  if (!valor) throw new Error('useSesion se usó fuera del ProveedorDeSesion');
  return valor;
}
