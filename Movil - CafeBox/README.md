# CafeBox — Aplicación del repartidor

La parte del proyecto que se usa en la calle: el repartidor que sale con las cajas y va
registrando cada entrega. No es el portal del cliente con menos espacio ni el panel
encogido; es sólo lo que se hace de pie, con una mano, frente a una puerta.

React 18 · TypeScript · Vite · React Router · axios · **Capacitor** para Android

Consume el mismo servicio del avance 2. No hay servicio nuevo ni base de datos aparte.

---

## Qué hace

| Pantalla | Para qué                                                                             |
| -------- | ------------------------------------------------------------------------------------ |
| Ingreso  | Entrar con la cuenta del personal.                                                   |
| Mi ruta  | Las entregas de un día, con la dirección grande y el filtro de pendientes encendido. |
| Entrega  | La parada: dirección, plan, si está pagada, y un solo botón con lo que toca hacer.   |
| Ajustes  | La dirección del servicio y el estado de la ubicación.                               |

Son tres toques desde que se abre hasta que una caja queda registrada como entregada.

## La capacidad del aparato: la ubicación

Al marcar una caja como entregada, la aplicación lee la ubicación del teléfono y la manda
junto con la entrega. Queda guardada en el servicio y se ve en el panel, en el detalle de
esa entrega, con un enlace al mapa.

Qué aporta: una constancia de dónde se dejó la caja. Es la pregunta que aparece cuando un
cliente dice que no le llegó, y hasta ahora el negocio no tenía con qué responderla. Un
sitio web no puede hacerlo igual: el navegador del teléfono sólo da ubicación con la
pestaña abierta y pidiendo permiso cada vez, mientras que la aplicación instalada declara
el permiso una vez y lo conserva.

Cómo está hecha:

- **El permiso se declara donde corresponde.** En
  `android/app/src/main/AndroidManifest.xml` están `ACCESS_FINE_LOCATION` y
  `ACCESS_COARSE_LOCATION`, escritos a mano. El complemento `@capacitor/geolocation` no
  los agrega solo, y sin ellos la aplicación compila e instala igual pero la ubicación
  falla en el teléfono. El `uses-feature` del GPS va con `required="false"`, para que la
  aplicación se pueda instalar en un aparato sin GPS y entre por el camino alterno.
- **Se pide cuando toca**, no al abrir la aplicación: sólo al tocar *Entregué la caja*.
- **La llamada está protegida.** Todo pasa por `src/aparato/ubicacion.ts`, que devuelve uno
  de cuatro resultados —obtenida, sin permiso, no disponible o fallo— y nunca lanza.
- **Si el permiso se niega, o el aparato no tiene ubicación**, la aplicación lo dice con
  todas sus letras y ofrece el otro camino: *Registrar la entrega sin ubicación*. La
  entrega se registra igual. Nunca falla en silencio y nunca deja al repartidor atorado.

---

## Cómo levantarla para desarrollo

```bash
npm install
npm run dev
```

Queda en `http://localhost:5175`. En el navegador de la computadora funciona todo,
incluida la ubicación, porque Capacitor usa la del navegador cuando no corre en el
teléfono.

## Cómo apuntarla al servicio

La dirección **no está escrita en el código**. Se configura de dos formas:

1. **Desde la aplicación**, en *Ajustes*. Es la que importa en el teléfono: escribes la
   dirección y tocas *Guardar y probar*, que llama a `/salud` y te dice si respondió.
   Queda guardada en el aparato.
2. **Como valor inicial**, con `VITE_DIRECCION_SERVICIO` en `.env.local`, copiando
   `.env.example`.

En el teléfono **no sirve `localhost`**: el teléfono es otro aparato. Hay que usar la
dirección de la computadora en la red local. Para averiguarla, en Windows:

```powershell
ipconfig
```

Busca *Dirección IPv4* de tu red, algo como `192.168.1.100`. La dirección del servicio
sería entonces `http://192.168.1.100:3000`.

Además, para que el servicio acepte las peticiones de la aplicación, su `FRONTEND_ORIGIN`
tiene que incluir el origen del navegador de Capacitor:

```
FRONTEND_ORIGIN=http://localhost:5173,http://localhost:5174,http://localhost,http://localhost:5175
```

El teléfono y la computadora tienen que estar en la misma red.

---

## Cómo generar el archivo instalable

Hace falta **Android Studio** con su SDK, y **Java 17**, que Android Studio instala.

```bash
npm install
npx cap add android
npm run build
npx cap sync android
```

`npx cap add android` se corre **una sola vez**: crea la carpeta `android/`, que sí viaja
en el repositorio porque ahí vive el manifiesto con los permisos. De ahí en adelante, cada
vez que cambies el código basta `npm run android:preparar`, que compila y sincroniza.

Dos archivos de la máquina que Gradle necesita y que **no** van al repositorio, porque son
rutas de cada quien:

- `android/local.properties`, con `sdk.dir=C:/Users/TU_USUARIO/AppData/Local/Android/Sdk`.
- La variable `JAVA_HOME` apuntando al Java que trae Android Studio, normalmente
  `C:\Program Files\Android\Android Studio\jbr`. El Java del sistema suele ser más nuevo
  de lo que acepta Gradle 8.2.

Para el APK, desde la terminal:

```bash
cd android
./gradlew assembleDebug
```

En Windows, `gradlew assembleDebug`. El archivo queda en:

```
android/app/build/outputs/apk/debug/app-debug.apk
```

Ese es el instalable. Se copia al teléfono y se abre; Android pide confirmar la
instalación de orígenes desconocidos.

O desde Android Studio, que es más cómodo la primera vez:

```bash
npm run android:abrir
```

Y ahí: *Build* → *Build Bundle(s) / APK(s)* → *Build APK(s)*.

Si tienes el teléfono conectado por USB con la depuración activada, esto lo instala y lo
abre directo:

```bash
npm run android:correr
```

### Nada de llaves en el repositorio

`android/`, los `.keystore` y los `.jks` están en el `.gitignore`. Un APK de depuración se
firma con una llave genérica que no hace falta guardar. Si algún día se publicara la
aplicación firmada con una llave propia, esa llave **no va al repositorio**: si se pierde,
esa aplicación no se puede volver a actualizar nunca.

---

## Detalles que se notan en el teléfono

- **Áreas seguras.** El contenido respeta la muesca y la barra de gestos:
  `viewport-fit=cover` en el `index.html` y las utilidades `zona-superior`,
  `zona-inferior` y `zona-lados` en `estilos.css`, que usan `env(safe-area-inset-*)`.
- **Objetivos grandes.** Los botones principales miden 56 píxeles de alto y los campos 52.
  Nada importante queda arriba de la pantalla, donde el pulgar no llega.
- **Poca escritura.** El repartidor no captura texto: elige el día y toca. El único campo
  que se escribe en toda la aplicación, fuera del ingreso, es la dirección del servicio.
- **Conexión intermitente.** La petición se rinde a los 15 segundos y la pantalla explica
  qué pasó, con un botón para reintentar, en vez de quedarse girando.

## Qué quedó fuera

- **No funciona sin señal.** Si no hay red, la aplicación avisa y deja reintentar, pero no
  guarda la entrega para mandarla después. Hacerlo pediría una cola en el aparato y
  resolver qué pasa si el servicio rechaza la operación cuando por fin llega; es la primera
  cosa que agregaríamos.
- **No hay un rol de repartidor.** El proyecto tiene `ADMIN` y `CLIENTE`, y las operaciones
  sobre entregas piden `ADMIN`, así que la aplicación entra con la cuenta del personal. Un
  rol propio sería un cambio en el servicio, no en la aplicación.
