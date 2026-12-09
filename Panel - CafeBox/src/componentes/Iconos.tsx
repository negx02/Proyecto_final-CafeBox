import type { ReactNode } from 'react';

type PropsDeIcono = { className?: string };

function Base({ className = 'h-4 w-4', children }: PropsDeIcono & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export function IconoTablero({ className }: PropsDeIcono) {
  return (
    <Base className={className}>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="4.5" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="11" width="7" height="9.5" rx="1.5" />
    </Base>
  );
}

export function IconoPlanes({ className }: PropsDeIcono) {
  return (
    <Base className={className}>
      <path d="M3 8.5 12 4l9 4.5v7L12 20l-9-4.5z" />
      <path d="M3 8.5 12 13l9-4.5M12 13v7" />
    </Base>
  );
}

export function IconoProductos({ className }: PropsDeIcono) {
  return (
    <Base className={className}>
      <path d="M6 7h12l-1 13H7z" />
      <path d="M9 7V5.5a3 3 0 0 1 6 0V7" />
    </Base>
  );
}

export function IconoMapa({ className }: PropsDeIcono) {
  return (
    <Base className={className}>
      <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </Base>
  );
}

export function IconoEngrane({ className }: PropsDeIcono) {
  return (
    <Base className={className}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2.5v3M12 18.5v3M21.5 12h-3M5.5 12h-3M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1M18.7 18.7l-2.1-2.1M7.4 7.4 5.3 5.3" />
    </Base>
  );
}

export function IconoCamion({ className }: PropsDeIcono) {
  return (
    <Base className={className}>
      <path d="M3 7h10v9H3z" />
      <path d="M13 10h4l3 3v3h-7z" />
      <circle cx="7" cy="18" r="1.7" />
      <circle cx="17" cy="18" r="1.7" />
    </Base>
  );
}

export function IconoDinero({ className }: PropsDeIcono) {
  return (
    <Base className={className}>
      <rect x="2.5" y="6" width="19" height="12" rx="2.5" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M6 12h.01M18 12h.01" />
    </Base>
  );
}

export function IconoIntercambio({ className }: PropsDeIcono) {
  return (
    <Base className={className}>
      <path d="M4 8h13l-3-3M20 16H7l3 3" />
    </Base>
  );
}

export function IconoPersonas({ className }: PropsDeIcono) {
  return (
    <Base className={className}>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 19.5a5.5 5.5 0 0 1 11 0" />
      <path d="M16 5.6a3.2 3.2 0 0 1 0 6.3M17.5 14.5a5.5 5.5 0 0 1 3 5" />
    </Base>
  );
}

export function IconoSalir({ className }: PropsDeIcono) {
  return (
    <Base className={className}>
      <path d="M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14" />
      <path d="M10 8 6 12l4 4M6 12h10" />
    </Base>
  );
}

export function IconoMenu({ className }: PropsDeIcono) {
  return (
    <Base className={className}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </Base>
  );
}

export function IconoCerrar({ className }: PropsDeIcono) {
  return (
    <Base className={className}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Base>
  );
}

export function IconoTaza({ className }: PropsDeIcono) {
  return (
    <Base className={className}>
      <path d="M4 9h12v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" />
      <path d="M16 10h2.5a2.5 2.5 0 0 1 0 5H16" />
    </Base>
  );
}
