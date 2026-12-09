export type Frecuencia = 'SEMANAL' | 'QUINCENAL' | 'MENSUAL';

export type EstadoSuscripcion = 'ACTIVA' | 'PAUSADA' | 'SUSPENDIDA' | 'CANCELADA';

export type EstadoEntrega = 'PROGRAMADA' | 'SALTADA' | 'ARMADA' | 'ENVIADA' | 'ENTREGADA';

export type EstadoCobro = 'PENDIENTE' | 'COBRADO' | 'FALLIDO' | 'CANCELADO';

export type EstadoCambioDePlan = 'SOLICITADO' | 'CONFIRMADO' | 'RECHAZADO';

export type Rol = 'ADMIN' | 'CLIENTE';

export interface Usuario {
  id: string;
  correo: string;
  rol: Rol;
  clienteId: string | null;
  creadoEn: string;
}

export interface Cliente {
  id: string;
  nombre: string;
  ciudad: string;
  direccion: string | null;
  telefono: string | null;
}

export interface Sesion {
  credencial: string;
  expiraEn: string;
  usuario: Usuario;
  cliente: Cliente | null;
}

export interface Producto {
  id: string;
  nombre: string;
  origen: string;
  gramaje: number;
  precioUnitario: number;
  stockDisponible: number;
  activo: boolean;
}

export interface Plan {
  id: string;
  nombre: string;
  descripcion: string;
  productoId: string;
  bolsasPorEntrega: number;
  precioCiclo: number;
  frecuencia: Frecuencia;
  activo: boolean;
  retiradoEn: string | null;
  producto: {
    id: string;
    nombre: string;
    origen: string;
    gramaje: number;
    stockDisponible: number;
  };
}

export interface DatosDePlan {
  nombre: string;
  descripcion: string;
  productoId: string;
  bolsasPorEntrega: number;
  precioCiclo: number;
  frecuencia: Frecuencia;
}

export interface DatosDeProducto {
  nombre: string;
  origen: string;
  gramaje: number;
  precioUnitario: number;
  stockDisponible?: number;
}

export interface Entrega {
  id: string;
  suscripcionId: string;
  planId: string;
  ciclo: number;
  fechaProgramada: string;
  estado: EstadoEntrega;
  bolsas: number;
  motivoSalto: string | null;
  armadaEn: string | null;
  enviadaEn: string | null;
  entregadaEn: string | null;
  entregadaLatitud: number | null;
  entregadaLongitud: number | null;
  entregadaPrecision: number | null;
  plan: { id: string; nombre: string; frecuencia: Frecuencia } | null;
  ciudad: string | null;
  direccionEntrega: string | null;
  cobro: { id: string; estado: EstadoCobro; monto: number } | null;
}

export interface Cobro {
  id: string;
  suscripcionId: string;
  entregaId: string | null;
  ciclo: number;
  monto: number;
  estado: EstadoCobro;
  fecha: string;
  motivoFallo: string | null;
  plan: { id: string; nombre: string } | null;
  entrega: { id: string; fechaProgramada: string; estado: EstadoEntrega } | null;
}

export interface CambioDePlan {
  id: string;
  suscripcionId: string;
  planAnteriorId: string;
  planNuevoId: string;
  cicloAplica: number;
  estado: EstadoCambioDePlan;
  solicitadoEn: string;
  resueltoEn: string | null;
  planAnterior: string | null;
  planNuevo: string | null;
  cliente: { id: string; nombre: string } | null;
  cicloActual: number | null;
}

export interface RenglonDeCajas {
  planId: string;
  plan: string;
  producto: string | null;
  cajas: number;
  bolsas: number;
  stockDisponible: number | null;
}

export interface ReporteDeCajas {
  fecha: string;
  renglones: RenglonDeCajas[];
  totalCajas: number;
  totalBolsas: number;
}

export interface ResumenDelTablero {
  periodo: { desde: string; hasta: string };
  suscriptores: {
    activos: number;
    pausados: number;
    suspendidos: number;
    cancelados: number;
    canceladosEnPeriodo: number;
  };
  porPlan: {
    planId: string;
    plan: string;
    precioCiclo: number;
    frecuencia: Frecuencia;
    activas: number;
    pausadas: number;
    suspendidas: number;
    canceladas: number;
  }[];
  dinero: {
    cobradoEnPeriodo: number;
    ingresoRecurrenteMensual: number;
  };
  entregas: {
    pendientesDeArmar: number;
    armadas: number;
    enviadas: number;
  };
}

export interface ResultadoDeCiclo {
  cicloGenerado: number | null;
  generadas: number;
  saltadasPorPausa: number;
  saltadasPorPeticion: number;
  yaExistian: number;
  sinStock: { suscripcionId: string; motivo?: string }[];
  omitidas: { suscripcionId: string; motivo: string }[];
  detalle: { suscripcionId: string; resultado: string }[];
}

export interface ResultadoPorFecha {
  fecha: string;
  nuevoEstado: EstadoEntrega;
  avanzadas: number;
  rechazadas: { id: string; motivo: string }[];
}

export interface FiltroDeEntregas {
  fecha?: string;
  desde?: string;
  hasta?: string;
  ciudad?: string;
  planId?: string;
  estado?: EstadoEntrega;
}

export interface FiltroDeCobros {
  estado?: EstadoCobro;
  desde?: string;
  hasta?: string;
}

export interface EntregaCruda {
  id: string;
  suscripcionId: string;
  planId: string;
  ciclo: number;
  fechaProgramada: string;
  estado: EstadoEntrega;
  bolsas: number;
  motivoSalto: string | null;
  armadaEn: string | null;
  enviadaEn: string | null;
  entregadaEn: string | null;
  entregadaLatitud: number | null;
  entregadaLongitud: number | null;
  entregadaPrecision: number | null;
}

export interface CobroCrudo {
  id: string;
  suscripcionId: string;
  entregaId: string | null;
  ciclo: number;
  monto: number;
  estado: EstadoCobro;
  fecha: string;
  motivoFallo: string | null;
}

export interface CambioDePlanCrudo {
  id: string;
  suscripcionId: string;
  planAnteriorId: string;
  planNuevoId: string;
  cicloAplica: number;
  estado: EstadoCambioDePlan;
  solicitadoEn: string;
  resueltoEn: string | null;
}

export interface Pausa {
  id: string;
  suscripcionId: string;
  desde: string;
  hasta: string;
}

export interface Suscripcion {
  id: string;
  clienteId: string;
  planId: string;
  estado: EstadoSuscripcion;
  fechaInicio: string;
  diaEntregaPreferido: number;
  direccionEntrega: string;
  ciudad: string;
  ciclosGenerados: number;
  pausadaDesde: string | null;
  pausadaHasta: string | null;
  canceladaEn: string | null;
  omisionesConsecutivas: number;
  creadoEn: string;
  plan: {
    id: string;
    nombre: string;
    precioCiclo: number;
    frecuencia: Frecuencia;
    bolsasPorEntrega: number;
  } | null;
  cliente: { id: string; nombre: string; ciudad: string } | null;
  proximaEntrega: {
    id: string;
    ciclo: number;
    fechaProgramada: string;
    estado: EstadoEntrega;
  } | null;
}

export interface SuscripcionDetallada extends Suscripcion {
  entregas: EntregaCruda[];
  cobros: CobroCrudo[];
  cambiosDePlan: CambioDePlanCrudo[];
  pausas: Pausa[];
}

export interface FiltroDeSuscripciones {
  planId?: string;
  estado?: EstadoSuscripcion;
  clienteId?: string;
}
