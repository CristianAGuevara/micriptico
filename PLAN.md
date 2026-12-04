# Mi Críptico — plan de implementación

> **Estado:** implementado en `Code.gs`, `Index.html`, `appsscript.json` y `README.md`. La app ya está desplegada y funcionando.
>
> **Actualización posterior:** el editor de segmentos se ha implementado de forma interactiva. Se pueden seleccionar palabras, rangos de palabras o rangos finos y asignarles **Definición, Relleno, Indicador o Conector**, con varios fragmentos por rol. El editor aparece antes de las pistas y de la explicación. Se añadieron `conector` (T) y `segmentos` (U) al final de la hoja para no mover los datos existentes.
>
> También se implementaron las pistas una a una en el menú **Ayuda** (incluida la pista de letra), el coloreado del fragmento revelado en el enunciado y la **Pizarra** con letras movibles, herramientas y palabras propias.
>
> Para reducir la latencia, `obtenerCriptico` descarga todos los datos del críptico en una sola llamada: pistas, fragmentos, explicación y respuesta. La comprobación, las pistas y las letras se resuelven en el navegador; los contadores se actualizan en segundo plano.
>
> **Actualizado con el formulario real de Mini Críptico y la captura.**
> Se añaden: tipos de juego, editor interactivo de segmentos, pistas de ayuda, perfil de autor con opción de anonimato, vista previa en vivo, autoguardado local y pestañas móviles.
> Se mantiene la publicación inmediata y el enlace compartible, en lugar del flujo editorial de “enviar a revisión”.

---

## 1. Objetivo

Crear una web sencilla, mobile-first, donde cualquiera pueda:

1. Entrar sin registrarse.
2. Recibir un identificador anónimo guardado en su navegador.
3. Crear un críptico poniendo obligatoriamente su nombre.
4. Copiar un enlace para que otra persona juegue ese críptico concreto.
5. Resolver crípticos de otras personas desde el enlace.

La base de datos será una hoja de cálculo de Google y la aplicación se servirá con Google Apps Script.

---

## 2. Referencia: el formulario de Mini Críptico

### Qué hay en la referencia

El formulario guardado incluye:

- **La pista:** enunciado, respuesta y tipos de juego.
- **Anatomía:** explicación del desglose y marcado de definición, relleno e indicador sobre el enunciado.
- **Pistas de ayuda:** una ayuda por cada segmento marcado, con botones de “Predeterminado”, y pistas extra opcionales.
- **Tu perfil de autor:** correo de la cuenta, nombre y casilla “Quiero mostrar mi nombre en la pista”.
- **Notas al editor.**
- **Vista previa lateral** con el enunciado, casillas por letra, botones de comprobar, pizarra y pistas, y la firma “Pista creada por…”.
- **Guardado local** del formulario mientras se escribe.
- **Pestañas Formulario / Vista previa** en móvil.
- **Flujo editorial:** solo una pista al día, revisión del equipo y cola de publicación.

La referencia está pensada para enviar pistas al reto diario. Nuestro caso es distinto: el creador publica y comparte su propio enlace al momento. Por eso adoptamos la estructura y la experiencia, pero simplificamos el flujo editorial.

### Qué adoptamos, qué simplificamos y qué no

| En Mini Críptico | En Mi Críptico |
|---|---|
| Enunciado | Igual, obligatorio |
| Respuesta | Igual, obligatoria, más un campo de repetición para evitar errores |
| Tipos de juego | Chips opcionales, varios seleccionables |
| Explicación del desglose | Campo opcional; se muestra al acertar |
| Marcar segmentos en el enunciado | Editor interactivo por palabras o rango fino, con roles Definición, Relleno, Indicador y Conector |
| Pistas de ayuda por segmento | Campos opcionales; si faltan, se genera una ayuda genérica con el fragmento |
| Pistas extra | Una pista general en la v1; varias pistas en la v2 |
| Perfil de autor con correo | Solo nombre; sin cuenta ni correo |
| Mostrar nombre | Casilla opcional; si se desmarca, se publica como “Anónimo” |
| Notas al editor | No, porque no hay revisión editorial |
| Revisión antes de publicar | Publicación inmediata; moderación posterior con `activo = FALSE` |
| Una pista al día | Límite anti-spam de 5 creaciones por hora y navegador |
| Vista previa | Sí, en vivo; dos columnas en escritorio y pestañas en móvil |
| Guardado local | Sí, borrador automático en el navegador |
| Pizarra | Mesa de letras: selección de palabras, letras movibles, herramientas y palabras propias |
| Diseño y textos | Solo inspiración de estructura; diseño y contenido originales |

### Mecánica de juego que tomamos

- Pista con enumeración: `(6)`.
- Casillas por letra.
- Botón **Comprobar**.
- Menú de pistas: el jugador elige una y se revela por separado; incluye pista de letra.
- Explicación de la solución al acertar.
- Firma del autor o “Anónimo”.
- Listado de crípticos para seguir jugando.

---

## 3. Alcance

### Núcleo del MVP

- Página de inicio con los últimos crípticos.
- Crear críptico desde la propia web.
- Nombre obligatorio para publicar.
- Enunciado, respuesta y repetición de respuesta.
- Tipos de juego opcionales.
- Pista general opcional.
- Explicación opcional.
- Casilla “Mostrar mi nombre”.
- Vista previa en vivo.
- Autoguardado del borrador.
- Guardado en Google Sheets.
- Enlace directo para jugar cada críptico.
- Copiar enlace y compartir por WhatsApp.
- Jugar con casillas, comprobar respuesta y ver pistas.
- Identificador anónimo en el navegador.
- Sección **Mis crípticos**.
- Moderación básica desde la hoja (`activo = FALSE`).
- Límite anti-spam.

### Avanzado opcional, dentro de la misma app

Estos campos no son obligatorios. El creador puede ignorarlos y publicar igualmente.

- Editor de segmentos: definición, relleno, indicador y conector.
- Explicación del desglose.
- Pistas personalizadas por segmento.
- Pizarra para probar anagramas con las letras del enunciado.

### Fuera del MVP

- Cuentas, contraseñas, correo o login con Google.
- Editar o borrar crípticos desde la web.
- Cola de revisión editorial.
- Límite estricto de una pista al día.
- Respuestas de varias palabras `(3,4)`.
- Edición posterior de segmentos ya publicados.
- Múltiples pistas extra.
- Estadísticas exactas por usuario.
- Crucigramas, minis, retos diarios o clasificaciones.
- Comentarios, likes o seguidores.
- Filtros y buscador por tipo de juego.
- Dominio propio y enlaces cortos.
- Sincronización en tiempo real con un `.xlsx` de OneDrive.

---

## 4. Decisión importante: Google Sheets, no un Excel local

Apps Script trabaja de forma nativa con **Google Sheets**, no con un archivo `.xlsx` de OneDrive o del escritorio.

La opción sencilla y recomendada es:

- La base de datos será una hoja de Google llamada `Cripticos`.
- El script estará **vinculado** a esa hoja.
- La hoja se puede abrir como una hoja de cálculo normal, editar a mano y descargar como `.xlsx` cuando quieras.
- La hoja será privada: solo la verá el propietario. Los jugadores solo ven la web.

Si necesitas obligatoriamente un Excel real con escritura en tiempo real, haría falta Microsoft Graph/Azure y otro tipo de backend. Eso deja de ser un proyecto sencillo de Apps Script.

---

## 5. Cómo se juega

### Desde un enlace compartido

`https://script.google.com/macros/s/.../exec?p=K7M2QX9P`

La página muestra:

- Enunciado del críptico.
- Enumeración calculada, por ejemplo `(6)`.
- Casillas, una por letra.
- Autor o "Anónimo".
- Los tipos de juego se guardan para filtros futuros, pero no se muestran.
- Botón **Comprobar**.
- Botón **Pistas**, siempre disponible porque la pista de letra siempre lo está.
- Botón **Pizarra**, que abre la mesa de letras.

Al escribir:

- Se puede escribir letra a letra.
- Las letras se pasan a mayúsculas.
- Se puede pegar la respuesta completa.
- Al pulsar **Comprobar**, se valida en el servidor.
- Si falla: mensaje neutro, sin revelar la respuesta.
- Si acierta: se muestra la respuesta, la explicación y el desglose anatómico, si existe.

### Menú de pistas

El botón **Pistas** abre el menú **Ayuda**. No se muestran todos los textos a la vez:

- El jugador ve los nombres disponibles: Indicador, Relleno, Definición, Pista extra y Letra.
- Al elegir una, se carga solo esa pista y se muestra en el detalle.
- Al revelar una pista de definición, indicador o relleno, el fragmento se colorea en el enunciado y se añade a la leyenda.
- **Letra** revela una letra de la respuesta cada vez. La casilla queda fija y no se puede borrar.
- El contador “Llevas…” se guarda en el navegador.
- Las pistas ya vistas se marcan como “Vista” y se pueden releer.

Contenido de cada pista:

- **Definición:** el fragmento y una ayuda.
- **Indicador:** el fragmento y una ayuda.
- **Relleno:** el fragmento y una ayuda.
- **Pista extra:** un consejo general.
- **Letra:** una letra concreta de la respuesta.

Si el creador no escribió una ayuda para un segmento, la app genera una frase genérica usando el fragmento. La pista no revela la respuesta completa.

### Pizarra

El botón **Pizarra** abre una pizarra local para probar anagramas:

- **Mover letras:** toca palabras del enunciado para llevar sus letras a la mesa.
- Las letras se pueden arrastrar o mover tocando una y luego otra.
- Herramientas: **Mezclar**, **Invertir**, **Rueda**, **Deshacer** y **Vaciar**.
- Campo para añadir palabras propias.
- El estado se guarda en `localStorage` por críptico.

### Desde la página de inicio

- Lista de los últimos crípticos.
- Cada tarjeta muestra enunciado, autor o "Anónimo", longitud, fecha y veces jugado/resuelto.
- Botón **Jugar**.
- Botón **Crear críptico**.
- Enlace **Mis crípticos**.
- Sin filtros en la v1; los tipos se guardan pero no se muestran para no dar pistas.

---

## 6. Cómo se crea

La creación ocurre en la propia web, no en Apps Script ni en la hoja.

### Layout

- **Escritorio:** dos columnas.
  - Izquierda: formulario.
  - Derecha: vista previa fija mientras se hace scroll.
- **Móvil:** pestañas **Formulario** y **Vista previa**.
- Ancho máximo de la pantalla de creación: 1.050–1.150 px.
- El resto de pantallas pueden quedarse en 720 px.

### Wireframe

```text
┌─ Formulario ─────────────────────────┬─ Vista previa ──────────────┐
│ La pista                             │ Pista creada por Ana        │
│ Enunciado [......................]   │ Enunciado...                │
│ Respuesta [..........]               │ (6)                         │
│ Repetir respuesta [..........]       │ [ ][ ][ ][ ][ ][ ]          │
│ Tipos de juego: (chips opcionales)   │ [ Comprobar ]  [ Pistas ]   │
│                                      │                             │
│ Segmentos del críptico               │                             │
│  [Palabras] [Rango fino]             │                             │
│  Enunciado con palabras marcadas     │                             │
│  «fragmento» → roles                 │                             │
│  Lista de segmentos + Quitar         │                             │
│                                      │                             │
│ Pistas y explicación                 │                             │
│  Pista extra [...................]   │                             │
│  Explicación [...................]   │                             │
│  Personalizar ayudas por segmento ▸  │                             │
│                                      │                             │
│ Tu perfil de autor                   │                             │
│  Nombre [..............]             │                             │
│  [x] Mostrar mi nombre               │                             │
│                                      │                             │
│ [ Publicar críptico ]                │                             │
└──────────────────────────────────────┴─────────────────────────────┘
```

### 6.1. Datos básicos

| Campo | Obligatorio | Límite | Detalle |
|---|---:|---:|---|
| Tu nombre | Sí | 2–30 caracteres | Se guarda como autor; puede ocultarse públicamente |
| Enunciado | Sí | 10–200 caracteres | Sin enumeración; la app la añade |
| Respuesta | Sí | 2–20 letras | Una palabra; admite Ñ y acentos |
| Repetir respuesta | Sí | 2–20 letras | Evita publicar una respuesta con errores |

La app muestra la enumeración en vivo: `(6)`.

### 6.2. Tipos de juego

Chips opcionales, varios seleccionables:

- Anagrama
- Palabra escondida
- Selector
- Reverso
- Contenedor
- Sustracción
- Homófono / Onomatopeya
- Doble definición
- Definición críptica
- Sustitutos / Misceláneas

No son obligatorios. Si el creador no sabe qué tipo es, puede dejarlo vacío. Se guardan como etiquetas y se muestran en el críptico y en las tarjetas.

### 6.3. Pistas y explicación

| Campo | Obligatorio | Límite | Detalle |
|---|---:|---:|---|
| Pista extra | No | 10–200 caracteres | Consejo general; se muestra al pulsar **Pistas** |
| Explicación del desglose | No | 20–500 caracteres | Se muestra al acertar |

### 6.4. Editor de segmentos

Es opcional y aparece **antes** de las pistas y de la explicación.

El creador puede:

- Seleccionar palabras completas con un clic.
- Hacer un segundo clic en otra palabra para marcar un rango.
- Cambiar a **Rango fino** para seleccionar una parte exacta del texto.
- Asignar el fragmento a **Definición**, **Relleno**, **Indicador** o **Conector**.
- Ver los segmentos marcados en colores y quitarlos con **Quitar**.

Reglas:

- Cada rol puede tener varios fragmentos: varias definiciones, indicadores, rellenos o conectores.
- Los fragmentos deben aparecer dentro del enunciado.
- Los segmentos no pueden solaparse entre sí.
- Si se rellena una ayuda por rol, debe existir al menos un fragmento de ese rol.
- Las ayudas personalizadas son opcionales; si faltan, se genera una frase genérica que incluye todos los fragmentos del rol.
- Al acertar, se muestra el desglose con todos los fragmentos.
- Al pedir una pista de rol, se muestran todos sus fragmentos y se colorean todos en el enunciado.
- Las columnas `conector` (T) y `segmentos` (U) se añadieron al final para conservar los datos existentes. `segmentos` guarda el JSON completo.

### 6.5. Perfil de autor

- **Tu nombre:** obligatorio.
- **Mostrar mi nombre:** casilla marcada por defecto.
  - Marcada: se muestra “Críptico de Ana” o “Pista creada por Ana”.
  - Desmarcada: se muestra “Anónimo”.
  - El nombre se guarda igualmente en la hoja para el registro privado.
- Sin correo, sin contraseña y sin cuenta.
- El nombre se recuerda en el navegador para la próxima creación, pero el campo sigue siendo obligatorio.

### 6.6. Vista previa

La vista previa se actualiza mientras se escribe:

- Enunciado.
- Enumeración según la respuesta.
- Casillas por letra.
- Firma del autor o “Anónimo”.
- Tipos de juego.
- Botón **Comprobar** que valida localmente para probar el críptico.
- Botón **Pistas** que muestra los nombres de las pistas disponibles, no todos los textos.
- No crea ninguna fila ni envía datos al servidor.

En móvil, las pestañas conservan el estado del formulario al cambiar.

### 6.7. Autoguardado del borrador

- Guarda el formulario en `localStorage` mientras se escribe, con un pequeño retraso.
- Muestra “Borrador guardado en este navegador”.
- Al volver a abrir la pantalla de creación, restaura el borrador.
- Al publicar correctamente, borra el borrador.
- Si el navegador bloquea el almacenamiento, la función se desactiva sin romper el formulario.
- Aviso: el borrador incluye la respuesta y se guarda en el dispositivo del creador. En un ordenador compartido, conviene borrarlo al terminar.

### 6.8. Reglas de la respuesta en la v1

- Una sola palabra.
- Letras de la A a la Z y Ñ.
- Se ignoran tildes al comprobar: `CANCION` acierta con `CANCIÓN`.
- La Ñ y la N se consideran letras distintas, como en Mini Críptico.
- No se admiten espacios, guiones ni signos en la respuesta.
- La enumeración y la longitud se calculan desde la respuesta.

Las respuestas de varias palabras se pueden añadir después sin rehacer la base de datos, pero cambian las casillas y la enumeración. Es mejor dejarlo para la v2.

### 6.9. Flujo de creación

1. El usuario pulsa **Crear críptico**.
2. Rellena el formulario. El borrador se guarda localmente.
3. La vista previa se actualiza.
4. Al publicar, el servidor valida de nuevo todo.
5. Se crea un ID público aleatorio de 8 caracteres.
6. Se guarda la fila en la hoja.
7. Se borra el borrador.
8. Se muestra una pantalla de éxito con:
   - Enlace para jugar.
   - Botón **Copiar enlace**.
   - Botón **Compartir por WhatsApp**.
   - Botón **Jugar ahora**.
   - Botón **Crear otro**.
   - Enlace a **Mis crípticos**.

### 6.10. Lo que no copiamos del flujo editorial

- **Revisión previa:** no habrá cola de aprobación en la v1. El enlace funciona inmediatamente. El propietario puede ocultar un críptico desde la hoja con `activo = FALSE`.
- **Una pista al día:** no se aplica; se usa un límite anti-spam de 5 por hora y navegador.
- **Correo y cuenta:** no se piden.
- **Notas al editor:** no existen sin revisión.
- **Marcado obligatorio de segmentos:** en nuestra app es opcional.

Si más adelante quieres un modo editorial, se puede añadir un estado `pendiente/aprobado/rechazado` y una vista de administración. No es necesario para el primer MVP.

---

## 7. Identificador del navegador

### Qué es

Un UUID anónimo, por ejemplo:

`6f1c2a9e-7b3d-4c8a-9e21-2f7a4b1c8d90`

No es una cuenta ni una contraseña. Es solo una forma de reconocer el navegador.

### Dónde se guarda

- Clave principal: `localStorage["mc_uid"]`.
- Respaldo: cookie `mc_uid` del propio iframe de Apps Script.
- Si el navegador bloquea ambos, el ID dura solo la sesión actual.

### Cómo se usa

- Al crear: se guarda en la columna `autor_id`.
- En **Mis crípticos**: se filtra por ese `autor_id`.
- En el navegador: se guarda el nombre del autor, el borrador de creación, los crípticos resueltos y las pizarras.

### Limitaciones que hay que asumir

- El ID es del navegador, no de la persona.
- Si se borran datos del navegador, se pierde el acceso a **Mis crípticos**.
- En modo incógnito puede desaparecer al cerrar.
- Si dos personas usan el mismo navegador, comparten identificador.
- Si se desmarca “Mostrar mi nombre”, el nombre sigue en la hoja, pero no se muestra públicamente.

Para el MVP es suficiente. Más adelante se puede añadir un código de recuperación o login con Google.

### Aviso técnico

Apps Script sirve el HTML dentro de un iframe. `localStorage` debería funcionar en el modo IFRAME actual, pero algunos navegadores o el modo privado pueden bloquear el almacenamiento de terceros. Por eso:

- Guardaremos también una cookie de respaldo.
- Lo probaremos en la primera fase, antes de construir toda la app.
- Si no funcionara en el navegador objetivo, habría que cambiar la estrategia de identificación.
- El autoguardado y la pizarra también dependen de `localStorage`; si falla, se desactivan sin romper el resto.

---

## 8. Arquitectura

```text
Navegador
├── HTML + CSS + JavaScript (HtmlService)
├── localStorage / cookie: mc_uid, borrador, resueltos, pizarra
└── google.script.run
        │
        ▼
Google Apps Script (Code.gs)
├── doGet: decide la vista y sirve el HTML
├── validaciones y reglas del juego
├── generación de pistas genéricas
├── LockService: evita choques al escribir
└── CacheService: límite de creación
        │
        ▼
Google Sheet "Cripticos"
```

### Por qué así

- `google.script.run` ya viene incluido y evita problemas de CORS.
- No hace falta React, Vue ni un servidor externo.
- La hoja es fácil de revisar y moderar a mano.
- El despliegue es gratuito para uso pequeño/medio.

### Limitaciones de Apps Script

- La URL es larga.
- Las respuestas tardan más que en una web tradicional (normalmente entre 0,5 y 2 segundos).
- La página se sirve dentro de un iframe.
- Los parámetros de la URL no siempre son accesibles desde el JavaScript del iframe: hay que leerlos en el servidor e inyectarlos en el HTML.
- Los enlaces internos deben llevar `target="_top"` o usar `<base target="_top">`.
- Cada cambio de código requiere volver a desplegar una versión.
- No es ideal para miles de usuarios concurrentes.
- El contenido no se indexa bien en Google, porque va dentro del iframe.

---

## 9. Modelo de datos

Hoja: `Cripticos`

| Columna | Campo | Ejemplo | Notas |
|---|---|---|---|
| A | `id` | `K7M2QX9P` | 8 caracteres aleatorios, sin vocales ambiguas |
| B | `enunciado` | `Quitar el corazón...` | Sin enumeración |
| C | `respuesta` | `MOLESTO` | Privada; nunca se envía antes de acertar |
| D | `tipos` | `Anagrama\|Reverso` | Etiquetas separadas por `\|`; opcional |
| E | `definicion` | `molesto` | Fragmento del enunciado; opcional |
| F | `indicador` | `Quitar el corazón a` | Fragmento del enunciado; opcional |
| G | `relleno` | `un animal capturado del mar` | Fragmento del enunciado; opcional |
| H | `ayuda` | `Piensa en un sinónimo...` | Pista general; opcional |
| I | `ayuda_definicion` | `La definición es...` | Opcional |
| J | `ayuda_indicador` | `El indicador es...` | Opcional |
| K | `ayuda_relleno` | `El relleno es...` | Opcional |
| L | `explicacion` | `Se quita el centro...` | Se muestra al acertar; opcional |
| M | `autor` | `Ana` | Nombre real para el registro |
| N | `autor_id` | `6f1c...` | UUID del navegador creador |
| O | `mostrar_autor` | `TRUE` | Si es FALSE, la web muestra “Anónimo” |
| P | `creado_en` | `2026-12-03T18:20:00.000Z` | Fecha ISO |
| Q | `activo` | `TRUE` | Moderación; si es FALSE no se lista ni se juega |
| R | `jugadas` | `12` | Métrica aproximada |
| S | `resueltos` | `7` | Métrica aproximada |
| T | `conector` | `que` | Primer conector; se muestra al resolver |
| U | `segmentos` | `[{"rol":"indicador","texto":"nace como"}]` | JSON con todos los segmentos |

### Reglas

- La fila 1 son los encabezados.
- La enumeración y la longitud se calculan desde `respuesta`; no se guardan duplicadas.
- La hoja no se comparte con los jugadores.
- Las columnas C-L, T y U contienen spoilers y pueden ocultarse o protegerse.
- `activo` permite retirar un críptico sin borrar la fila.
- `mostrar_autor` controla solo la parte pública; el nombre se conserva en la hoja.
- No se guardan correos, contraseñas ni datos de cuenta.
- Los tipos se validan contra una lista cerrada; no se acepta texto libre.
- Los fragmentos de anatomía deben aparecer dentro del enunciado.
- Si se rellena una ayuda por segmento, debe existir su fragmento.
- No se guardan notas al editor en la v1.

### Protección básica

- Validar todo en el servidor, no solo en el navegador.
- Escapar el texto del usuario al mostrarlo.
- Evitar que un texto que empieza por `=`, `+`, `-` o `@` se interprete como fórmula en la hoja.
- Usar `LockService` al crear filas y actualizar contadores.
- Limitar la creación a 5 crípticos por hora y por navegador con `CacheService`.

---

## 10. Funciones del servidor

### `doGet(e)`

- Lee `e.parameter.vista` y `e.parameter.p`.
- Valida la ruta.
- Sirve `Index.html`.
- Inyecta en el HTML la vista, el ID y la URL base de la web app.
- No inyecta la respuesta, la explicación, las pistas ni la anatomía.

### `setup()`

- Se ejecuta una vez desde el editor.
- Crea la hoja `Cripticos` si no existe.
- Escribe los encabezados.
- Da formato básico: negrita, fila congelada, anchos.
- Deja preparada la hoja para empezar.

### `crearCriptico(datos)`

Entrada:

```js
{
  uid: "6f1c...",
  autor: "Ana",
  mostrarAutor: true,
  enunciado: "Quitar el corazón...",
  respuesta: "MOLESTO",
  confirmacion: "MOLESTO",
  tipos: ["Sustracción", "Definición críptica"],
  definicion: "molesto",
  indicador: "Quitar el corazón a",
  relleno: "un animal capturado del mar",
  conector: "es",
  segmentos: [
    { rol: "definicion", texto: "molesto" },
    { rol: "indicador", texto: "Quitar el corazón a" },
    { rol: "relleno", texto: "un animal capturado del mar" }
  ],
  ayuda: "Piensa en un sinónimo...",
  ayudaDefinicion: "",
  ayudaIndicador: "",
  ayudaRelleno: "",
  explicacion: "Se quita el centro..."
}
```

Salida:

```js
{
  ok: true,
  id: "K7M2QX9P",
  url: "https://script.google.com/.../exec?p=K7M2QX9P"
}
```

Validaciones:

- Nombre no vacío y dentro de límites.
- `mostrarAutor` booleano.
- Enunciado dentro de límites.
- Respuesta y confirmación iguales.
- Respuesta con letras válidas y longitud permitida.
- Tipos dentro de la lista permitida.
- Fragmentos dentro del enunciado.
- Ayudas con fragmento correspondiente.
- Longitudes de ayudas y explicación.
- UID con formato válido.
- Límite de creación por navegador.

### `obtenerCriptico(id)`

Devuelve **todo lo necesario para jugar en una sola llamada**: datos, pistas, fragmentos, explicación y respuesta. Así las pistas, las letras y la comprobación son locales e instantáneas.

```js
{
  ok: true,
  criptico: {
    id: "K7M2QX9P",
    enunciado: "Quitar el corazón...",
    letras: 6,
    autor: "Ana",
    tipos: ["Sustracción"],
    creadoEn: "2026-12-03T...",
    respuesta: "MOLESTO",
    explicacion: "Se quita...",
    anatomia: {
      definicion: "molesto",
      indicador: "Quitar el corazón a",
      relleno: "un animal capturado del mar",
      conector: "es"
    },
    segmentos: [
      { rol: "definicion", texto: "molesto" },
      { rol: "indicador", texto: "Quitar el corazón a" },
      { rol: "relleno", texto: "un animal capturado del mar" }
    ],
    pistas: [
      {
        tipo: "indicador",
        etiqueta: "Indicador",
        ayuda: "El indicador es...",
        fragmentos: ["Quitar el corazón a"],
        fragmento: "Quitar el corazón a"
      }
    ],
    tienePistas: true,
    tieneAnatomia: true
  }
}
```

> **Contrapartida:** la respuesta se descarga en el navegador. La interfaz no la muestra hasta acertar, pero alguien con conocimientos técnicos puede inspeccionarla. Se acepta este intercambio para que el juego sea rápido. Para ocultarla de verdad habría que volver a validar cada intento en el servidor.

La pista de letra se construye en el cliente a partir de `respuesta`. Las funciones `obtenerPista` y `obtenerLetra` se mantienen como respaldo para versiones antiguas.

Si el críptico no existe o está inactivo, devuelve un error controlado.

### `obtenerPista(id, tipo)`

Respaldo: se usa solo si el navegador no recibió las pistas en la carga inicial. Devuelve una pista:

```js
{
  ok: true,
  tipo: "indicador",
  etiqueta: "Indicador",
  ayuda: "El indicador es...",
  fragmentos: ["Quitar el corazón a"],
  fragmento: "Quitar el corazón a"
}
```

Tipos válidos: `general`, `definicion`, `indicador`, `relleno`.
Si falta una ayuda personalizada, el servidor genera una genérica. No devuelve la respuesta.

### `obtenerLetra(id, posicion)`

Devuelve una única letra de la respuesta:

```js
{
  ok: true,
  posicion: 0,
  letra: "M",
  letras: 7
}
```

La posición se valida en el servidor. No devuelve la respuesta completa.

### `comprobarRespuesta(id, intento, uid, primerIntento, primerAcierto)`

- Normaliza la respuesta y el intento.
- Compara.
- Si es correcto, devuelve:

```js
{
  ok: true,
  correcto: true,
  respuesta: "MOLESTO",
  explicacion: "Se quita...",
  anatomia: {
    definicion: "molesto",
    indicador: "Quitar el corazón a",
    relleno: "un animal capturado del mar",
    conector: "es"
  },
  segmentos: [
    { rol: "definicion", texto: "molesto" },
    { rol: "indicador", texto: "Quitar el corazón a" },
    { rol: "relleno", texto: "un animal capturado del mar" }
  ]
}
```

- Si falla, no revela nada.
- Actualiza contadores de forma aproximada.
- La respuesta y la explicación solo salen en el acierto.

### `listarRecientes()`

- Devuelve los últimos 30 crípticos activos.
- Incluye id, enunciado, autor o “Anónimo”, letras, tipos, fecha, jugadas, resueltos y si tiene pistas.
- No incluye respuesta, ayuda, explicación ni anatomía.

### `listarMisCripticos(uid)`

- Filtra por `autor_id`.
- Devuelve las tarjetas y el enlace para jugar cada una.
- No devuelve la respuesta.
- Muestra el nombre real en la vista privada, aunque esté oculto públicamente, para que el creador reconozca su críptico.

---

## 11. Rutas y enlaces

| URL | Vista |
|---|---|
| `/exec` | Inicio |
| `/exec?vista=crear` | Formulario de creación |
| `/exec?p=K7M2QX9P` | Jugar un críptico |
| `/exec?vista=creado&p=K7M2QX9P` | Éxito y compartir |
| `/exec?vista=mis` | Mis crípticos |

### Reglas

- El enlace público para compartir es siempre `...?p=ID`.
- La URL base se construye en el servidor con `ScriptApp.getService().getUrl()`.
- No usar `window.location.search` para leer `p`: dentro del iframe no es fiable.
- Los enlaces internos deben abrir en la ventana superior (`target="_top"`).
- Usar `<base target="_top">` en el HTML.
- Codificar el texto de compartir con `encodeURIComponent`.

### Ejemplo de enlace

```text
https://script.google.com/macros/s/AKfy.../exec?p=K7M2QX9P
```

La URL directa es larga. Para el MVP funciona; con el envoltorio de GitHub Pages de `docs/` se puede compartir una URL más corta, por ejemplo `https://tu-usuario.github.io/micriptico/?p=K7M2QX9P`.

### Aviso sobre las vistas previas

WhatsApp y otras apps probablemente muestren una vista previa genérica, porque Apps Script sirve el contenido dentro de un iframe y los rastreadores no ejecutan el JavaScript. El enlace funcionará, pero no mostrará el enunciado en la tarjeta previa.

---

## 12. Interfaz

### Estilo

- Fondo tipo papel cálido.
- Tinta oscura.
- Un color de acento original, por ejemplo verde azulado.
- Tipografía de sistema; serif para el enunciado y sans para los controles.
- Sin fuentes externas para que cargue rápido y no dependa de terceros.
- Diseño mobile-first.
- Botones grandes, cómodos en móvil.
- Inspiración editorial en la jerarquía y los espacios, sin copiar la identidad visual de Mini Críptico.

### Pantallas

#### Inicio

- Cabecera con marca y navegación: Inicio · Crear · Mis crípticos.
- Bloque principal: "Crea un críptico y compártelo".
- Botón principal **Crear críptico**.
- Lista de últimos crípticos.
- Sin etiquetas de tipos en las tarjetas; se guardan para filtros futuros.
- Estado vacío si todavía no hay ninguno.

#### Crear

- Dos columnas en escritorio; pestañas en móvil.
- Secciones con títulos: **La pista**, **Segmentos del críptico**, **Pistas y explicación**, **Tu perfil de autor**.
- Chips de tipos de juego.
- Editor de segmentos justo después de la pista y antes de las pistas y el desglose.
- Modos **Palabras** y **Rango fino**; roles Definición, Relleno, Indicador y Conector.
- Lista de segmentos marcados con opción de quitar.
- Contador de caracteres en los campos con límite.
- Aviso: “Se publicará al instante y cualquiera con el enlace podrá jugarlo”.
- Estado de autoguardado.
- Vista previa fija con firma y casillas.
- Botón **Publicar críptico**.
- Mensajes de error junto al campo correspondiente.
- Estado de carga mientras guarda.

#### Éxito

- “Tu críptico ya está publicado”.
- Enlace en un campo de solo lectura.
- Botón **Copiar enlace**.
- Botón **Compartir por WhatsApp**.
- Botón **Jugar ahora**.
- Enlace **Crear otro** y **Mis crípticos**.

#### Jugar

- Enunciado grande.
- Enumeración al final del enunciado, en la misma línea.
- Casillas por letra.
- Botones **Comprobar**, **Pistas** y **Pizarra**.
- Mensaje de resultado con `aria-live`.
- **Pistas** abre el menú **Ayuda** con nombres; cada pista se revela por separado.
- La pista de letra rellena una casilla.
- **Pizarra** abre la mesa de letras con piezas movibles y colores de las pistas reveladas.
- Al acertar: respuesta, explicación, desglose anatómico y botones para compartir.
- Si el puzzle no existe o está inactivo: mensaje amable y enlace al inicio.

#### Mis crípticos

- Lista de los crípticos creados desde ese navegador.
- Enlace para jugar y botón para copiar el enlace.
- Tipos, fecha y contadores.
- Estado vacío: “Todavía no has creado ninguno”.

### Accesibilidad

- Etiquetas en todos los campos.
- Navegación con teclado entre casillas.
- `aria-live` para el resultado.
- Buen contraste.
- Respetar `prefers-reduced-motion`.
- Las pestañas móviles deben ser navegables con teclado y conservar el estado.

---

## 13. Seguridad y moderación

### Lo importante

- La respuesta nunca viaja al navegador antes de acertar.
- La respuesta, la explicación, la anatomía y las pistas se descargan al abrir el críptico para que el juego sea local. La interfaz no las muestra antes de tiempo, pero pueden inspeccionarse técnicamente.
- Las pistas se siguen mostrando una a una en la interfaz, aunque sus textos ya estén en el navegador.
- La comprobación se hace en local; el servidor solo actualiza contadores en segundo plano.
- Toda la validación se repite en el servidor.
- El texto del usuario se muestra con `textContent`, no con `innerHTML`.
- La hoja permanece privada.
- El script se despliega como “Ejecutar como: yo” y “Acceso: cualquiera”.
- No se usan los datos del navegador como autenticación.
- Si `mostrar_autor` es FALSE, la API devuelve “Anónimo” y no expone el nombre.
- Los tipos se validan contra una lista cerrada.
- Los fragmentos de anatomía se validan contra el enunciado.

### Riesgos asumidos

- Cualquiera puede crear contenido público.
- El nombre puede ser falso.
- Se puede inflar un contador llamando a la función desde la consola.
- Un enlace compartido es público para quien lo tenga.
- No hay recuperación de cuenta si se borra el navegador.
- El borrador local puede contener la respuesta en el dispositivo del creador.

### Medidas del MVP

- Límite de 5 creaciones por hora y navegador.
- Columna `activo` para ocultar contenido.
- Longitudes máximas.
- Escape de HTML.
- Protección contra fórmulas en la hoja.
- `LockService` en escrituras.
- Mensajes de error controlados.
- Sin correo ni datos de cuenta.
- Autoguardado local que se borra al publicar.

Si la web crece, el siguiente paso sería añadir login con Google, una cola de moderación y un panel de administración.

---

## 14. Archivos del proyecto

```text
micriptico/
├─ PLAN.md
├─ Code.gs          # servidor, rutas, validaciones y acceso a la hoja
├─ Index.html       # HTML + CSS + JavaScript del cliente
├─ appsscript.json  # opcional; útil si se usa clasp
├─ docs/            # envoltorio para GitHub Pages
└─ README.md        # pasos de instalación y despliegue
```

Para que sea fácil de pegar en Apps Script, el MVP puede tener solo dos archivos principales:

- `Code.gs`
- `Index.html`

No hace falta build, npm ni frameworks.

---

## 15. Fases de implementación

### Fase 0 — Prueba de viabilidad

Objetivo: confirmar que lo básico funciona dentro de Apps Script.

- Crear una hoja de cálculo y un script vinculado.
- Publicar una página mínima.
- Comprobar que `localStorage` persiste al recargar.
- Comprobar que una cookie de respaldo funciona.
- Comprobar que `?p=PRUEBA` llega al servidor y se inyecta en el HTML.
- Comprobar que los enlaces con `target="_top"` cambian la URL superior.
- Desplegar como “Cualquiera” y abrir en incógnito.

Si algo falla aquí, se ajusta la estrategia antes de construir el resto.

### Fase 1 — Datos y creación básica

- `setup()` con encabezados.
- Validaciones del servidor.
- Generación de IDs.
- `crearCriptico` con los campos básicos.
- Pantalla de éxito y enlace para compartir.
- Prueba de creación real.

### Fase 2 — Juego

- `obtenerCriptico` con todos los datos para jugar en local.
- Casillas por letra.
- Comprobación en el servidor.
- Menú de pistas con selección individual.
- Pista de letra.
- Respuesta y explicación al acertar.
- Enlace directo.

### Fase 3 — Inicio e identidad

- `listarRecientes`.
- `listarMisCripticos`.
- UID en `localStorage` + cookie.
- Nombre recordado.
- Historial local de resueltos.
- Contadores aproximados.

### Fase 4 — Formulario enriquecido

- Tipos de juego.
- Anatomía opcional y pistas por segmento.
- Casilla “Mostrar mi nombre”.
- Vista previa en vivo.
- Pestañas móviles.
- Autoguardado del borrador.
- Pizarra: palabras, letras movibles, herramientas y palabras propias.

### Fase 5 — Pulido y seguridad

- Límite de creación.
- Moderación con `activo`.
- Pruebas de XSS, fórmulas y respuestas largas.
- Pruebas en móvil.
- Copiar enlace con fallback.
- Documentación de despliegue.
- Revisión de accesibilidad.

---

## 16. Pruebas de aceptación

Antes de compartir la web:

### Identidad y navegación

- [ ] Abrir en incógnito no pide iniciar sesión.
- [ ] Al entrar se crea un UID en el navegador.
- [ ] Al recargar, el UID se mantiene.
- [ ] Borrar el almacenamiento del navegador genera un UID nuevo.
- [ ] **Mis crípticos** solo muestra los del UID actual.
- [ ] Los enlaces internos cambian la URL superior, no solo el iframe.

### Creación

- [ ] Crear sin nombre está bloqueado en cliente y servidor.
- [ ] Crear con nombre guarda una fila en la hoja.
- [ ] El ID no se repite.
- [ ] La respuesta y la confirmación deben coincidir.
- [ ] Se rechazan respuestas con espacios, números o símbolos.
- [ ] La enumeración se calcula correctamente.
- [ ] Los tipos de juego se guardan para filtros futuros, pero no se muestran en el inicio ni al jugar.
- [ ] Un tipo inventado se rechaza.
- [ ] El editor permite seleccionar una palabra y asignarle un rol.
- [ ] El segundo clic en otra palabra selecciona un rango.
- [ ] El modo **Rango fino** permite seleccionar una parte exacta.
- [ ] Se pueden marcar varios fragmentos con el mismo rol.
- [ ] La lista muestra todos los segmentos y permite quitar uno concreto.
- [ ] Los segmentos se actualizan en la vista previa.
- [ ] No se permiten segmentos solapados.
- [ ] El conector se guarda y se muestra al resolver.
- [ ] Al revelar una pista de rol se colorean todos sus fragmentos.
- [ ] La solución muestra todos los fragmentos, no solo el primero.
- [ ] Una ayuda sin su fragmento se rechaza.
- [ ] Las longitudes máximas se respetan.
- [ ] El botón de guardar no crea filas duplicadas al hacer doble clic.

### Vista previa y borrador

- [ ] La vista previa cambia al escribir el enunciado.
- [ ] Las casillas cambian al cambiar la longitud de la respuesta.
- [ ] La firma cambia entre nombre y “Anónimo”.
- [ ] El botón **Comprobar** de la vista previa funciona sin crear filas.
- [ ] El botón **Pistas** de la vista previa muestra los nombres disponibles, no todos los textos.
- [ ] En móvil, cambiar de pestaña no pierde los datos.
- [ ] El borrador se guarda al escribir.
- [ ] Al recargar, el borrador se restaura.
- [ ] Al publicar, el borrador se borra.
- [ ] Sin `localStorage`, el formulario sigue funcionando.

### Juego

- [ ] El enlace `?p=ID` abre el críptico correcto.
- [ ] El enlace funciona en otra persona/incógnito.
- [ ] La respuesta se descarga con `obtenerCriptico` para jugar en local, pero no se muestra en la interfaz antes de acertar.
- [ ] La explicación, la anatomía y las pistas no se muestran antes de tiempo, aunque estén descargadas.
- [ ] El menú **Pistas** muestra solo los nombres, no todos los textos.
- [ ] Descubrir una pista y comprobar una respuesta no esperan al servidor.
- [ ] Cada pista se revela al elegirla y el contador aumenta.
- [ ] La pista de letra rellena una sola casilla, queda bloqueada y se conserva al recargar. Retroceso en la casilla siguiente no la borra.
- [ ] Una respuesta incorrecta no revela la solución.
- [ ] Una respuesta correcta muestra solución, explicación y desglose.
- [ ] Se admiten tildes sin exigirlas.
- [ ] Ñ y N se comportan como letras distintas.
- [ ] La pizarra añade letras al tocar palabras y permite moverlas.
- [ ] Mezclar, Invertir, Rueda, Deshacer y Vaciar funcionan.
- [ ] Se pueden añadir palabras propias.
- [ ] La pizarra conserva su estado al recargar.
- [ ] Un ID inexistente muestra un error amable.
- [ ] Un críptico con `activo = FALSE` no se puede jugar.

### Autor y moderación

- [ ] El nombre es obligatorio aunque se oculte.
- [ ] Si se oculta el nombre, la API devuelve “Anónimo”.
- [ ] El nombre real sigue estando en la hoja.
- [ ] **Mis crípticos** reconoce al creador aunque el nombre sea anónimo.
- [ ] Un texto con `<script>` se muestra como texto.
- [ ] Un enunciado que empieza por `=` no se convierte en fórmula.
- [ ] La hoja sigue privada.

### Enlaces y móvil

- [ ] Copiar enlace funciona en escritorio y móvil.
- [ ] El enlace de WhatsApp se abre correctamente.
- [ ] La web se ve bien en móvil.
- [ ] Varias creaciones simultáneas no pierden filas.
- [ ] El límite anti-spam responde con un mensaje claro.

---

## 17. Despliegue paso a paso

1. Crear una hoja de cálculo de Google llamada `Mi Críptico — Datos`.
2. Abrir **Extensiones → Apps Script**.
3. Renombrar el proyecto como `Mi Críptico`.
4. Crear los archivos `Code.gs` e `Index.html` y pegar el código.
5. Ejecutar `setup()` una vez y autorizar los permisos.
6. Desplegar:
   - **Implementar → Nueva implementación**.
   - Tipo: **Aplicación web**.
   - Descripción: `MVP`.
   - Ejecutar como: **Yo**.
   - Quién tiene acceso: **Cualquier persona**.
7. Copiar la URL que termina en `/exec`.
8. Abrirla, crear un críptico de prueba y copiar su enlace.
9. Abrir el enlace en una ventana de incógnito y resolverlo.
10. Para actualizar el código:
    - **Implementar → Gestionar implementaciones**.
    - Editar la implementación existente.
    - Versión: **Nueva versión**.
    - Implementar.
    - Así se conserva la misma URL.

### Importante

- No crear una implementación nueva para cada cambio si ya compartiste enlaces: cambia la URL.
- La URL `/dev` sirve para probar, pero solo la puede abrir el propietario. No la compartas.
- La hoja no se comparte con los jugadores.
- Si la cuenta es de Google Workspace y el administrador bloquea el acceso “Cualquier persona”, habrá que usar una cuenta personal o pedir permiso.

### Exportar a Excel

Cuando quieras una copia en Excel:

- Abrir la hoja.
- **Archivo → Descargar → Microsoft Excel (.xlsx)**.

Eso genera una copia. No es una sincronización automática con el Excel original.

---

## 18. Futuro (v2)

- Respuestas de varias palabras con enumeración `(3,4)`.
- Editar y borrar crípticos con un token de edición.
- Login con Google para sincronizar entre dispositivos.
- Cola de revisión editorial opcional.
- Panel de administración para aprobar, ocultar y destacar.
- Edición posterior de segmentos ya creados.
- Múltiples pistas extra.
- Filtros y buscador por tipo de juego.
- Historial de partidas y estadísticas exactas.
- Críptico destacado o reto diario.
- Enlaces cortos con un dominio propio. Ya hay un envoltorio para GitHub Pages en `docs/`; se puede usar un dominio personalizado de GitHub Pages.
- Compartir resultado sin spoilers.
- Exportación programada a `.xlsx`.

---

## 19. Decisiones pendientes

Para empezar a implementar, confirma estas decisiones. Mis recomendaciones están marcadas.

1. **Base de datos:** Google Sheets como base principal, con exportación a `.xlsx` cuando haga falta. **Recomendado.**
2. **Respuestas:** una sola palabra en la v1. **Recomendado** para que sea sencillo; las frases se añaden después.
3. **Visibilidad:** todos los crípticos aparecen en el listado de inicio y además se comparten por enlace. **Recomendado.**
4. **Publicación:** inmediata al crear, para que el enlace funcione al momento. **Recomendado.** La alternativa es una cola de revisión como la de Mini Críptico, que retrasa el enlace.
5. **Nombre:** obligatorio, visible por defecto, con opción de ocultarlo y aparecer como “Anónimo”. **Recomendado.** La alternativa es que el nombre sea siempre visible.
6. **Campos avanzados:** anatomía y pistas por segmento opcionales, dentro de un desplegable. **Recomendado** para no alargar el formulario.

También queda confirmado que “poner un nombre” es el **nombre de quien crea**, no el título del críptico. Si quieres un título opcional, se añade sin problema.

---

## 20. Siguiente paso propuesto

Dejar listos en esta carpeta:

- `Code.gs`
- `Index.html`
- `README.md` con los pasos exactos de instalación y despliegue.

Después, tú solo tendrías que crear la hoja, pegar los archivos en Apps Script, ejecutar `setup()` y desplegar.

La implementación seguiría estos valores por defecto:

- Google Sheets.
- Una palabra por respuesta.
- Publicación inmediata.
- Nombre obligatorio y visible por defecto, con opción de anonimato.
- Tipos, anatomía y pistas por segmento opcionales.
- Vista previa y autoguardado incluidos.
