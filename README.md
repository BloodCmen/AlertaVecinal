# AlertaVecinal (MVP)

Aplicación web para orientar a la población antes, durante y después de lluvias intensas, inundaciones y huaicos asociados al Fenómeno El Niño.
Tiene seis módulos conectados por el mismo selector de distrito: **Alertas**, **Mapa de riesgos**, **Reporte ciudadano**, **Preparación**, **Asistente** y **Salud y ayuda**. Además incluye un panel de administración privado.

> **No es un sistema oficial de alerta.** Los datos incluidos son ficticios y están rotulados como demostración. No la uses en emergencias reales sin cargar y validar información oficial.

Tecnología: React + Vite, Firebase (Firestore y Authentication), Cloudinary y Leaflet con OpenStreetMap. No tiene backend propio.

## Ejecutar

Requiere Node 22.12 o superior.

```bash
npm install
npm run dev      # desarrollo
npm test         # pruebas (node --test, sin dependencias extra)
npm run build    # producción → dist/
```

Si no hay variables de Firebase, la app arranca en **modo demo**. En ese modo usa los archivos `seed/*.json` y los reportes quedan solo en ese navegador.

## Variables de entorno

Copia `.env.example` como `.env.local`. `.env.local` está en `.gitignore`: **nunca lo subas al repositorio**.

| Variable | Uso |
|---|---|
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID` | Obligatorias para salir del modo demo |
| `VITE_FIREBASE_AUTH_DOMAIN` | Necesaria para iniciar sesión en el panel |
| `VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET` | Fotos de los reportes (opcional) |
| `VITE_FIREBASE_APPCHECK_SITE_KEY` | Firebase App Check con reCAPTCHA v3 (opcional) |

Las variables `VITE_*` terminan dentro del sitio publicado y son visibles para cualquiera. Por eso **no pongas secretos en ellas**: nada de API Secret de Cloudinary ni claves de IA. La configuración web de Firebase puede ser pública; la protección real la dan las reglas de Firestore.

## Firebase

1. Crea un proyecto, una app web y una base de datos Firestore.
2. **Authentication → Método de acceso:** activa **Correo y contraseña**.
3. **Authentication → Usuarios → Agregar usuario.** Crea la cuenta del administrador con una contraseña fuerte y copia su **UID**.
4. **Firestore → Datos:** crea la colección `admins` y dentro un documento cuyo **ID sea ese UID**. El contenido puede ser, por ejemplo, `{ "nota": "administrador" }`.
   La app no puede escribir en `admins`: solo se edita desde la consola.
   Alternativa: asignar el custom claim `admin: true` con el Admin SDK.
5. **Publica las reglas:** `npx firebase-tools deploy --only firestore:rules`, o copia `firestore.rules` en la consola.
6. Entra a `tu-sitio/#/admin`, inicia sesión y carga los datos con **Importar JSON**. En `seed/` hay ejemplos ficticios.

Si alguien inicia sesión y no es administrador, el panel lo indica y le muestra su UID para que lo habilites. Ocultar el enlace no es una medida de seguridad: el acceso real lo controlan Authentication y las reglas.

### Colecciones

| Colección | Lectura pública | Escritura |
|---|---|---|
| `alerts` | Sí | Solo administración (con validación) |
| `reports` | **Solo** las que tienen `status: "publicado"` | Cualquiera puede **crear** un reporte (siempre nace `pendiente`, con campos y valores fijos). Solo administración modera o borra. |
| `helpPoints`, `riskZones`, `districts` | Sí | Solo administración (con validación) |
| `admins` | Cada usuario solo puede leer su propio documento | Nadie desde la app |

Las reglas niegan por defecto todo lo no contemplado. Validan tipos, longitudes, rangos de latitud y longitud, estados permitidos y campos aceptados.
Una alerta `oficial`, o un dato marcado `verificado`, exige su enlace de fuente.

Las reglas **no se probaron en el emulador de Firebase** durante esta entrega (ver Limitaciones). La prueba `tests/rules.test.js` solo comprueba que sus listas coincidan con las de la app. Antes de publicar, pruébalas con:

```bash
npx firebase-tools emulators:start --only firestore
```

### Compatibilidad con datos anteriores

La app lee los documentos creados con la versión anterior. Los adapta así:
- `source` pasa a ser `sourceType`.
- `verified` pasa a ser `verification`.
- El estado `sin verificar` pasa a ser `pendiente`.
- Si a un punto de ayuda le falta el distrito, se deduce de su dirección.
- "Víctor Larco" pasa a ser "Víctor Larco Herrera".

Los reportes antiguos `sin verificar` **dejan de ser públicos** hasta que un administrador los publique.

## Cloudinary (fotos de reportes)

La subida usa un **upload preset sin firma** (unsigned), así que no hay secretos en el cliente. Como cualquiera puede usar ese preset, configúralo restringido en *Settings → Upload → Upload presets*:
- **Formatos permitidos:** `jpg, png, webp`.
- **Tamaño máximo:** 5 MB, el mismo límite que valida la app.
- **Carpeta fija:** por ejemplo `alertavecinal/reportes`.
- **Transformación entrante** que reduzca el tamaño, por ejemplo `c_limit,w_1600`.
- **Moderación automática** si tu plan la incluye.

En Firestore solo se guarda la `secure_url` que devuelve Cloudinary. Las reglas aceptan únicamente URLs de `https://res.cloudinary.com/`. Si la foto falla, el reporte se envía sin ella y se le avisa a la persona.
Para producción conviene la carga firmada, que necesita un backend o una Cloud Function.

## Datos y contenido

| Qué | Dónde |
|---|---|
| Datos de demostración (alertas, puntos, zonas, distritos) | `seed/*.json`, que usan el modo demo y el importador |
| Reportes de ejemplo del modo demo | `src/demo/reports.js` |
| Guías de preparación, checklist y fuentes | `src/features/prepare/content.js` |
| Preguntas frecuentes del asistente | `src/features/assistant/faq.js` |
| Distritos por defecto | `src/features/districts/model.js` |

Las coordenadas de los distritos son un **encuadre aproximado de demostración**: no representan límites oficiales.
No hay rutas de evacuación: el mapa lo indica y remite a las autoridades.
Las zonas vulnerables y los puntos de ayuda de ejemplo son ficticios.
El teléfono y el horario de un punto solo se muestran si está `verificado`.

Para importar, cada registro necesita un `id` estable. Volver a importarlo actualiza el registro en lugar de duplicarlo. La importación se guarda solo si **todos** los registros son válidos, en lotes de 400.

## Estructura

```
src/
  app/            App, rutas con hash (#/mapa…), límite de errores, 404, estado compartido
  shared/         componentes (mapa, estados, iconos), hooks y servicios (Firebase, validación, formato)
  features/
    alerts/       modelo y vigencia de alertas, Inicio
    map/          capas y página del mapa
    reports/      modelo, Cloudinary, envío y formulario
    prepare/      guías, checklist (localStorage)
    assistant/    preguntas frecuentes y búsqueda
    help/         salud y puntos de ayuda
    riskZones/    modelo de zonas vulnerables
    districts/    modelo de distritos
    admin/        panel: moderación, formularios, importador
  demo/           reportes de ejemplo
seed/             datos de demostración (JSON)
tests/            pruebas con node --test
```

Los modelos de cada módulo (`model.js`) son JavaScript puro. Los usan los formularios, el importador y las pruebas. Las pantallas no llaman a Firestore directamente.

## Desplegar

- **Firebase Hosting:** `npm run build` y luego `npx firebase-tools deploy`.
- **Vercel o Netlify:** preset Vite. Agrega las variables `VITE_*` en el panel del proveedor.

Como la navegación usa `#/`, no hace falta configurar redirecciones.

## Asistente

Es una **orientación automatizada basada en preguntas frecuentes revisadas**, con búsqueda por palabras clave. **No es IA generativa**. Si detecta palabras de emergencia, muestra primero los números de emergencia.

Para agregar IA generativa hace falta decidir:
1. **El proveedor.**
2. **Un backend o una Cloud Function** que guarde la clave privada (nunca en React ni en `VITE_*`).
3. **El presupuesto y los límites de uso.**

## Limitaciones conocidas

- **Contra spam** solo hay validación estricta en las reglas, App Check opcional y una espera de 60 s entre envíos en el mismo navegador. Esa espera es una ayuda de interfaz, **no una protección**. Para un uso público, activa App Check con enforcement y considera un límite de envíos del lado del servidor.
- **Los reportes son anónimos.** El formulario pide no incluir datos personales, y el administrador debe revisar las fotos antes de publicarlas.
- **El checklist se guarda solo en el navegador**: no se sincroniza entre dispositivos.
- **El paquete principal pesa unos 800 KB** (unos 245 KB comprimido), sobre todo por el SDK de Firebase. El panel de administración se carga aparte.
