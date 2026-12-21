# AlertaVecinal

AlertaVecinal es una aplicación web comunitaria que reúne orientación para prepararse ante lluvias intensas, inundaciones y huaicos relacionados con el Fenómeno El Niño. Su ámbito piloto es la provincia de Trujillo, La Libertad.

La aplicación integra seis módulos: **Inicio y alertas**, **Mapa de riesgos**, **Reporte ciudadano**, **Preparación**, **Asistente** y **Salud y ayuda**. También incluye un panel de administración privado.

> **Aviso:** AlertaVecinal es un prototipo académico y no es un sistema oficial de alerta ni de atención de emergencias. Sus reportes no se verifican automáticamente y sus datos pueden estar incompletos o desactualizados. Consulta siempre a las autoridades y fuentes oficiales.

## Funcionalidades

- **Inicio y alertas:** muestra alertas registradas para el distrito seleccionado e indica su procedencia.
- **Mapa de riesgos:** presenta reportes publicados, centros de salud, puntos de ayuda y zonas vulnerables disponibles en los datos de la aplicación.
- **Reporte ciudadano:** permite enviar una descripción, distrito, ubicación y, opcionalmente, una fotografía. Los reportes nuevos quedan pendientes de revisión.
- **Preparación:** contiene guías y una lista de preparación cuyo progreso se guarda en el navegador.
- **Asistente:** combina preguntas frecuentes revisadas con respuestas generadas por Gemini mediante Firebase AI Logic. La IA puede fallar o equivocarse; las preguntas frecuentes sirven como alternativa.
- **Salud y ayuda:** muestra los centros y puntos de apoyo cargados en la aplicación, junto con su fuente y estado de verificación cuando están disponibles.
- **Panel de administración:** permite revisar reportes y administrar datos mediante formularios o importación de JSON.

## Tecnologías

- React y Vite
- Firebase Authentication y Cloud Firestore
- Firebase App Check con reCAPTCHA Enterprise
- Firebase AI Logic para el asistente con Gemini
- Cloudinary para las fotografías opcionales de reportes
- Leaflet y OpenStreetMap para el mapa
- Netlify para el despliegue web

La aplicación no tiene un servidor propio. Las funciones que consultan Firebase, Gemini, Cloudinary o los mosaicos del mapa requieren conexión a Internet.

## Requisitos

- Node.js 22.12 o superior
- npm

## Instalación y ejecución

```bash
npm install
npm run dev
```

Vite mostrará la dirección local para abrir la aplicación en el navegador.

Otros comandos disponibles:

```bash
npm test       # Ejecuta las pruebas automatizadas del proyecto
npm run build  # Genera la versión de producción en dist/
npm run preview # Sirve localmente la versión compilada
```

Sin las variables obligatorias de Firebase, la aplicación se inicia en **modo demo**. Los datos de ejemplo se cargan desde los archivos del proyecto y los reportes enviados se guardan únicamente en el navegador.

## Variables de entorno

Crea un archivo llamado `.env.local` en la carpeta principal del proyecto. El repositorio no incluye `.env.example`; completa los valores con la configuración de tus servicios.

```dotenv
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_APP_ID=

VITE_FIREBASE_APPCHECK_SITE_KEY=

VITE_CLOUDINARY_CLOUD_NAME=
VITE_CLOUDINARY_UPLOAD_PRESET=

VITE_GEMINI_MODEL=gemini-4-hydrogen
```

Las tres variables obligatorias para conectar Firebase son `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_PROJECT_ID` y `VITE_FIREBASE_APP_ID`. `VITE_FIREBASE_AUTH_DOMAIN` se utiliza para la autenticación del panel.

`VITE_FIREBASE_APPCHECK_SITE_KEY` corresponde a la clave pública de sitio de reCAPTCHA Enterprise registrada para Firebase App Check. Aunque App Check puede quedar desactivado en el resto de la aplicación, **el asistente con Gemini lo necesita en esta implementación**.

`VITE_GEMINI_MODEL` es opcional; si se omite, la aplicación usa el modelo configurado por defecto en `src/features/assistant/ai.js`. El modelo disponible depende de la configuración y cuota del servicio.

Las variables que empiezan con `VITE_` quedan incorporadas en el código del navegador y son visibles para quienes visitan el sitio. No pongas en ellas contraseñas, claves privadas ni secretos. En particular, no agregues el API Secret de Cloudinary ni credenciales privadas. La configuración web de Firebase y la clave pública de sitio de App Check no son secretos; la seguridad de Firestore depende principalmente de sus reglas.

## Configuración de Firebase

1. Crea o selecciona el proyecto de Firebase y registra una aplicación web.
2. Crea la base de datos de Cloud Firestore.
3. En **Authentication → Método de acceso**, activa **Correo y contraseña**.
4. En **Authentication → Usuarios**, crea la cuenta administradora y copia su UID.
5. En Firestore, crea la colección `admins` y un documento cuyo ID sea exactamente el UID del administrador. El contenido puede ser, por ejemplo, `{ "nota": "administrador" }`.
6. Publica las reglas del archivo `firestore.rules` desde Firebase Console o mediante Firebase CLI:

   ```bash
   npx firebase-tools deploy --only firestore:rules
   ```

7. Registra la aplicación web en Firebase App Check con reCAPTCHA Enterprise y agrega la clave de sitio a `.env.local`.
8. Para utilizar Gemini, habilita Firebase AI Logic en el proyecto y confirma que el modelo elegido esté disponible.
9. Reinicia Vite después de cambiar `.env.local`.
10. Abre `tu-sitio/#/admin`, inicia sesión y confirma que el usuario tenga su documento `admins/{uid}`.

La colección `admins` no se puede modificar desde la aplicación. Un usuario autenticado que no tenga autorización administrativa no puede administrar los datos. Ocultar el enlace al panel no reemplaza los controles de Authentication y Firestore.

### Colecciones de Firestore

| Colección | Lectura | Escritura |
|---|---|---|
| `alerts` | Pública | Solo administradores |
| `reports` | Públicos únicamente los documentos con `status: "publicado"`; el administrador también puede leer los demás | Cualquier visitante puede crear un reporte que nace `pendiente`; solo administradores pueden moderarlo o eliminarlo |
| `helpPoints` | Pública | Solo administradores |
| `riskZones` | Pública | Solo administradores |
| `districts` | Pública | Solo administradores |
| `admins` | Cada usuario autenticado puede leer su propio documento | No se puede escribir desde la aplicación |

Las reglas deniegan por defecto las operaciones que no estén permitidas. También validan campos, tipos, longitudes, coordenadas y estados. Las alertas marcadas como oficiales y los datos marcados como verificados deben incluir una URL de fuente.

Antes de publicar cambios en las reglas, pruébalas en el emulador de Firebase:

```bash
npx firebase-tools emulators:start --only firestore
```

La prueba automatizada `tests/rules.test.js` compara listas de valores de las reglas con las del proyecto; no sustituye una prueba de permisos en el emulador.

### Reportes anteriores

Los reportes nuevos se crean con estado `pendiente` y no son visibles públicamente hasta que un administrador los publique. Los documentos antiguos con estado `sin verificar` se interpretan como pendientes y deben revisarse desde el panel antes de publicarse.

## Configuración de Cloudinary

Las fotografías opcionales se cargan desde el navegador mediante un **upload preset sin firma**. Configura el preset para limitar su uso:

- Permite únicamente los formatos necesarios, como JPG, PNG y WebP.
- Establece un tamaño máximo de 5 MB.
- Asigna una carpeta fija para las fotografías de reportes.
- Configura una transformación que reduzca dimensiones y peso, si está disponible en tu cuenta.

Firestore almacena la URL segura devuelta por Cloudinary, no el archivo. Si la carga de una fotografía falla, la persona puede enviar el reporte sin imagen.

Al ser un preset sin firma, no debe considerarse una barrera completa contra abuso. Una carga firmada requiere un servicio del lado servidor o una Cloud Function.

## Datos y contenido

| Contenido | Ubicación |
|---|---|
| Datos JSON para demostraciones e importación | `seed/*.json` |
| Reportes de ejemplo del modo demo | `src/demo/reports.js` |
| Guías y checklist | `src/features/prepare/content.js` |
| Preguntas frecuentes y base de referencia del asistente | `src/features/assistant/faq.js` |
| Distritos predeterminados | `src/features/districts/model.js` |

Revisa la procedencia y el estado de cada registro antes de presentarlo como información real o vigente. Los datos de demostración no deben utilizarse para orientar una emergencia. Las coordenadas de encuadre de los distritos no representan límites oficiales.

El mapa no certifica zonas seguras ni rutas de evacuación. El teléfono y el horario de un punto de ayuda solo deben mostrarse cuando estén verificados según los datos cargados.

En el panel de importación, cada registro necesita un `id` estable. Al importar un registro con el mismo ID, se actualiza en lugar de duplicarse. La importación se guarda únicamente si todos los registros pasan la validación.

## Asistente

El asistente usa Firebase AI Logic para enviar a Gemini la pregunta junto con referencias seleccionadas de la base local de preguntas frecuentes. Las respuestas generadas se identifican como contenido de IA y pueden ser incorrectas; no son avisos oficiales ni sustituyen instrucciones de las autoridades.

Cuando Gemini alcanza su cuota, devuelve un error o no está disponible, la interfaz informa el problema y puede mostrar preguntas frecuentes relacionadas. El asistente no confirma alertas en tiempo real, no diagnostica, no prescribe medicamentos y no puede enviar ayuda.

Para usar la generación con Gemini se requiere conexión, configuración de Firebase AI Logic y App Check activo. Los errores de cuota o disponibilidad del proveedor pueden impedir temporalmente las respuestas generadas.

## Uso sin conexión

El Service Worker puede guardar la estructura estática de la aplicación después de una carga correcta con Internet y permitir que el sitio vuelva a abrirse sin conexión en el mismo navegador. Esto no convierte la aplicación completa en un servicio offline:

- Los datos actualizados de Firebase requieren Internet.
- El envío de reportes y las cargas a Cloudinary requieren Internet.
- Gemini y los mosaicos del mapa requieren Internet.
- El checklist se guarda localmente en el navegador.

La disponibilidad de la página sin conexión depende de que el Service Worker y sus recursos hayan podido instalarse y guardarse correctamente.

## Estructura del proyecto

```text
src/
  app/             Aplicación, navegación, rutas y manejo de errores
  shared/          Componentes compartidos, hooks y servicios
  features/
    alerts/        Alertas y pantalla de inicio
    map/           Mapa y capas
    reports/       Reportes ciudadanos y carga de imágenes
    prepare/       Guías y checklist
    assistant/     Preguntas frecuentes e integración con IA
    help/          Centros de salud y puntos de ayuda
    riskZones/     Zonas vulnerables
    districts/     Distritos
    admin/         Panel, moderación e importación
  demo/            Datos de ejemplo para reportes
seed/              Datos JSON para demo e importación
tests/             Pruebas automatizadas
firestore.rules    Reglas de seguridad de Firestore
```

## Despliegue

Para compilar:

```bash
npm run build
```

La carpeta generada es `dist/`. En Netlify, selecciona Vite o configura:

- **Build command:** `npm run build`
- **Publish directory:** `dist`

Agrega en el panel del proveedor las mismas variables necesarias para el entorno publicado. No subas `.env.local` al repositorio.

La aplicación utiliza navegación con hash (`#/...`), por lo que sus rutas internas no requieren reglas especiales de redirección del servidor.

## Limitaciones conocidas

- La aplicación no emite alertas oficiales ni obtiene automáticamente información de SENAMHI, INDECI u otras entidades.
- La exactitud y vigencia de alertas, puntos de ayuda, zonas y distritos dependen de los datos cargados y de sus fuentes.
- Los reportes ciudadanos requieren revisión administrativa antes de publicarse; una publicación no equivale a verificación de campo.
- La prevención de spam incluye validaciones y controles de interfaz, pero no sustituye controles robustos del lado servidor.
- El checklist se almacena en el navegador y no se sincroniza entre dispositivos.
- La IA puede tener errores, límites de uso o interrupciones.
- Las funciones con Firebase, Cloudinary, Gemini y el mapa base dependen de Internet.