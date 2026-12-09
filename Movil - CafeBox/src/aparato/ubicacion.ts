import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';

import type { Ubicacion } from '../api/tipos';

export type ResultadoDeUbicacion =
  | { tipo: 'obtenida'; ubicacion: Ubicacion }
  | { tipo: 'sin-permiso'; motivo: string }
  | { tipo: 'no-disponible'; motivo: string }
  | { tipo: 'fallo'; motivo: string };

export function elAparatoTieneUbicacion(): boolean {
  if (Capacitor.isNativePlatform()) return true;
  return typeof navigator !== 'undefined' && 'geolocation' in navigator;
}

function pareceNegadoPorElUsuario(falla: unknown): boolean {
  const codigo = (falla as { code?: number } | null)?.code;
  if (codigo === 1) return true;
  const mensaje = String((falla as { message?: string } | null)?.message ?? '').toLowerCase();
  return (
    mensaje.includes('denied') ||
    mensaje.includes('denegad') ||
    mensaje.includes('not authorized') ||
    mensaje.includes('permission')
  );
}

async function asegurarPermiso(): Promise<'concedido' | 'negado' | 'desconocido'> {
  try {
    const actual = await Geolocation.checkPermissions();
    if (actual.location === 'granted' || actual.coarseLocation === 'granted') return 'concedido';
    if (actual.location === 'denied') return 'negado';

    const pedido = await Geolocation.requestPermissions();
    if (pedido.location === 'granted' || pedido.coarseLocation === 'granted') return 'concedido';
    return 'negado';
  } catch {
    return 'desconocido';
  }
}

export async function pedirUbicacion(): Promise<ResultadoDeUbicacion> {
  if (!elAparatoTieneUbicacion()) {
    return {
      tipo: 'no-disponible',
      motivo: 'Este aparato no tiene forma de dar su ubicación.',
    };
  }

  const permiso = await asegurarPermiso();

  if (permiso === 'negado') {
    return {
      tipo: 'sin-permiso',
      motivo:
        'No diste permiso de ubicación. Puedes darlo en los ajustes del teléfono, o registrar la entrega sin ubicación.',
    };
  }

  try {
    const posicion = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 12000,
      maximumAge: 30000,
    });

    const { latitude, longitude, accuracy } = posicion.coords;

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      return {
        tipo: 'fallo',
        motivo: 'El aparato devolvió una ubicación que no se entiende.',
      };
    }

    return {
      tipo: 'obtenida',
      ubicacion: {
        latitud: Number(latitude.toFixed(6)),
        longitud: Number(longitude.toFixed(6)),
        precision: Number.isFinite(accuracy) ? Math.round(accuracy) : undefined,
      },
    };
  } catch (falla) {
    if (pareceNegadoPorElUsuario(falla)) {
      return {
        tipo: 'sin-permiso',
        motivo:
          'No diste permiso de ubicación. Puedes darlo en los ajustes del teléfono, o registrar la entrega sin ubicación.',
      };
    }

    return {
      tipo: 'fallo',
      motivo:
        'No se pudo leer la ubicación. Puede ser que el GPS esté apagado o que no haya señal suficiente.',
    };
  }
}
