# CafeBox — Panel administrativo

La aplicación con la que el personal administra el negocio. Es la tercera
aplicación del proyecto: corre por su cuenta y consume el mismo servicio del
avance 2 que usa el portal del cliente.

React 18 · TypeScript · Vite · React Router · Tailwind CSS · axios

Corre en `http://localhost:5174`, en un puerto distinto al del portal para que
las dos puedan estar abiertas al mismo tiempo.

---

## Cómo levantarlo

El servicio del avance 2 tiene que estar corriendo primero.

```bash
npm install
npm run dev
```

Entra con una cuenta de administrador. La que deja el seed del backend es
`admin@cafebox.test` con la contraseña `Admin12345`.

## Cómo apuntarlo al servicio

La dirección del servicio sale de `VITE_DIRECCION_SERVICIO`, en `.env.local`:

```
VITE_DIRECCION_SERVICIO=http://localhost:3000
```

Copia `.env.example` a `.env.local` si no existe. Si el servicio corre en otro
puerto o en otra máquina, cambia esa línea y vuelve a arrancar: Vite lee las
variables al arrancar, no en caliente.

No hay valor por omisión escrito en el código. Si la variable falta, la
aplicación falla al arrancar con un mensaje que dice exactamente qué poner, en
vez de intentar `localhost` a escondidas y fallar más adelante sin explicación.

## Otros comandos

| Comando             | Qué hace                              |
| ------------------- | ------------------------------------- |
| `npm run build`     | Compila para producción en `dist/`.   |
| `npm run preview`   | Sirve lo compilado.                   |
| `npm run verificar` | Revisa los tipos de todo el proyecto. |

---

## Acceso y permisos

- Ninguna pantalla se ve sin sesión: todas pasan por `RutaProtegida`, que manda
  a `/ingresar` y regresa al destino después de entrar.
- La credencial se adjunta sola en cada petición, en el interceptor de
  `src/api/cliente.ts`. Ninguna pantalla se ocupa de eso.
- Si el servicio responde que la credencial ya no vale, el panel cierra la
  sesión y regresa al ingreso con un aviso de por qué.
- Al cerrar sesión el usuario sale de inmediato de la pantalla donde estaba: el
  estado de sesión cambia y `RutaProtegida` redirige en el mismo render, sin
  dejarlo viendo datos que ya no le corresponden.
- Una cuenta de cliente que entre aquí recibe una pantalla que se lo explica, no
  el panel. El rol se comprueba contra lo que dice el servicio.

**Esconder una opción no la protege.** El menú sólo muestra lo que le toca a cada
rol, pero eso es comodidad, no seguridad. Lo que protege es el control de acceso
del servicio: aunque alguien escriba la dirección a mano, el servicio responde
403 y el panel muestra el motivo.

## Los módulos

| Módulo          | Qué se hace ahí                                                                                                 |
| --------------- | --------------------------------------------------------------------------------------------------------------- |
| Tablero         | Suscriptores por estado, dinero cobrado en el periodo, ingreso recurrente y entregas detenidas.                 |
| Suscripciones   | Listado filtrable por plan, estado y cliente, y detalle con el historial de entregas, cobros y cambios de plan. |
| Planes          | Listado con búsqueda, detalle, alta, edición, retiro del catálogo y reactivación.                               |
| Productos       | Inventario con búsqueda y filtro de existencias, detalle, alta, edición, baja y reactivación.                   |
| Cobertura       | Ciudades donde se entrega: abrir y cerrar.                                                                      |
| Generar ciclo   | Genera las entregas y cobros del siguiente ciclo, y el reporte de cajas por armar de una fecha.                 |
| Entregas        | Listado filtrable por día, estado, plan y ciudad. Avanza una entrega o todas las de un día.                     |
| Cobros          | Listado por estado y periodo. Registra el resultado de cada cobro.                                              |
| Cambios de plan | Las solicitudes de los clientes: aprobar o rechazar.                                                            |

## Cómo se comportan las pantallas

- **Las cuatro situaciones** en toda pantalla que pide datos: cargando, con
  información, vacía y con error. Las resuelve el hook `useConsulta`, el mismo
  que usa el portal, así que no hay forma de olvidar una.
- **Después de guardar, el listado se actualiza solo.** Cada operación llama a
  `refrescarEnSilencio()`, que vuelve a pedir los datos sin parpadeo y sin que
  nadie tenga que recargar la página.
- **Validación por campo.** Un 400 del servicio trae el detalle por campo y cada
  mensaje aparece junto al campo que lo provocó, nunca como un aviso general.
  Los formularios además validan antes de enviar.
- **Aviso antes de salir de un formulario a medio llenar.** Si cierras un
  formulario con cambios sin guardar, el panel pregunta antes de descartarlos, y
  el navegador también avisa si intentas cerrar la pestaña.
- **Confirmación antes de lo que no se deshace.** Retirar un plan, dar de baja un
  producto, cerrar una ciudad, generar el ciclo y registrar un cobro: todas
  piden confirmación explícita y explican qué va a pasar.
- **Un identificador que no existe** muestra una pantalla de no encontrado con
  salida, no una pantalla rota.
- **Las reglas de negocio se muestran con su motivo.** Cuando el servicio
  responde 409, el panel muestra el mensaje que viene redactado en lenguaje del
  usuario y el código de la regla debajo, para que el operador entienda qué pasó
  sin preguntarle a nadie.

## Cómo está organizado

```
src/
├── api/
│   ├── cliente.ts
│   ├── consulta.ts
│   ├── errores.ts
│   └── tipos.ts
├── sesion/
│   ├── ContextoSesion.tsx
│   ├── RutaProtegida.tsx
│   └── PantallaIngreso.tsx
├── componentes/
│   ├── Disposicion.tsx
│   ├── Estados.tsx
│   ├── Tabla.tsx
│   ├── formulario.tsx
│   ├── Iconos.tsx
│   ├── ui.tsx
│   └── formato.ts
├── modulos/
│   ├── tablero/
│   ├── planes/
│   ├── productos/
│   ├── cobertura/
│   ├── operacion/
│   ├── entregas/
│   ├── cobros/
│   └── cambios/
├── App.tsx
└── PantallaNoEncontrada.tsx
```

Una carpeta por módulo de administración, igual que en el portal. Todo lo que
toca la red vive en `src/api/cliente.ts` y en ningún otro lado:

```bash
grep -rn "axios" src/
```

Sólo aparece ahí.

## Presentación

Un panel se juzga por eficiencia, no por lucimiento, así que la paleta es
neutra y la información va densa: tablas con renglones compactos, números
alineados a la derecha con cifras de ancho fijo, estados como insignias de color
y las acciones siempre en la última columna, donde se esperan.

- Los listados paginan de 15 o 20 renglones y dicen cuántos hay en total.
- Los renglones que piden atención se resaltan solos: stock por acabarse, cobros
  fallidos, entregas sin armar, cambios de plan sin revisar.
- Enlace para saltar al contenido, foco de teclado siempre visible, diálogos que
  cierran con Escape y enfocan su primer campo al abrir, y formularios que se
  envían con Enter.
- Las pantallas de detalle tienen su propia dirección — `/planes/:id`,
  `/productos/:id` y `/entregas/:id` — así que el enlace se puede copiar y pasar
  a un compañero.
- Sin fuentes externas: el panel no depende de la red para verse bien.

## Qué falta y por qué

- **No hay administración de clientes.** El servicio no expone un listado de
  clientes al backoffice. Las suscripciones sí se administran, y de ahí sale el
  nombre y la ciudad de cada cliente; lo que falta es poder editar sus datos, que
  hoy sólo cambia el propio cliente desde su portal.
- **El cobro no toca una pasarela real.** El panel registra el resultado que el
  negocio ya conoce, igual que el servicio.
- **La generación del ciclo la lanza una persona**, no un trabajo programado. Es
  lo que pide el enunciado, y como la operación es idempotente, ponerla en un
  cron después no requeriría cambiar nada.
