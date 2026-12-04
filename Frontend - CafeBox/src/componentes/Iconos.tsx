import type { ReactNode } from 'react';

type PropsDeIcono = {
  className?: string;
};

function Base({
  className = 'h-6 w-6',
  children,
}: PropsDeIcono & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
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

export function IconoTaza({ className }: PropsDeIcono) {
  return (
    <Base className={className}>
      <path d="M4 9h12v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" />
      <path d="M16 10h2.5a2.5 2.5 0 0 1 0 5H16" />
      <path d="M7.5 3c-.6.9-.6 1.6 0 2.5" />
      <path d="M11 3c-.6.9-.6 1.6 0 2.5" />
    </Base>
  );
}

export function IconoGrano({ className }: PropsDeIcono) {
  return (
    <Base className={className}>
      <ellipse cx="12" cy="12" rx="6" ry="9" transform="rotate(35 12 12)" />
      <path d="M8.2 16.4c1.6-2.6 4-5.2 7.6-8" />
    </Base>
  );
}

export function IconoCaja({ className }: PropsDeIcono) {
  return (
    <Base className={className}>
      <path d="M3 8.5 12 4l9 4.5v7L12 20l-9-4.5z" />
      <path d="M3 8.5 12 13l9-4.5" />
      <path d="M12 13v7" />
    </Base>
  );
}

export function IconoPausa({ className }: PropsDeIcono) {
  return (
    <Base className={className}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M10 9.5v5M14 9.5v5" />
    </Base>
  );
}

export function IconoRepetir({ className }: PropsDeIcono) {
  return (
    <Base className={className}>
      <path d="M4 10a8 8 0 0 1 13.2-4.5L20 8" />
      <path d="M20 4v4h-4" />
      <path d="M20 14a8 8 0 0 1-13.2 4.5L4 16" />
      <path d="M4 20v-4h4" />
    </Base>
  );
}

export function IconoRecibo({ className }: PropsDeIcono) {
  return (
    <Base className={className}>
      <path d="M6 3h12v18l-2.5-1.5L13 21l-2.5-1.5L8 21l-2-1.5z" />
      <path d="M9 8h6M9 12h6" />
    </Base>
  );
}

export function IconoCalendario({ className }: PropsDeIcono) {
  return (
    <Base className={className}>
      <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
      <path d="M8 14h3" />
    </Base>
  );
}

export function IconoBuzon({ className }: PropsDeIcono) {
  return (
    <Base className={className}>
      <path d="M3.5 12.5 6 6h12l2.5 6.5V18a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18z" />
      <path d="M3.5 12.5H9l1 2.5h4l1-2.5h5.5" />
    </Base>
  );
}

export function IconoCandado({ className }: PropsDeIcono) {
  return (
    <Base className={className}>
      <rect x="4.5" y="10.5" width="15" height="9.5" rx="2.5" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
      <path d="M12 14.5v2" />
    </Base>
  );
}

export function IconoLupa({ className }: PropsDeIcono) {
  return (
    <Base className={className}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
    </Base>
  );
}

export function IconoPalomita({ className }: PropsDeIcono) {
  return (
    <Base className={className}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </Base>
  );
}

export function IconoEnchufe({ className }: PropsDeIcono) {
  return (
    <Base className={className}>
      <path d="M9 3v6M15 3v6" />
      <path d="M6 9h12v2a6 6 0 0 1-6 6 6 6 0 0 1-6-6z" />
      <path d="M12 17v4" />
    </Base>
  );
}

export function IconoAlerta({ className }: PropsDeIcono) {
  return (
    <Base className={className}>
      <path d="M12 4.5 21 19.5H3z" />
      <path d="M12 10v4M12 16.8v.2" />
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

export function IconoCamion({ className }: PropsDeIcono) {
  return (
    <Base className={className}>
      <path d="M3 7h10v9H3z" />
      <path d="M13 10h4l3 3v3h-7z" />
      <circle cx="7" cy="18" r="1.8" />
      <circle cx="17" cy="18" r="1.8" />
    </Base>
  );
}

export function IconoTarjeta({ className }: PropsDeIcono) {
  return (
    <Base className={className}>
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <path d="M3 10h18M6.5 14.5h3" />
    </Base>
  );
}
