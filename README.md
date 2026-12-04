# Mi Críptico

Web app sencilla para crear crípticos, guardarlos en Google Sheets y compartirlos con un enlace para que otras personas los jueguen.

- Google Apps Script + Google Sheets.
- Sin cuentas: cada navegador recibe un identificador anónimo.
- Nombre obligatorio para publicar.
- Enlace directo por críptico.
- Tipos de juego, pistas y segmentos interactivos opcionales.
- Pistas una a una: el jugador elige qué quiere revelar y lleva un contador local.
- Pista de letra: revela una letra de la respuesta cada vez.
- Los crípticos que ya has resuelto se marcan con un borde verde y la etiqueta «Resuelto».
- Pizarra: selecciona palabras, mueve letras y prueba anagramas.
- Vista previa y autoguardado del borrador.
- Moderación básica desde la hoja.

**Archivos principales**

```text
Code.gs          Backend: rutas, validaciones, lectura/escritura en la hoja
Index.html       Interfaz completa: HTML + CSS + JavaScript
appsscript.json  Configuración opcional del proyecto
docs/            Envoltorio para GitHub Pages (enlaces con el mismo dominio)
.github/         Workflow opcional para publicar Pages con una variable de repositorio
README.md        Este documento
```

> Los archivos de referencia de Mini Críptico que usaste para el diseño no forman parte de la app ni se incluyen en el repositorio de GitHub.

---

## 1. Requisitos

- Una cuenta de Google.
- Una hoja de cálculo de Google.
- Permisos para desplegar una aplicación web de Apps Script.

No hace falta instalar nada ni usar npm.

---

## 2. Instalación recomendada: script vinculado a la hoja

Esta es la forma más sencilla. El script queda dentro de la hoja y `SpreadsheetApp.getActiveSpreadsheet()` funciona directamente.

### Paso 1: Crear la hoja

1. Ve a [Google Sheets](https://sheets.google.com).
2. Crea una hoja nueva.
3. Ponle un nombre, por ejemplo `Mi Críptico — Datos`.

### Paso 2: Abrir Apps Script

1. En la hoja, abre **Extensiones → Apps Script**.
2. Se abrirá un proyecto nuevo vinculado a esa hoja.
3. Cambia el nombre del proyecto a `Mi Críptico`.

### Paso 3: Pegar el código

1. Abre `Code.gs` en este repositorio y copia todo su contenido.
2. En Apps Script, abre el archivo `Código.gs` (o `Code.gs`) y pega el contenido.
3. Crea un archivo HTML:
   - Botón **+ → HTML**.
   - Nombre: `Index`.
   - Pega todo el contenido de `Index.html`.
4. Opcional: si quieres usar `appsscript.json`, activa **Configuración del proyecto → Mostrar archivo de manifiesto** y pega el contenido. Si no, no pasa nada: la configuración de despliegue se hace desde la interfaz.

### Paso 4: Preparar la hoja

1. En el editor de Apps Script, selecciona la función `setup` en el desplegable de funciones.
2. Pulsa **Ejecutar**.
3. Google pedirá autorización. Acepta los permisos.
4. Comprueba que en la hoja aparece la pestaña `Cripticos` con los encabezados.

Si aparece un error del tipo “No se encontró la hoja”, revisa que el script esté vinculado a la hoja o configura `SHEET_ID` (ver más abajo).

### Paso 5: Desplegar

1. En Apps Script, pulsa **Implementar → Nueva implementación**.
2. Tipo: **Aplicación web**.
3. Descripción: `MVP`.
4. **Ejecutar como:** `Yo`.
5. **Quién tiene acceso:** `Cualquier persona`.
6. Pulsa **Implementar**.
7. Copia la URL que termina en `/exec`.

Esa URL es tu aplicación. Ábrela y crea un críptico de prueba.

> Importante: “Cualquier persona” permite que los enlaces funcionen sin pedir una cuenta de Google. Si eliges “Cualquier persona con cuenta de Google”, los jugadores tendrán que iniciar sesión.

### Paso 6: guarda la URL de la app (recomendado)

Para que los enlaces internos y los enlaces compartidos usen siempre la URL correcta:

1. Copia la URL completa que termina en `/exec`.
2. En Apps Script, abre **Configuración del proyecto → Propiedades del script**.
3. Añade una propiedad:
   - Nombre: `WEBAPP_URL`
   - Valor: la URL completa `https://script.google.com/macros/s/.../exec`
4. Guarda.

Esto evita un problema conocido de Apps Script en el que `ScriptApp.getService().getUrl()` puede devolver una dirección de implementación que no existe y mostrar “No se puede abrir el archivo en estos momentos”.

### Paso 7 (opcional): enlaces con el mismo dominio usando GitHub Pages

Si quieres que los enlaces compartidos sean del estilo:

```text
https://tu-usuario.github.io/micriptico/?p=ABCD1234
```

en vez de `script.google.com`, usa la carpeta `docs/` de este proyecto como página pública en GitHub Pages.

1. Sube el contenido de `docs/` a un repositorio de GitHub.
2. Edita `docs/config.js` y pon la URL `/exec` de tu implementación.
3. En **Settings → Pages**, publica desde la rama principal y la carpeta `/docs`.
4. Abre la URL de GitHub Pages y crea un críptico desde ahí.

La página de GitHub Pages es solo un envoltorio: carga la app de Apps Script en un iframe y le pasa la dirección pública para que los enlaces se generen con ese dominio. Las instrucciones completas están en `docs/README.md`.

Si no quieres escribir la URL en `config.js`, el proyecto incluye el workflow `.github/workflows/pages.yml`. Si tu repositorio no lo tiene todavía, añádelo desde GitHub o usa la opción de `config.js`. Crea en GitHub la variable `MICRIPTICO_APPS_SCRIPT_URL` con la URL `/exec` y cambia **Settings → Pages → Source** a **GitHub Actions**. El workflow inyecta la URL al publicar; la variable es de compilación, no de ejecución, y la URL sigue siendo pública en el `config.js` desplegado.

Si usas un dominio propio, puedes fijarlo en Apps Script con la propiedad `PUBLIC_BASE_URL`:

```text
PUBLIC_BASE_URL = https://criptico.tudominio.com/
```

Así los enlaces usarán siempre ese dominio, aunque alguien abra la app desde otra dirección.

> La app sigue ejecutándose en Apps Script. GitHub Pages no sustituye a Google Sheets ni al backend; solo cambia la dirección pública y el envoltorio visual.

---

## 3. Cómo usar la app

### Crear un críptico

1. Pulsa **Crear**.
2. Escribe el enunciado, la respuesta y repite la respuesta.
3. Opcionalmente añade:
   - Tipos de juego. Se guardan para filtros futuros, pero no se muestran en el inicio ni al jugar.
   - Pista extra.
   - Explicación.
   - Editor de segmentos: marca palabras o rangos y asígnales Definición, Relleno, Indicador o Conector.
4. Escribe tu nombre. Puedes decidir si se muestra públicamente o aparece como “Anónimo”.
5. Pulsa **Publicar críptico**.
6. Copia el enlace y compártelo.

### Editor de segmentos

El editor aparece antes de la pista y de la explicación. Sirve para marcar las partes del enunciado:

1. Escribe primero el enunciado.
2. En **Palabras**, haz clic en una palabra.
3. Haz un segundo clic en otra palabra para seleccionar un rango.
4. Para seleccionar una parte exacta, cambia a **Rango fino** y selecciona el texto con el ratón o el dedo.
5. Elige el rol: **Definición**, **Relleno**, **Indicador** o **Conector**.
6. Puedes quitar cada segmento desde la lista.

Cada rol puede tener varios fragmentos: varias definiciones, varios indicadores, varios rellenos o varios conectores. Los segmentos no pueden solaparse entre sí. El conector se guarda y se muestra al resolver el críptico, pero no genera una pista automática.

### Jugar

Quien abra el enlace verá el enunciado, la enumeración y las casillas. La enumeración, como `(6)`, aparece al final del enunciado, en la misma línea. Los tipos de juego se guardan, pero no se muestran en el inicio ni al jugar para no dar pistas. Puede escribir la respuesta, comprobarla y pedir pistas. No necesita cuenta.

### Pistas

Al pulsar **Pistas** se abre el menú **Ayuda**:

- Solo se muestran los nombres de las pistas disponibles, no sus textos.
- El jugador elige una: Definición, Indicador, Relleno, Pista extra o Letra.
- La pista se carga y se muestra por separado.
- El contador “Llevas…” se guarda en el navegador.
- **Letra** revela una letra de la respuesta cada vez. Esa casilla queda fija y no se puede borrar, para que el jugador no se quede con un hueco imposible de rellenar.
- Al revelar una pista de Definición, Indicador o Relleno, todos los fragmentos de ese rol se colorean en el enunciado y aparece una pequeña leyenda de colores.
- Si una pista ya se ha visto, aparece marcada como “Vista”, pero se puede volver a leer.

### Pizarra

El botón **Pizarra** abre una mesa de letras para probar anagramas:

- En **Mover letras**, toca una palabra del enunciado para llevar sus letras a la mesa.
- Puedes arrastrar las letras o tocar una y luego otra para reordenarlas.
- Herramientas: **Mezclar**, **Invertir**, **Rueda**, **Deshacer** y **Vaciar**.
- Puedes añadir palabras propias con el campo **Escribe otra palabra…**.
- El estado de la pizarra se guarda en el navegador por críptico.

### Mis crípticos

Aparecen los crípticos creados desde ese navegador. Se identifican mediante un UUID guardado en el navegador y una cookie de respaldo.

En el listado de inicio y en **Mis crípticos**, los que ya has resuelto en este navegador muestran un borde verde y la etiqueta **Resuelto**.

Si se borran los datos del navegador o se usa otro navegador, esa lista se pierde. Los enlaces compartidos siguen funcionando.

---

## 4. Estructura de la hoja

La pestaña `Cripticos` contiene estas columnas:

| Columna | Campo | Contenido |
|---|---|---|
| A | `id` | Código público del críptico |
| B | `enunciado` | Texto de la pista |
| C | `respuesta` | Solución privada |
| D | `tipos` | Tipos separados por `|` |
| E | `definicion` | Fragmento opcional |
| F | `indicador` | Fragmento opcional |
| G | `relleno` | Fragmento opcional |
| H | `ayuda` | Pista general opcional |
| I | `ayuda_definicion` | Ayuda opcional |
| J | `ayuda_indicador` | Ayuda opcional |
| K | `ayuda_relleno` | Ayuda opcional |
| L | `explicacion` | Explicación al acertar |
| M | `autor` | Nombre real |
| N | `autor_id` | UUID del navegador creador |
| O | `mostrar_autor` | `TRUE` o `FALSE` |
| P | `creado_en` | Fecha ISO |
| Q | `activo` | `TRUE` o `FALSE` |
| R | `jugadas` | Contador aproximado |
| S | `resueltos` | Contador aproximado |
| T | `conector` | Primer conector; se muestra al resolver |
| U | `segmentos` | JSON con todos los segmentos: rol y texto |

### Cosas importantes

- **No compartas la hoja** con los jugadores: contiene las respuestas.
- Puedes ocultar o proteger las columnas C–L, T y U (contienen spoilers).
- La columna `segmentos` guarda un JSON con todos los fragmentos; no la edites a mano salvo que sepas lo que haces. La columna `conector` guarda el primer conector para compatibilidad.
- Para retirar un críptico, pon `FALSE` en `activo`.
- Para que un autor aparezca como “Anónimo”, pon `FALSE` en `mostrar_autor`.
- Si editas una respuesta a mano, no hay columnas duplicadas que actualizar: la longitud y la enumeración se calculan desde `respuesta`.
- Los contadores son aproximados; se basan en lo que el navegador marca como primer intento/primer acierto.

---

## 5. Moderación

No hay una cola de revisión previa. El enlace funciona al momento de publicar.

Para moderar:

1. Abre la hoja.
2. Busca la fila del críptico.
3. Cambia `activo` a `FALSE`.
4. El críptico deja de aparecer en el inicio y su enlace muestra “ya no está disponible”.

Si quieres un flujo editorial con aprobación previa, se puede añadir una columna de estado y una vista de administración más adelante.

---

## 6. Exportar a Excel

La base de datos es una hoja de Google, no un archivo `.xlsx` de OneDrive.

Para obtener una copia en Excel:

1. Abre la hoja.
2. **Archivo → Descargar → Microsoft Excel (.xlsx)**.

Eso genera una copia. No es una sincronización automática con el archivo exportado.

Si necesitas escribir en un Excel real de OneDrive en tiempo real, haría falta Microsoft Graph/Azure y otro tipo de backend.

---

## 7. Actualizar la app

Cada vez que cambies `Code.gs` o `Index.html`:

1. Guarda los cambios en Apps Script.
2. Ve a **Implementar → Gestionar implementaciones**.
3. Pulsa el lápiz de la implementación existente.
4. En **Versión**, elige **Nueva versión**.
5. Pulsa **Implementar**.

Así se conserva la misma URL `/exec` y los enlaces compartidos siguen funcionando.

> No crees una implementación nueva para cada cambio si ya compartiste enlaces: la URL cambiaría.

> Si vienes de una versión anterior, vuelve a ejecutar `setup()` una vez. Añadirá las columnas `conector` (T) y `segmentos` (U) al final, sin mover los datos existentes.

La URL `/dev` solo la puede abrir el propietario y sirve para probar. No la compartas.

---

## 8. Script independiente (opcional)

Si no quieres vincular el script a la hoja:

1. Crea un proyecto en [script.google.com](https://script.google.com).
2. Pega `Code.gs` e `Index.html`.
3. Abre **Configuración del proyecto → Propiedades del script**.
4. Añade `SHEET_ID` con el ID de tu hoja.
   - El ID es la parte que hay entre `/d/` y `/edit` en la URL de la hoja.
5. Ejecuta `setup()` y despliega.

La opción vinculada es más sencilla y evita configurar el ID.

---

## 9. Configuración y límites

Puedes ajustar estos valores al principio de `Code.gs`:

- `SHEET_NAME`: nombre de la pestaña.
- `TIPOS`: lista de tipos de juego.
- `LIMITE_CREACIONES`: máximo de creaciones por navegador.
- `LIMITE_SEGUNDOS`: ventana del límite (3600 = una hora).
- Longitudes máximas y mínimas de nombre, enunciado, respuesta, pistas, etc.

Por defecto:

- 5 creaciones por hora y navegador.
- Respuestas de una palabra, 2–20 letras.
- Se admiten Ñ y tildes; las tildes no se exigen al comprobar.
- La Ñ y la N se consideran letras distintas.

---

## 10. Problemas habituales

### “No se pudo conectar con Google Apps Script”

Estás abriendo el HTML como archivo local o desde otro sitio sin cargar la app real. La app tiene que ejecutarse desde la URL `/exec` de Apps Script. Si usas GitHub Pages, comprueba que `docs/config.js` apunta a esa URL y que la implementación permite insertarse en un iframe.

### `setup()` dice “No se encontró la hoja”

Ese error aparece cuando el proyecto de Apps Script no está vinculado a ninguna hoja. `SpreadsheetApp.getActiveSpreadsheet()` devuelve `null` en proyectos independientes.

Tienes dos soluciones.

**Solución A: usar `SHEET_ID` (la más rápida si ya pegaste el código en un proyecto independiente)**

1. Abre tu hoja de cálculo.
2. Copia el ID que aparece en la URL entre `/d/` y `/edit`:
   - `https://docs.google.com/spreadsheets/d/ESTE_ES_EL_ID/edit`
3. En Apps Script, abre **⚙ Configuración del proyecto → Propiedades del script**.
4. Añade una propiedad:
   - Nombre: `SHEET_ID`
   - Valor: el ID copiado.
5. Guarda y ejecuta `setup()` otra vez.

**Solución B: crear el script vinculado a la hoja**

1. Abre la hoja de cálculo.
2. Ve a **Extensiones → Apps Script**.
3. Pega de nuevo `Code.gs` e `Index.html` en ese proyecto vinculado.
4. Ejecuta `setup()`.
5. Despliega ese proyecto.

No hace falta borrar la hoja ni empezar de cero. Si usas la Solución A, el proyecto puede seguir siendo independiente.

### “No existe la hoja Cripticos”

Ejecuta `setup()` una vez desde el editor.

### “No se encontró la hoja”

El script no está vinculado a la hoja y no existe `SHEET_ID`. Usa la instalación recomendada o configura la propiedad.

### “No se pudo generar el enlace”

Abre la app desde la URL `/exec` de la implementación o desde su página de GitHub Pages (no desde el editor ni desde un archivo local). Si tu despliegue no expone la URL automáticamente, añade una propiedad de script llamada `WEBAPP_URL` con la URL completa que termina en `/exec`. Si usas GitHub Pages, añade también `PUBLIC_BASE_URL` con la URL pública si quieres que sea siempre la misma.

### “No se puede abrir el archivo en estos momentos”

Es un mensaje de Google, no de la app. Revisa en este orden:

1. Que estés abriendo la URL de la **implementación web** (`https://script.google.com/macros/s/.../exec`), no la URL del editor ni la de la hoja.
2. Que la implementación exista en **Implementar → Gestionar implementaciones** y esté configurada con **Ejecutar como: Yo** y **Quién tiene acceso: Cualquier persona**.
3. Que la URL esté completa. No cortes el ID de implementación.
4. Prueba con tu cuenta iniciada y también en incógnito.
   - Si con tu cuenta funciona pero en incógnito no, el problema es el acceso anónimo o una restricción de Google Workspace.
   - Si falla en ambos, revisa **Apps Script → Ejecuciones** para ver si `doGet` llega a ejecutarse.
5. Si el error aparece al pulsar un enlace dentro de la app o al abrir un enlace copiado, configura `WEBAPP_URL` con la URL correcta que termina en `/exec` y, si usas GitHub Pages, `PUBLIC_BASE_URL` con tu URL pública (ver paso 6 y paso 7 de instalación).

Si usas una cuenta de trabajo o estudio y el acceso anónimo está bloqueado, prueba a desplegar con una cuenta personal de Gmail o consulta con el administrador.

### El enlace pide iniciar sesión

Revisa la implementación: **Ejecutar como: Yo** y **Quién tiene acceso: Cualquier persona**. Si usas Google Workspace, el administrador puede bloquear el acceso anónimo.

### He cambiado el código y no se ve

Publica una **nueva versión** de la implementación y recarga con caché limpia.

### El botón Copiar no funciona

Algunos navegadores bloquean el portapapeles dentro de iframes. La app intenta un método alternativo y, si falla, selecciona el enlace para que lo copies a mano.

### “Mis crípticos” aparece vacío

El identificador es del navegador. Si borraste los datos, usaste modo incógnito o cambiaste de dispositivo, esa lista no se conserva. Los enlaces de los crípticos siguen funcionando.

### El enlace de WhatsApp no muestra el enunciado

Apps Script sirve la página dentro de un iframe. Los rastreadores de WhatsApp no leen el contenido dinámico y muestran una vista previa genérica. El enlace funciona igual.

---

## 11. Seguridad, privacidad y rendimiento

- **Para que las pistas y la comprobación sean instantáneas**, al abrir un críptico se descargan en el navegador todos sus datos: pistas, fragmentos, explicación y respuesta.
- La interfaz no muestra la respuesta hasta que se acierta, pero alguien con conocimientos técnicos puede inspeccionar la respuesta o las pistas en el navegador. Es un juego casual; no lo uses para concursos con premios o datos sensibles.
- La comprobación se hace en local. En segundo plano se envía un aviso al servidor para actualizar los contadores; la interfaz no espera esa respuesta.
- Las pistas se siguen mostrando una a una en la interfaz, aunque sus textos ya estén en el navegador.
- La hoja es privada; solo la abre el propietario del script.
- El nombre es obligatorio, pero puede ocultarse públicamente.
- No se piden correos, contraseñas ni datos de cuenta.
- El UUID del navegador no es autenticación: sirve para reconocer el navegador y mostrar “Mis crípticos”.
- El borrador local puede contener la respuesta en el dispositivo del creador. Se borra al publicar, pero conviene limpiarlo si se usa un ordenador compartido.
- Cualquiera puede crear contenido público; si la app crece, añade más moderación o login.

### Rendimiento

- Al abrir un críptico se hace **una sola llamada** al servidor y se guarda todo lo necesario en memoria.
- Descubrir pistas, revelar letras y comprobar la respuesta es inmediato, sin esperar a Apps Script.
- Los contadores de jugadas y resueltos se actualizan en segundo plano; si esa llamada falla, la partida no se bloquea.

---

## 12. Prueba rápida después de desplegar

1. Abre la URL `/exec` en una ventana de incógnito. No debe pedir login.
2. Crea un críptico con nombre.
3. Copia el enlace.
4. Ábrelo en otra ventana de incógnito.
5. Comprueba que:
   - Se ve el enunciado y las casillas.
   - Una respuesta incorrecta no revela la solución.
   - Una respuesta correcta muestra la solución y la explicación.
   - El menú **Pistas** solo muestra los nombres; cada pista se revela al elegirla.
   - La pista de letra rellena una sola casilla.
6. Abre **Mis crípticos** desde el navegador donde creaste el críptico.
7. Comprueba que la hoja tiene la fila y que `activo = TRUE`.
8. Cambia `activo` a `FALSE` y verifica que el enlace deja de funcionar.
9. Si usas GitHub Pages, repite la prueba abriendo la URL de Pages. El enlace copiado debe empezar por el dominio público configurado (GitHub Pages o tu dominio propio) y no por `script.google.com`.

---

## 13. Limitaciones conocidas

- Apps Script no es un backend de alta concurrencia; está pensado para uso pequeño o medio.
- La URL directa de Apps Script es larga. Con GitHub Pages puedes usar una URL más corta, aunque la app siga cargándose dentro de un iframe.
- La vista previa de WhatsApp es genérica.
- Las respuestas de varias palabras `(3,4)` no están incluidas en esta versión.
- No hay edición ni borrado desde la web; se hace desde la hoja.
- No hay login ni recuperación de “Mis crípticos” si se pierde el navegador.
- El almacenamiento local dentro del iframe de Apps Script puede variar según el navegador; se usa una cookie de respaldo. Si ambos fallan, el UUID dura solo la sesión. En GitHub Pages, el envoltorio intenta conservar el UID en su propio almacenamiento y pasarlo a la app.
- GitHub Pages solo aloja el envoltorio: la app, la hoja y las respuestas siguen en Google.

---

## 14. Inspiración

La mecánica de juego está inspirada en la experiencia de [Mini Críptico](https://minicriptico.com/): pista con enumeración, casillas por letra, comprobación, pistas y explicación.

El diseño, los textos y el código de esta app son propios. No se copian pistas, textos ni assets de Mini Críptico.
