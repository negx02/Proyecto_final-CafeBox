# CafeBox — Backend

Servicio HTTP de suscripciones de café con entregas recurrentes. Guarda los
datos y aplica las reglas; el frontend le pide todo por la red.

Node 20 o superior · TypeScript · Express · Prisma sobre MySQL 8

Corre en `http://localhost:3000`. Documentación navegable en
`http://localhost:3000/documentacion`.

---

## Cómo levantarlo

Necesitas MySQL 8.0.16 o superior corriendo en tu máquina.

```bash
npm install
npm run migrar
npm run sembrar
npm run dev
```

| Comando                 | Qué hace                                                                           |
| ----------------------- | ---------------------------------------------------------------------------------- |
| `npm install`           | Instala y genera el cliente de Prisma. No hay que correr `prisma generate` a mano. |
| `npm run migrar`        | Crea la base `cafebox` si no existe y aplica las cinco migraciones.                |
| `npm run sembrar`       | Deja los datos de prueba. Se puede repetir sin duplicar nada.                      |
| `npm run dev`           | Levanta el servicio con recarga automática.                                        |
| `npm run bd:reiniciar`  | Borra la base y vuelve a aplicar todo.                                             |
| `npm run prueba:reglas` | Corre 70 comprobaciones de las reglas, sin base y sin servidor.                    |

La conexión ya viene configurada en `.env`:

```
DATABASE_URL=mysql://root:Nicolas12@localhost:3306/cafebox
```

Si tu usuario de MySQL no es `root` o el puerto no es 3306, cambia esa línea.

## Variables de entorno

Todas están en `.env.example` con valores de relleno. `.env` no viaja al
repositorio.

| Variable          | Para qué sirve                                                                                    |
| ----------------- | ------------------------------------------------------------------------------------------------- |
| `PORT`            | Puerto del servicio.                                                                              |
| `PERSISTENCIA`    | `prisma` o `memoria`.                                                                             |
| `DATABASE_URL`    | Conexión a MySQL. Sólo se exige con `prisma`.                                                     |
| `JWT_SECRET`      | Llave con la que se firman las credenciales.                                                      |
| `JWT_EXPIRES_IN`  | Cuánto dura una credencial.                                                                       |
| `FRONTEND_ORIGIN` | Orígenes que el CORS acepta.                                                                      |
| `TZ_NEGOCIO`      | Zona horaria. Identificador IANA, no el nombre de la ciudad: para Sonora es `America/Hermosillo`. |
| `BCRYPT_COSTO`    | Costo del hash de contraseñas.                                                                    |

Con `PERSISTENCIA=memoria` el servicio arranca sin MySQL y guarda todo en
memoria. Sirve para probar las reglas donde no hay base instalada.

---

## Cómo está organizado

```
src/
├── dominio/
│   ├── tipos.ts
│   ├── errores.ts
│   ├── calendario.ts
│   ├── generacion.ts
│   ├── puertos.ts
│   └── servicios/
├── infraestructura/
│   ├── prisma/
│   └── memoria/
├── http/
│   ├── rutas/
│   ├── middlewares/
│   ├── documentacion/
│   └── servidor.ts
├── configuracion.ts
└── composicion.ts
```

`src/dominio/` no importa nada de `infraestructura`, de `@prisma/client` ni de
`express`: las reglas no saben dónde se guardan los datos ni que existe HTTP.
Hablan con interfaces declaradas en `puertos.ts`. Se comprueba así, y no
devuelve nada:

```bash
grep -rn "infraestructura\|@prisma\|express" src/dominio/
```

`src/composicion.ts` es el único archivo donde se elige entre MySQL y memoria:

```ts
const unidad: UnidadDeTrabajo =
  configuracion.persistencia === 'prisma'
    ? crearUnidadPrisma(crearClientePrisma(configuracion.urlBaseDeDatos))
    : crearUnidadEnMemoria();
```

Cambia `PERSISTENCIA` en el `.env`, vuelve a arrancar y ningún servicio de
dominio se enteró.

Cada operación corre dentro de una transacción: el servicio pide
`unidad.enTransaccion(...)` y recibe los repositorios enlazados. Si una regla
falla a la mitad, no queda nada escrito.

---

## Respuestas

Siempre una de estas dos formas:

```json
{ "ok": true, "datos": {} }
```

```json
{ "ok": false, "error": { "codigo": "FUERA_DE_COBERTURA", "mensaje": "Todavía no entregamos en Nogales" } }
```

El `mensaje` ya viene en lenguaje del usuario, así que el portal lo muestra tal
cual.

| HTTP      | Cuándo                                     | Código                                 |
| --------- | ------------------------------------------ | -------------------------------------- |
| 200 / 201 | Operación realizada o recurso creado       | —                                      |
| 400       | Dato inválido                              | `VALIDACION`, con el detalle por campo |
| 401       | Sin credencial, vencida o alterada         | `NO_AUTENTICADO`                       |
| 403       | Credencial válida, rol o dueño equivocado  | `SIN_PERMISO`                          |
| 404       | El recurso no existe                       | `ENTIDAD_NO_ENCONTRADA`                |
| 409       | Cualquier regla de negocio que impida algo | 27 códigos, uno por regla              |
| 500       | Falla inesperada, sin exponer el detalle   | `ERROR_INTERNO`                        |

Toda regla de negocio responde 409 y ninguna puede escapar por otro código:
`ErrorDeRegla` tiene una sola salida en `manejadorDeErrores.ts` y ninguna ruta
escribe un estado HTTP a mano.

Cada petición se registra con su tiempo: `POST /suscripciones 409 12ms`.

---

## Puntos de entrada

Son 39, todos en `/documentacion` con sus cuerpos y respuestas.

| Método y ruta                              | Qué hace                                     | Acceso  |
| ------------------------------------------ | -------------------------------------------- | ------- |
| `POST /usuarios`                           | Registro de un cliente.                      | público |
| `POST /sesiones`                           | Ingreso. Devuelve la credencial.             | público |
| `GET /planes`                              | Catálogo de planes activos.                  | público |
| `GET /planes/:id`                          | Detalle de un plan.                          | público |
| `GET /zonas-cobertura`                     | Ciudades donde se entrega.                   | público |
| `GET /salud`                               | Comprobar que el servicio responde.          | público |
| `GET /perfil`                              | Datos del cliente.                           | cliente |
| `PATCH /perfil`                            | Cambiar dirección y datos de pago.           | cliente |
| `POST /suscripciones`                      | Contratar un plan.                           | cliente |
| `GET /suscripciones`                       | Las suscripciones del cliente.               | cliente |
| `GET /suscripciones/:id`                   | Detalle, con entregas y cobros.              | cliente |
| `GET /suscripciones/:id/proximas-entregas` | Calendario estimado.                         | cliente |
| `POST /suscripciones/:id/pausas`           | Pausar.                                      | cliente |
| `DELETE /suscripciones/:id/pausas`         | Reanudar.                                    | cliente |
| `POST /suscripciones/:id/omisiones`        | Saltarse una entrega.                        | cliente |
| `POST /suscripciones/:id/cambios-de-plan`  | Pedir un cambio de plan.                     | cliente |
| `PATCH /suscripciones/:id`                 | Cambiar dirección, día preferido o cancelar. | cliente |
| `GET /entregas`                            | Entregas del cliente.                        | cliente |
| `GET /entregas/:id`                        | Detalle de una entrega.                      | cliente |
| `GET /cobros`                              | Historial de cobros.                         | cliente |
| `POST /cobros/:id/reintentos`              | Reintentar un cobro fallido.                 | cliente |
| `PATCH /cobros/:id`                        | Registrar el resultado de un cobro.          | admin   |
| `POST /entregas/:id/armados`               | Marcar una entrega como armada.              | admin   |
| `POST /entregas/:id/envios`                | Marcar como enviada.                         | admin   |
| `POST /entregas/:id/recepciones`           | Marcar como recibida.                        | admin   |
| `POST /armados`                            | Armar varias entregas de una vez.            | admin   |
| `POST /envios`                             | Enviar varias de una vez.                    | admin   |
| `GET /admin/planes`                        | Todos los planes, incluidos los retirados.   | admin   |
| `POST /admin/planes`                       | Crear un plan.                               | admin   |
| `PATCH /admin/planes/:id`                  | Editar o retirar un plan.                    | admin   |
| `GET /admin/productos`                     | Inventario.                                  | admin   |
| `PATCH /admin/productos/:id`               | Ajustar stock o precio.                      | admin   |
| `POST /admin/zonas-cobertura`              | Abrir una ciudad.                            | admin   |
| `DELETE /admin/zonas-cobertura/:ciudad`    | Cerrar una ciudad.                           | admin   |
| `POST /admin/ciclos`                       | Generar el ciclo de entregas y sus cobros.   | admin   |
| `GET /admin/cambios-de-plan`               | Cambios pendientes de revisión.              | admin   |
| `PATCH /admin/cambios-de-plan/:id`         | Aprobar o rechazar un cambio.                | admin   |
| `GET /admin/reportes/cajas-por-armar`      | Reporte de cajas por armar.                  | admin   |
| `GET /admin/reportes/tablero`              | Tablero de indicadores.                      | admin   |

Los tres resultados del control de acceso, en `PATCH /admin/productos/:id`: sin
credencial responde `401`, con la de un cliente `403`, con la de un
administrador `200`. Un cliente tampoco ve la suscripción de otro: el servicio
compara el dueño del recurso contra el de la credencial.

---

## Las reglas del negocio

| Regla                                            | Código                    |
| ------------------------------------------------ | ------------------------- |
| Una sola suscripción vigente por cliente y plan  | `SUSCRIPCION_DUPLICADA`   |
| Sólo se entrega en las ciudades con cobertura    | `FUERA_DE_COBERTURA`      |
| No se contrata un plan sin inventario            | `STOCK_INSUFICIENTE`      |
| Saltarse una entrega requiere 48 horas de aviso  | `OMISION_FUERA_DE_TIEMPO` |
| Como máximo dos omisiones por trimestre          | `LIMITE_OMISIONES`        |
| Un ciclo no se genera dos veces                  | `CICLO_YA_GENERADO`       |
| No se adelanta un ciclo con el anterior en curso | `CICLO_EN_CURSO`          |
| Una entrega no se envía sin su cobro cobrado     | `ENTREGA_SIN_COBRO`       |
| Un cambio de plan pendiente a la vez             | `CAMBIO_PENDIENTE`        |

Son 27 en total, con su mensaje en español, en `src/dominio/errores.ts`.

| Entidad        | Estados                                                  |
| -------------- | -------------------------------------------------------- |
| Suscripción    | `ACTIVA`, `PAUSADA`, `SUSPENDIDA`, `CANCELADA`           |
| Entrega        | `PROGRAMADA`, `ARMADA`, `ENVIADA`, `RECIBIDA`, `OMITIDA` |
| Cobro          | `PENDIENTE`, `COBRADO`, `FALLIDO`, `CANCELADO`           |
| Cambio de plan | `PENDIENTE`, `APROBADO`, `RECHAZADO`                     |

Dos cobros fallidos suspenden la suscripción; un reintento exitoso la reactiva.
Una suscripción pausada no genera entregas, y una suspendida tampoco, pero sí
aparece en el reporte con su motivo para que nadie quede olvidado.

La generación de un ciclo devuelve, por suscripción, uno de estos resultados:
`GENERADA`, `YA_EXISTIA` (repetir la operación no duplica nada), `SALTADA`,
`SIN_STOCK` (queda reportada, no se pierde) y `OMITIDA`. Las fechas se calculan
sobre texto `AAAA-MM-DD` con aritmética propia, nunca con `new Date(texto)`, que
interpreta la cadena en UTC y en Sonora adelanta el día.

---

## Seguridad

- Contraseñas con `bcrypt`: la tabla de usuarios guarda el hash, nunca el texto.
- Credenciales JWT firmadas con `JWT_SECRET`, con caducidad.
- Los usuarios viven fuera del dominio: el dominio conoce clientes, no cuentas.
- CORS restringido a los orígenes de `FRONTEND_ORIGIN`.
- Cuerpos limitados a 100 kB.
- El 500 no expone el detalle interno; sólo queda en la consola del servicio.

---

## La base de datos

Diez tablas en `prisma/schema.prisma`. Las migraciones están escritas a mano, en
SQL, para que se vea qué hace cada una:

| Migración                             | Qué agrega                                          |
| ------------------------------------- | --------------------------------------------------- |
| `001_crear_tablas_dominio`            | Clientes, productos, planes, zonas y suscripciones. |
| `002_crear_usuarios`                  | Cuentas y roles, separados del dominio.             |
| `003_indices_de_reglas`               | Índices únicos que sostienen las reglas.            |
| `004_ciclos_cobros_y_cambios_de_plan` | Entregas, cobros y cambios de plan.                 |
| `005_restricciones_de_integridad`     | Las restricciones `CHECK`.                          |
| `006_ubicacion_de_entrega`            | Dónde se entregó la caja, que registra la aplicación del repartidor. |

La base refuerza por sí misma los montos y cantidades no negativas, los estados
dentro de su lista, las fechas coherentes, un cobro por entrega, un ciclo por
número de ciclo en cada suscripción, y las llaves foráneas con su regla de
borrado.

Cinco reglas no las refuerza, por dos motivos distintos.

Tres, porque MySQL no tiene índices únicos parciales como PostgreSQL: una
suscripción vigente por cliente y plan, una entrega `PROGRAMADA` por suscripción
y un cambio de plan pendiente por suscripción. Las tres se aplican en el dominio
dentro de la transacción y siguen respondiendo 409. El riesgo que queda conviene
decirlo: dos peticiones idénticas en el mismo instante podrían colarse las dos,
porque ya no hay una segunda red en la base.

Las otras dos, porque MySQL rechaza un `CHECK` sobre una columna que además
tiene llave foránea con acción referencial, con el error 3823. Son que el plan
nuevo de un cambio sea distinto del anterior, que el dominio aplica con el
código `PLAN_IGUAL`, y que un administrador no tenga cliente y un cliente sí lo
tenga, que queda garantizado por cómo se crean las cuentas: sólo el registro
crea clientes y sólo el seed crea administradores.

---

## Datos de arranque

| Cuenta        | Correo               | Contraseña   | Para qué sirve                                             |
| ------------- | -------------------- | ------------ | ---------------------------------------------------------- |
| Administrador | `admin@cafebox.test` | `Admin12345` | Todas las operaciones de backoffice.                       |
| Ana Torres    | `ana@cafebox.test`   | `Demo12345`  | Suscripción con historial y un cambio de plan en revisión. |
| Luis Peña     | `luis@cafebox.test`  | `Demo12345`  | Está en Nogales: rechazo por cobertura.                    |
| Mario Sánchez | `mario@cafebox.test` | `Demo12345`  | Suspendido por cobro fallido.                              |
| Sofía Ramírez | `sofia@cafebox.test` | `Demo12345`  | Pausada por viaje.                                         |

Cobertura en Guaymas y Empalme; Nogales queda fuera a propósito. Productos:
Chiapas con stock amplio, Oaxaca con stock 2 para probar la falta de inventario,
y Veracruz. Planes: semanal, quincenal y mensual de Chiapas, caja de Oaxaca con
5 bolsas, y una caja de temporada retirada.

Para ver una regla responder 409, ingresa como Ana y contrata dos veces el mismo
plan:

```bash
CRED=$(curl -s -X POST http://localhost:3000/sesiones \
  -H 'Content-Type: application/json' \
  -d '{"correo":"ana@cafebox.test","contrasena":"Demo12345"}' \
  | node -pe "JSON.parse(require('fs').readFileSync(0)).datos.credencial")

curl -i -X POST http://localhost:3000/suscripciones \
  -H "Authorization: Bearer $CRED" -H 'Content-Type: application/json' \
  -d '{"planId":"00000000-0000-4000-8000-000000000041","direccionEntrega":"Calle 1","ciudad":"Guaymas","diaEntregaPreferido":3}'
```

Con la credencial de Luis y `"ciudad":"Nogales"` sale `FUERA_DE_COBERTURA`; con
el plan de Oaxaca, `STOCK_INSUFICIENTE`.

---

## Qué falta y por qué

- El cobro no toca una pasarela de pago real. `PATCH /cobros/:id` registra el
  resultado que el negocio ya conoce. Integrar Stripe o Conekta no cambiaría el
  modelo: el cobro seguiría siendo un recurso por ciclo con estado.
- La generación de ciclos la lanza el administrador, no un trabajo programado.
  El enunciado lo pide así, y la operación es idempotente, de modo que ponerla
  en un cron después no requiere cambiar nada.
