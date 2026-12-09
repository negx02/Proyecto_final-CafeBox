export type EstadoEntrega = 'PROGRAMADA' | 'SALTADA' | 'ARMADA' | 'ENVIADA' | 'ENTREGADA';

export type EstadoCobro = 'PENDIENTE' | 'COBRADO' | 'FALLIDO' | 'CANCELADO';

export type Rol = 'ADMIN' | 'CLIENTE';

export interface Usuario {
  id: string;
  correo: string;
  rol: Rol;
  clienteId: string | null;
}

export interface Sesion {
  credencial: string;
  expiraEn: string;
  usuario: Usuario;
}

export interface Entrega {
  id: string;
  suscripcionId: string;
  ciclo: number;
  fechaProgramada: string;
  estado: EstadoEntrega;
  bolsas: number;
  armadaEn: string | null;
  enviadaEn: string | null;
  entregadaEn: string | null;
  entregadaLatitud: number | null;
  entregadaLongitud: number | null;
  entregadaPrecision: number | null;
  plan: { id: string; nombre: string } | null;
  ciudad: string | null;
  direccionEntrega: string | null;
  cobro: { id: string; estado: EstadoCobro; monto: number } | null;
}

export interface FiltroDeEntregas {
  fecha?: string;
  estado?: EstadoEntrega;
  ciudad?: string;
}

export interface Ubicacion {
  latitud: number;
  longitud: number;
  precision?: number;
}
