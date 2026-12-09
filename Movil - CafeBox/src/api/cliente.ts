import axios, { AxiosError, type AxiosInstance, type AxiosResponse } from 'axios';

import { ErrorDeRed, ErrorDelServicio } from './errores';
import type { Entrega, FiltroDeEntregas, Sesion, Ubicacion, Usuario } from './tipos';

declare module 'axios' {
  export interface AxiosRequestConfig {
    sinSesion?: boolean;
  }
}

const LLAVE_SERVICIO = 'cafebox.movil.servicio';
const LLAVE_CREDENCIAL = 'cafebox.movil.credencial';

const DIRECCION_POR_OMISION = import.meta.env.VITE_DIRECCION_SERVICIO ?? '';

function leerGuardado(llave: string): string | null {
  try {
    return window.localStorage.getItem(llave);
  } catch {
    return null;
  }
}

function guardar(llave: string, valor: string | null): void {
  try {
    if (valor) window.localStorage.setItem(llave, valor);
    else window.localStorage.removeItem(llave);
  } catch {
    return;
  }
}

let direccionActual = (leerGuardado(LLAVE_SERVICIO) ?? DIRECCION_POR_OMISION).replace(/\/$/, '');
let credencialActual: string | null = leerGuardado(LLAVE_CREDENCIAL);
let avisarCredencialInvalida: (() => void) | null = null;

export function direccionDelServicio(): string {
  return direccionActual;
}

export function guardarDireccionDelServicio(direccion: string): void {
  direccionActual = direccion.trim().replace(/\/$/, '');
  guardar(LLAVE_SERVICIO, direccionActual || null);
  http.defaults.baseURL = direccionActual;
}

export function credencialGuardada(): string | null {
  return credencialActual;
}

export function guardarCredencial(credencial: string | null): void {
  credencialActual = credencial;
  guardar(LLAVE_CREDENCIAL, credencial);
}

export function alPerderLaSesion(accion: () => void): void {
  avisarCredencialInvalida = accion;
}

const http: AxiosInstance = axios.create({
  baseURL: direccionActual,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

http.interceptors.request.use((config) => {
  if (!config.baseURL) {
    throw new ErrorDeRed(
      'Todavía no has configurado la dirección del servicio. Ábrela en Ajustes y escríbela.',
    );
  }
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
    if (falla instanceof ErrorDeRed) throw falla;

    if (!falla.response) {
      const agotado = falla.code === 'ECONNABORTED';
      throw new ErrorDeRed(
        agotado
          ? 'El servicio tardó demasiado en responder. Revisa tu señal e inténtalo otra vez.'
          : 'No se pudo contactar el servicio. Revisa que esté encendido y que la dirección de Ajustes sea la correcta.',
      );
    }

    const { status, data } = falla.response;
    const cuerpo = data as
      | {
          ok?: boolean;
          error?: {
            codigo?: string;
            mensaje?: string;
            campos?: { campo: string; mensaje: string }[];
            detalle?: unknown;
          };
        }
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
  salud(): Promise<{ servicio: string; hoy: string }> {
    return pedir(http.get('/salud', { sinSesion: true }));
  },

  iniciarSesion(correo: string, contrasena: string): Promise<Sesion> {
    return pedir(http.post<Sesion>('/sesiones', { correo, contrasena }, { sinSesion: true }));
  },

  perfil(): Promise<{ usuario: Usuario }> {
    return pedir(http.get('/perfil'));
  },

  entregas(filtro: FiltroDeEntregas = {}): Promise<Entrega[]> {
    return pedir(http.get('/entregas', { params: soloLoQueTiene(filtro) }));
  },

  entrega(id: string): Promise<Entrega> {
    return pedir(http.get(`/entregas/${id}`));
  },

  armar(id: string): Promise<Entrega> {
    return pedir(http.post(`/entregas/${id}/armados`, {}));
  },

  enviar(id: string): Promise<Entrega> {
    return pedir(http.post(`/entregas/${id}/envios`, {}));
  },

  entregar(id: string, ubicacion?: Ubicacion): Promise<Entrega> {
    return pedir(http.post(`/entregas/${id}/recepciones`, ubicacion ?? {}));
  },
};
