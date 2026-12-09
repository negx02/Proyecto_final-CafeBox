import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';

import { useSesion } from '../sesion/ContextoSesion';
import {
  IconoCamion,
  IconoCerrar,
  IconoDinero,
  IconoEngrane,
  IconoIntercambio,
  IconoMapa,
  IconoMenu,
  IconoPersonas,
  IconoPlanes,
  IconoProductos,
  IconoSalir,
  IconoTablero,
  IconoTaza,
} from './Iconos';
import { Boton } from './ui';

interface Entrada {
  a: string;
  texto: string;
  icono: ReactNode;
  grupo: 'Negocio' | 'Catálogo' | 'Operación';
}

const ENTRADAS: Entrada[] = [
  { a: '/', texto: 'Tablero', icono: <IconoTablero />, grupo: 'Negocio' },
  { a: '/suscripciones', texto: 'Suscripciones', icono: <IconoPersonas />, grupo: 'Negocio' },
  { a: '/planes', texto: 'Planes', icono: <IconoPlanes />, grupo: 'Catálogo' },
  { a: '/productos', texto: 'Productos', icono: <IconoProductos />, grupo: 'Catálogo' },
  { a: '/cobertura', texto: 'Cobertura', icono: <IconoMapa />, grupo: 'Catálogo' },
  { a: '/operacion', texto: 'Generar ciclo', icono: <IconoEngrane />, grupo: 'Operación' },
  { a: '/entregas', texto: 'Entregas', icono: <IconoCamion />, grupo: 'Operación' },
  { a: '/cobros', texto: 'Cobros', icono: <IconoDinero />, grupo: 'Operación' },
  { a: '/cambios-de-plan', texto: 'Cambios de plan', icono: <IconoIntercambio />, grupo: 'Operación' },
];

const GRUPOS: Entrada['grupo'][] = ['Negocio', 'Catálogo', 'Operación'];

function Navegacion({ alNavegar }: { alNavegar?: () => void }) {
  return (
    <nav className="space-y-5" aria-label="Secciones del panel">
      {GRUPOS.map((grupo) => (
        <div key={grupo}>
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-tinta-400">
            {grupo}
          </p>
          <ul className="mt-1.5 space-y-0.5">
            {ENTRADAS.filter((entrada) => entrada.grupo === grupo).map((entrada) => (
              <li key={entrada.a}>
                <NavLink
                  to={entrada.a}
                  end={entrada.a === '/'}
                  onClick={alNavegar}
                  className={({ isActive }) =>
                    [
                      'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors',
                      isActive
                        ? 'bg-tinta-800 font-medium text-tinta-50'
                        : 'text-tinta-700 hover:bg-tinta-200',
                    ].join(' ')
                  }
                >
                  {entrada.icono}
                  {entrada.texto}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function Disposicion({ children }: { children: ReactNode }) {
  const { usuario, cerrarSesion, aviso, descartarAviso } = useSesion();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const ubicacion = useLocation();

  useEffect(() => {
    setMenuAbierto(false);
  }, [ubicacion.pathname]);

  return (
    <div className="min-h-screen lg:flex">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-tinta-900 focus:px-3 focus:py-2 focus:text-sm focus:text-tinta-50"
      >
        Ir al contenido
      </a>

      <header className="flex items-center justify-between border-b border-tinta-200 bg-white px-4 py-3 lg:hidden">
        <span className="flex items-center gap-2 font-semibold text-tinta-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-tinta-800 text-tinta-50">
            <IconoTaza className="h-4 w-4" />
          </span>
          CafeBox
        </span>
        <button
          type="button"
          onClick={() => setMenuAbierto((abierto) => !abierto)}
          aria-expanded={menuAbierto}
          aria-label="Abrir menú"
          className="rounded-lg border border-tinta-300 p-2 text-tinta-700"
        >
          {menuAbierto ? <IconoCerrar className="h-5 w-5" /> : <IconoMenu className="h-5 w-5" />}
        </button>
      </header>

      {menuAbierto ? (
        <div className="border-b border-tinta-200 bg-white px-3 py-4 lg:hidden">
          <Navegacion alNavegar={() => setMenuAbierto(false)} />
          <div className="mt-4 border-t border-tinta-200 pt-3">
            <Boton variante="secundario" pequeno anchoCompleto onClick={cerrarSesion}>
              <IconoSalir className="h-4 w-4" />
              Cerrar sesión
            </Boton>
          </div>
        </div>
      ) : null}

      <aside className="hidden w-60 shrink-0 border-r border-tinta-200 bg-white lg:flex lg:flex-col">
        <div className="flex items-center gap-2.5 px-4 py-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-tinta-800 text-tinta-50">
            <IconoTaza className="h-5 w-5" />
          </span>
          <span className="leading-tight">
            <span className="block font-semibold text-tinta-900">CafeBox</span>
            <span className="block text-[11px] text-tinta-500">panel administrativo</span>
          </span>
        </div>

        <div className="flex-1 overflow-y-auto px-3 pb-4">
          <Navegacion />
        </div>

        <div className="border-t border-tinta-200 p-3">
          <p className="truncate px-1 text-xs text-tinta-500" title={usuario?.correo}>
            {usuario?.correo}
          </p>
          <p className="px-1 text-[11px] uppercase tracking-wide text-tinta-400">
            {usuario?.rol === 'ADMIN' ? 'Administrador' : usuario?.rol}
          </p>
          <Boton variante="secundario" pequeno anchoCompleto className="mt-2" onClick={cerrarSesion}>
            <IconoSalir className="h-4 w-4" />
            Cerrar sesión
          </Boton>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        {aviso ? (
          <div className="flex items-start justify-between gap-3 border-b border-ambar-200 bg-ambar-50 px-4 py-2.5">
            <p className="text-sm text-ambar-900">{aviso}</p>
            <button
              type="button"
              onClick={descartarAviso}
              className="shrink-0 rounded-lg p-1 text-ambar-800 hover:bg-ambar-100"
              aria-label="Descartar aviso"
            >
              <IconoCerrar className="h-4 w-4" />
            </button>
          </div>
        ) : null}

        <main id="contenido" className="mx-auto max-w-6xl px-4 py-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
