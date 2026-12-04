import { Link } from 'react-router-dom';

import { IconoCaja, IconoPausa, IconoRecibo, IconoRepetir } from '../../componentes/Iconos';
import { BandaDeGranos, IlustracionPortada } from '../../componentes/Ilustraciones';
import { Boton, Tarjeta } from '../../componentes/ui';
import { useSesion } from '../../sesion/ContextoSesion';

const PROMESAS = [
  {
    icono: <IconoCaja />,
    titulo: 'Llega sola',
    texto: 'Te inscribes una vez y tu café llega cada semana, cada quince días o cada mes.',
  },
  {
    icono: <IconoPausa />,
    titulo: 'Pausas cuando quieras',
    texto: '¿Te vas de viaje? Pausas y no te llega ni se te cobra. ¿Esta semana no? Te la saltas.',
  },
  {
    icono: <IconoRepetir />,
    titulo: 'Cambias de plan',
    texto: 'Si tomas más café del que pensabas, cambias de plan y te decimos desde cuándo aplica.',
  },
  {
    icono: <IconoRecibo />,
    titulo: 'Pagas lo que recibes',
    texto: 'Sólo se cobran los ciclos que sí se entregan. Sin plazo forzoso.',
  },
];

export function PantallaInicio() {
  const { estado, cliente } = useSesion();
  const dentro = estado === 'dentro';

  return (
    <>
      <section className="grid items-center gap-10 py-6 sm:py-10 lg:grid-cols-2 lg:gap-12">
        <div className="text-center lg:text-left">
          <p className="text-xs uppercase tracking-[0.2em] text-cafe-500">
            Café de especialidad · Guaymas
          </p>
          <h1 className="mt-4 font-serif text-3xl leading-tight text-cafe-900 sm:text-5xl">
            Tu café recién tostado, en tu puerta, sin volver a pedirlo
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-cafe-600 lg:mx-0">
            {dentro
              ? `Qué gusto verte otra vez${cliente?.nombre ? `, ${cliente.nombre.split(' ')[0]}` : ''}. Aquí administras tus entregas.`
              : 'Elige cada cuánto lo quieres, y nosotros nos encargamos del resto. Pausa, salta una entrega o cambia de plan cuando quieras.'}
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
            {dentro ? (
              <>
                <Link to="/suscripciones">
                  <Boton>Mis suscripciones</Boton>
                </Link>
                <Link to="/entregas">
                  <Boton variante="secundario">Ver mis entregas</Boton>
                </Link>
              </>
            ) : (
              <>
                <Link to="/planes">
                  <Boton>Ver los planes</Boton>
                </Link>
                <Link to="/registrarse">
                  <Boton variante="secundario">Crear mi cuenta</Boton>
                </Link>
              </>
            )}
          </div>
        </div>

        <IlustracionPortada className="mx-auto w-full max-w-md" />
      </section>

      <BandaDeGranos className="mx-auto my-2 h-8 w-full max-w-xl opacity-70" />

      <section className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PROMESAS.map((promesa) => (
          <Tarjeta key={promesa.titulo} className="p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cafe-100 text-cafe-700">
              {promesa.icono}
            </span>
            <h2 className="mt-3 font-serif text-lg text-cafe-900">{promesa.titulo}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-cafe-600">{promesa.texto}</p>
          </Tarjeta>
        ))}
      </section>
    </>
  );
}
