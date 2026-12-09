import axios, { AxiosError, type AxiosInstance, type AxiosResponse } from 'axios';

import { ErrorDeRed, ErrorDelServicio } from './errores';
import type {
  CambioDePlan,
  Cliente,
  Cobro,
  DatosDePlan,
  DatosDeProducto,
  Entrega,
  EstadoCambioDePlan,
  FiltroDeSuscripciones,
  FiltroDeCobros,
  FiltroDeEntregas,
  Plan,
  Producto,
  ReporteDeCajas,
  ResultadoDeCiclo,
  ResultadoPorFecha,
  ResumenDelTablero,
  Sesion,
  Suscripcion,
  SuscripcionDetallada,
  Usuario,
} from './tipos';

declare module 'axios' {
  export interface AxiosRequestConfig {
    sinSesion?: boolean;
  }
}

const direccionConfigurada = import.meta.env.VITE_DIRECCION_SERVICIO;

if (!direccionConfigurada) {
  throw new Error(
    'Falta la variable VITE_DIRECCION_SERVICIO. Copia .env.example a .env.local y pon ahi la direccion del servicio del avance 2.',
  );
}

const DIRECCION_DEL_SERVICIO = direccionConfigurada.replace(/\/$/, '');

const LLAVE_GUARDADA = 'cafebox.panel.credencial';

let credencialActual: string | null = leerCredencialGuardada();
let avisarCredencialInvalida: (() => void) | null = null;

function leerCredencialGuardada(): string | null {
  try {
    return window.localStorage.getItem(LLAVE_GUARDADA);
  } catch {
    return null;
  }
}

export function credencialGuardada(): string | null {
  return credencialActual;
}

export function guardarCredencial(credencial: string | null): void {
  credencialActual = credencial;
  try {
    if (credencial) window.localStorage.setItem(LLAVE_GUARDADA, credencial);
    else window.localStorage.removeItem(LLAVE_GUARDADA);
  } catch {
    return;
  }
}

export function alPerderLaSesion(accion: () => void): void {
  avisarCredencialInvalida = accion;
}

const http: AxiosInstance = axios.create({
  baseURL: DIRECCION_DEL_SERVICIO,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

http.interceptors.request.use((config) => {
  if (!config.sinSesion && credencialActual) {
    config.headers.set('Authorization', `Bearer ${credencialActual}`);
  }
  return config;
});

http.interceptors.response.use(
  (respuesta: AxiosResponse) => {
    const cuerpo = respuesta.data;
    if (cuerpo && typeof cuerpo === 'object' && 'ok' in cuerpo) {
      if (cuerpo.ok === true) return { ...respuesta, data: cuerpo.datos };
      throw new ErrorDelServicio(
        respuesta.status,
        cuerpo.error?.codigo ?? 'DESCONOCIDO',
        cuerpo.error?.mensaje ?? 'El servicio respondió con un error',
        cuerpo.error?.campos,
        cuerpo.error?.detalle,
      );
    }
    return respuesta;
  },
  (falla: AxiosError) => {
    if (!falla.response) {
      const agotado = falla.code === 'ECONNABORTED';
      throw new ErrorDeRed(
        agotado
          ? 'El servicio tardó demasiado en responder. Inténtalo otra vez.'
          : 'No se pudo contactar el servicio. Revisa que esté encendido e inténtalo otra vez.',
      );
    }

    const { status, data } = falla.response;
    const cuerpo = data as
      | { ok?: boolean; error?: { codigo?: string; mensaje?: string; campos?: { campo: string; mensaje: string }[]; detalle?: unknown } }
      | undefined;

    if (status === 401 && !falla.config?.sinSesion) {
      guardarCredencial(null);
      avisarCredencialInvalida?.();
    }

    throw new ErrorDelServicio(
      status,
      cuerpo?.error?.codigo ?? 'DESCONOCIDO',
      cuerpo?.error?.mensaje ?? 'El servicio respondió con un error',
      cuerpo?.error?.campos,
      cuerpo?.error?.detalle,
    );
  },
);

async function pedir<T>(promesa: Promise<AxiosResponse<T>>): Promise<T> {
  return (await promesa).data;
}

function soloLoQueTiene<T extends object>(filtro: T): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(filtro).filter(([, valor]) => valor !== undefined && valor !== ''),
  );
}

export const api = {
  iniciarSesion(correo: string, contrasena: string): Promise<Sesion> {
    return pedir(http.post<Sesion>('/sesiones', { correo, contrasena }, { sinSesion: true }));
  },

  perfil(): Promise<{ usuario: Usuario; cliente: Cliente | null }> {
    return pedir(http.get('/perfil'));
  },

  tablero(periodo: { desde?: string; hasta?: string } = {}): Promise<ResumenDelTablero> {
    return pedir(http.get('/admin/reportes/tablero', { params: soloLoQueTiene(periodo) }));
  },

  planes(): Promise<Plan[]> {
    return pedir(http.get('/admin/planes'));
  },

  plan(id: string): Promise<Plan> {
    return pedir(http.get(`/planes/${id}`));
  },

  crearPlan(datos: DatosDePlan): Promise<Plan> {
    return pedir(http.post('/admin/planes', datos));
  },

  actualizarPlan(id: string, cambios: Partial<DatosDePlan> & { activo?: boolean }): Promise<Plan> {
    return pedir(http.patch(`/admin/planes/${id}`, cambios));
  },

  suscripciones(filtro: FiltroDeSuscripciones = {}): Promise<Suscripcion[]> {
    return pedir(http.get('/suscripciones', { params: soloLoQueTiene(filtro) }));
  },

  suscripcion(id: string): Promise<SuscripcionDetallada> {
    return pedir(http.get(`/suscripciones/${id}`));
  },

  productos(): Promise<Producto[]> {
    return pedir(http.get('/admin/productos'));
  },

  crearProducto(datos: DatosDeProducto): Promise<Producto> {
    return pedir(http.post('/admin/productos', datos));
  },

  actualizarProducto(
    id: string,
    cambios: Partial<DatosDeProducto> & { activo?: boolean },
  ): Promise<Producto> {
    return pedir(http.patch(`/admin/productos/${id}`, cambios));
  },

  zonas(): Promise<string[]> {
    return pedir(http.get('/zonas-cobertura', { sinSesion: true }));
  },

  agregarZona(ciudad: string): Promise<string[]> {
    return pedir(http.post('/admin/zonas-cobertura', { ciudad }));
  },

  quitarZona(ciudad: string): Promise<string[]> {
    return pedir(http.delete(`/admin/zonas-cobertura/${encodeURIComponent(ciudad)}`));
  },

  generarCiclo(hasta?: string): Promise<ResultadoDeCiclo> {
    return pedir(http.post('/admin/ciclos', hasta ? { hasta } : {}));
  },

  cajasPorArmar(fecha: string): Promise<ReporteDeCajas> {
    return pedir(http.get('/admin/reportes/cajas-por-armar', { params: { fecha } }));
  },

  entregas(filtro: FiltroDeEntregas = {}): Promise<Entrega[]> {
    return pedir(http.get('/entregas', { params: soloLoQueTiene(filtro) }));
  },

  entrega(id: string): Promise<Entrega> {
    return pedir(http.get(`/entregas/${id}`));
  },

  armarEntrega(id: string): Promise<Entrega> {
    return pedir(http.post(`/entregas/${id}/armados`, {}));
  },

  enviarEntrega(id: string): Promise<Entrega> {
    return pedir(http.post(`/entregas/${id}/envios`, {}));
  },

  recibirEntrega(id: string): Promise<Entrega> {
    return pedir(http.post(`/entregas/${id}/recepciones`, {}));
  },

  armarPorFecha(fecha: string): Promise<ResultadoPorFecha> {
    return pedir(http.post('/armados', { fecha }));
  },

  enviarPorFecha(fecha: string): Promise<ResultadoPorFecha> {
    return pedir(http.post('/envios', { fecha }));
  },

  cobros(filtro: FiltroDeCobros = {}): Promise<Cobro[]> {
    return pedir(http.get('/cobros', { params: soloLoQueTiene(filtro) }));
  },

  registrarCobro(id: string, estado: 'COBRADO' | 'FALLIDO', motivoFallo?: string): Promise<Cobro> {
    return pedir(http.patch(`/cobros/${id}`, soloLoQueTiene({ estado, motivoFallo })));
  },

  cambiosDePlan(estado?: EstadoCambioDePlan): Promise<CambioDePlan[]> {
    return pedir(http.get('/admin/cambios-de-plan', { params: soloLoQueTiene({ estado }) }));
  },

  resolverCambioDePlan(
    id: string,
    estado: 'CONFIRMADO' | 'RECHAZADO',
    cicloAplica?: number,
  ): Promise<CambioDePlan> {
    return pedir(http.patch(`/admin/cambios-de-plan/${id}`, soloLoQueTiene({ estado, cicloAplica })));
  },
};
