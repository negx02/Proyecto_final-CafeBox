import type {
  EstadoCambioDePlan,
  EstadoCobro,
  EstadoEntrega,
  EstadoSuscripcion,
  Frecuencia,
} from '../api/tipos';

const PESOS = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  minimumFractionDigits: 2,
});

export function dinero(cantidad: number): string {
  return PESOS.format(cantidad);
}

const MESES = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

export function fecha(texto: string | null): string {
  if (!texto) return '—';
  const [ano, mes, dia] = texto.slice(0, 10).split('-');
  if (!ano || !mes || !dia) return texto;
  return `${Number(dia)} ${MESES[Number(mes) - 1]} ${ano}`;
}

export function fechaCorta(texto: string | null): string {
  if (!texto) return '—';
  const [, mes, dia] = texto.slice(0, 10).split('-');
  if (!mes || !dia) return texto;
  return `${Number(dia)} ${MESES[Number(mes) - 1]}`;
}

export function hoyEnTexto(): string {
  const ahora = new Date();
  const mes = String(ahora.getMonth() + 1).padStart(2, '0');
  const dia = String(ahora.getDate()).padStart(2, '0');
  return `${ahora.getFullYear()}-${mes}-${dia}`;
}

export const TEXTO_FRECUENCIA: Record<Frecuencia, string> = {
  SEMANAL: 'Cada semana',
  QUINCENAL: 'Cada quince días',
  MENSUAL: 'Cada mes',
};

export const TEXTO_ESTADO_ENTREGA: Record<EstadoEntrega, string> = {
  PROGRAMADA: 'Programada',
  SALTADA: 'Saltada',
  ARMADA: 'Armada',
  ENVIADA: 'Enviada',
  ENTREGADA: 'Entregada',
};

export const TEXTO_ESTADO_COBRO: Record<EstadoCobro, string> = {
  PENDIENTE: 'Pendiente',
  COBRADO: 'Cobrado',
  FALLIDO: 'Fallido',
  CANCELADO: 'Cancelado',
};

export const TEXTO_ESTADO_SUSCRIPCION: Record<EstadoSuscripcion, string> = {
  ACTIVA: 'Activa',
  PAUSADA: 'Pausada',
  SUSPENDIDA: 'Suspendida',
  CANCELADA: 'Cancelada',
};

export const TEXTO_ESTADO_CAMBIO: Record<EstadoCambioDePlan, string> = {
  SOLICITADO: 'Pendiente de revisar',
  CONFIRMADO: 'Aprobado',
  RECHAZADO: 'Rechazado',
};

type Tono = 'neutro' | 'verde' | 'ambar' | 'rojo' | 'azul';

export const TONO_ENTREGA: Record<EstadoEntrega, Tono> = {
  PROGRAMADA: 'azul',
  SALTADA: 'neutro',
  ARMADA: 'ambar',
  ENVIADA: 'ambar',
  ENTREGADA: 'verde',
};

export const TONO_COBRO: Record<EstadoCobro, Tono> = {
  PENDIENTE: 'ambar',
  COBRADO: 'verde',
  FALLIDO: 'rojo',
  CANCELADO: 'neutro',
};

export const TONO_CAMBIO: Record<EstadoCambioDePlan, Tono> = {
  SOLICITADO: 'ambar',
  CONFIRMADO: 'verde',
  RECHAZADO: 'rojo',
};

export function identificadorCorto(id: string): string {
  return id.slice(0, 8);
}
