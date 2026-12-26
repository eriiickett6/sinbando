# Sin Bando

Web de casos de corrupción, deuda y pactos de todos los partidos, cada dato con su documento oficial y su estado judicial.

Next.js 15 (App Router) + TypeScript. Sin frameworks de CSS ni librerías de gráficos: todo el HTML se genera en el servidor y el navegador solo carga JavaScript para la navegación y el formulario.

## Arrancar en local

```bash
npm install
cp .env.example .env.local   # rellena las variables
npm run dev                   # http://localhost:3000
```

## Estructura

```
app/                 Páginas (portada, casos, partidos, comunidades, rectificar, legales)
app/rectificar/      Formulario de rectificación + Server Action con validación
components/          Sello de estado, fila de caso, gráfico de deuda, cabecera y pie
lib/data/            Datos de los casos, partidos y deuda (fuente de verdad hasta migrar a Supabase)
lib/consultas.ts     Única capa de acceso a datos: al migrar a Supabase solo cambia este archivo
lib/estado.ts        Los 11 estados judiciales, sus nombres y su explicación
supabase/schema.sql  Tablas, RLS, historial de cambios de estado y permisos
deploy/nginx.conf    Proxy inverso para tu VPS
middleware.ts        Content-Security-Policy con nonce por petición
```

## Añadir o actualizar un caso

1. Edita `lib/data/casos.ts`. Cada persona lleva su propio `estado`.
2. Cambia `actualizado` a la fecha de hoy.
3. Añade la sentencia o el auto del CENDOJ en `fuentes` con `tipo: "oficial"`.
4. Nunca pongas `condena_firme` sin una sentencia que lo diga.

## Seguridad

- **CSP estricta con nonce** (`middleware.ts`): sin `unsafe-inline` ni `unsafe-eval` en producción. Solo se ejecutan scripts firmados por Next en cada petición.
- **Cabeceras** (`next.config.ts`): HSTS con preload, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP y CORP. Sin cabecera `X-Powered-By`.
- **Formulario de rectificación**: validación en servidor con Zod, campo trampa contra robots, límite de 3 envíos por hora e IP, límite de tamaño de 64 KB en Server Actions y comprobación de origen que hace Next por defecto. La IP se guarda solo como hash con sal.
- **Parámetros de URL**: los filtros solo aceptan valores de una lista cerrada; cualquier otro se ignora.
- **Enlaces externos** con `rel="noopener noreferrer nofollow"`.
- **Supabase**: RLS en todas las tablas. La clave anon solo puede leer datos publicados e insertar rectificaciones en columnas concretas. La escritura es solo para usuarios de la tabla `editores`. Cada cambio de estado judicial queda en `historial_estados`.
- **Sin cookies ni analítica de terceros.** Fuentes tipográficas servidas desde el propio dominio.
- `/.well-known/security.txt` para avisos de seguridad.

Pendiente cuando haya tráfico: cambiar el límite en memoria (`lib/limite.ts`) por Redis si se usan varias instancias, y añadir Cloudflare Turnstile al formulario si llegan envíos de spam.

## Vídeos explicativos

Cada ficha tiene un vídeo animado que se reproduce en la propia web (componente `Explicador`). Las escenas salen de los datos del caso, así que al añadir un caso su vídeo aparece solo.

Los vídeos que se ven en la web y se suben a redes son MP4 verticales (1080x1920) con voz de narrador, guardados en `public/videos/`. Las escenas están en `components/Pelicula.tsx` y sus animaciones en `app/pelicula.css`: carpeta del expediente, texto palabra a palabra con rotulador, documento recreado que se subraya y se rodea, flechas entre implicados, fichas de personas con sello, cronología, contador de dinero y cierre.

La voz es sintética (Piper, en local y sin enviar nada a internet). Para volver a grabar tras cambiar un caso:

```bash
pip install playwright piper-tts num2words && playwright install chromium
curl -L -o voz.tar.gz https://github.com/rhasspy/piper/releases/download/v0.0.2/voice-es-carlfm-x-low.tar.gz
mkdir -p ~/voz && tar -xzf voz.tar.gz -C ~/voz
npm run build && npm run start &          # la web tiene que estar arrancada
VOZ_PIPER=~/voz/es-carlfm-x-low.onnx python3 scripts/grabar-videos.py http://localhost:3000 kitchen   # un caso
VOZ_PIPER=~/voz/es-carlfm-x-low.onnx python3 scripts/grabar-videos.py http://localhost:3000           # todos
```

Cada vídeo indica que el documento es una recreación y cita el original.

### Documentales horizontales

Además del vídeo corto, cada caso puede tener un documental horizontal (1920x1080) de varios minutos, por capítulos: apertura, qué pasó, protagonistas, esquema con flechas, lo que dicen los tribunales (hoja recreada que se subraya), lo que falta, cronología, dinero, la otra versión, en qué punto está y fuentes. Las escenas están en `components/Documental.tsx` y las animaciones en `app/documental.css`. No usan fotos de personas reales: solo ilustraciones dibujadas, documentos recreados y diagramas.

```bash
FORMATO=documental VOZ_PIPER=~/voz/es-carlfm-x-low.onnx python3 scripts/grabar-videos.py http://localhost:3000 kitchen
```

Se guardan en `public/documentales/` y aparecen solos en `/documentales` y en la ficha del caso.

## Documentos oficiales

`/documentos` lista todos los documentos oficiales que citan las fichas. Para guardar una copia de los PDF públicos (BOE, Banco de España, tribunales) con su huella SHA-256, ejecuta en el servidor antes de compilar:

```bash
node scripts/descargar-documentos.mjs
```

Solo descarga PDF de dominios oficiales y se sirven como descarga, nunca dentro de la web.

## Conectar Supabase

1. Crea un proyecto en Supabase y ejecuta `supabase/schema.sql` en el editor SQL.
2. Copia la URL y la clave **anon** en `.env.local` (`SUPABASE_URL`, `SUPABASE_ANON_KEY`). Nunca la `service_role`.
3. Pon una cadena larga y aleatoria en `IP_HASH_SALT` (`openssl rand -hex 32`).
4. Da de alta a los editores: crea el usuario en Supabase Auth y añade su id a la tabla `editores`.

Con esto el formulario de rectificación ya guarda en la base de datos. Los casos siguen leyéndose de `lib/data` hasta que se carguen en Supabase y se cambie `lib/consultas.ts`.

## Desplegar en tu VPS

En un VPS Ubuntu con Node 20 o superior (aunque ya tenga otras webs):

```bash
cd ~ && git clone <tu-repo> sinbando && cd sinbando
bash deploy/instalar.sh
```

Para actualizar:

```bash
cd ~/sinbando && git pull && node scripts/descargar-documentos.mjs && npm ci && npm run build && pm2 restart sinbando
```

El script pide el dominio, comprueba que el DNS apunta al VPS, busca un puerto libre, compila, arranca con PM2, añade un sitio nuevo en nginx sin tocar los demás y saca el certificado HTTPS. Opcionalmente protege la web con usuario y contraseña mientras está en pruebas.

No toca el cortafuegos. Si activas `ufw`, permite antes tu puerto de SSH (por ejemplo `sudo ufw allow 2626/tcp`) o te quedarás fuera del servidor.

## Antes de publicar

- [ ] Abogado: aviso legal, privacidad y revisión de las 11 fichas.
- [ ] Descargar cada sentencia del CENDOJ y comprobar penas y fechas.
- [ ] Kitchen: comprobar si ya hay sentencia.
- [ ] Caso 3%: confirmar fecha del juicio.
- [ ] Comprobar dominio y nombres en redes.
- [ ] Erial: comprobar si el Supremo ya ha resuelto el recurso de Zaplana.
- [ ] Mediador: fecha del juicio.
- [ ] Pactos: sustituir el escrutinio provisional del 29-N por el definitivo de la Junta Electoral Central.

## Datos oficiales automáticos (Congreso, Senado y ayuntamientos)

Las secciones **Quién gobierna**, **Votaciones**, **Leyes**, **Congreso**, **Senado** y **Ayuntamientos** se alimentan de datos oficiales que el servidor descarga cada noche:

| Script | Fuente | Qué guarda |
| --- | --- | --- |
| `scripts/importar/congreso.mjs` | Datos abiertos del Congreso | Diputados en activo, todas las votaciones del Pleno con el voto de cada diputado, iniciativas y leyes |
| `scripts/importar/senado.mjs` | Datos abiertos del Senado | Senadores y votaciones del Pleno |
| `scripts/importar/municipios.mjs` | Ministerio de Política Territorial (concejales.redsara.es) | Alcalde y concejales de cada ayuntamiento |
| `scripts/importar/autonomicos.mjs` | Wikidata (CC0) | Diputados de los 17 parlamentos autonómicos en la legislatura actual |

Se guardan en `datos/vivos/` (fuera de git, así `git pull` nunca choca). Mientras no haya importación, la web usa la copia de arranque de `datos/semilla/` (votaciones y diputados de la XV Legislatura).

Para activarlo en el servidor, una sola vez:

```bash
cd ~/sinbando && bash deploy/activar-datos.sh
```

Programa la importación a las 4:37 de cada día y lanza la primera, que tarda entre 20 y 40 minutos. El registro queda en `logs/importar.log`. No hace falta reiniciar la web: lee los ficheros nuevos sola.

Los gobiernos autonómicos y el Gobierno central están en `lib/data/gobiernos.ts` y se revisan a mano.

## Noticias con IA y comentarios

- `scripts/noticias/generar.mjs` lee RSS de fuentes oficiales (Tribunal Supremo, Audiencia Nacional, CGPJ, BOE) y de diez periódicos de
  distintas líneas. Claude Haiku elige lo relevante y Claude Sonnet redacta la nota solo con lo que dicen las fuentes.
  - Oficiales: se publican solas (salvo que la IA pida revisión).
  - Prensa: solo temas que cuentan al menos dos medios distintos; quedan pendientes en `/admin`.
- Activar: poner `ANTHROPIC_API_KEY`, `NOTICIAS_GASTO_MAX_MES` y `ADMIN_CLAVE` en el `.env` y ejecutar `bash deploy/activar-noticias.sh`
  (cron cada 2 horas, log en `logs/noticias.log`). El gasto del mes se ve en `/admin` y se para solo al llegar al límite.
- Comentarios: ejecutar `supabase/comentarios.sql` en Supabase, poner `SUPABASE_SERVICE_ROLE_KEY` en el `.env` y, en Supabase >
  Authentication > URL Configuration, poner la URL de la web como Site URL y añadir `https://TU-DOMINIO/auth/callback` a Redirect URLs.
  Los usuarios entran con un enlace por email; cada comentario pasa un filtro de palabras y una revisión con Claude Haiku.

## Diputados: fotos y logos

Lo normal es subirlas desde `/admin/fotos`, que recorta la imagen y pide autor y licencia. La web enseña iniciales y siglas mientras no haya imágenes. También se pueden copiar a mano en el servidor, sin recompilar:

- Fotos: `datos/vivos/imagenes/fotos/<slug>.jpg` (o .webp, .png). El slug es el final de la dirección de su ficha, por ejemplo `pepa-millan`.
- Crédito obligatorio en `datos/vivos/imagenes/creditos.json`: `{"pepa-millan": "Nombre del autor, CC BY 4.0"}`. Sin crédito, la foto no se muestra.
- Logos: `datos/vivos/imagenes/logos/<clave>.png` (o .webp, .jpg), con las claves `pp`, `psoe`, `vox`, `erc`, `frente-amplio`, `bildu`, `junts`, `adelante`, `compromis`, `pnv`, `bng`, `cc` y `upn`. Son marcas registradas: úsalos solo si tienes permiso o te lo confirma un abogado.

Los cargos y complementos están en `lib/diputados.ts` y `lib/sueldos.ts`. La lista de partida se rehace con `node scripts/importar/diputados-xvi.mjs`.
