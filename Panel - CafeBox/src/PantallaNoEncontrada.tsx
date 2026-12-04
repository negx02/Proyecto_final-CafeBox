import { Link } from 'react-router-dom';

import { Boton } from './componentes/ui';

export function NoEncontrado({
  titulo,
  motivo,
  enlace,
}: {
  titulo: string;
  motivo: string;
  enlace: { a: string; texto: string };
}) {
  return (
    <div className="mx-auto max-w-md py-12 text-center">
      <h1 className="text-lg font-semibold text-tinta-900">{titulo}</h1>
      <p className="mt-2 text-sm leading-relaxed text-tinta-600">{motivo}</p>
      <div className="mt-6 flex justify-center">
        <Link to={enlace.a}>
          <Boton>{enlace.texto}</Boton>
        </Link>
      </div>
    </div>
  );
}

export function PantallaNoEncontrada() {
  return (
    <NoEncontrado
      titulo="Esta pantalla no existe"
      motivo="Puede que el enlace esté mal escrito o que la sección se haya movido."
      enlace={{ a: '/', texto: 'Ir al tablero' }}
    />
  );
}
