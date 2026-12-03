# Mi Críptico en GitHub Pages

Esta carpeta es la **página pública** que se puede alojar en GitHub Pages. No contiene la app: contiene un envoltorio que carga la implementación de Google Apps Script dentro de un iframe.

Así los enlaces que se comparten pueden quedar en el mismo dominio de GitHub Pages:

```text
https://usuario.github.io/micriptico/?p=ABCD1234
```

En vez de:

```text
https://script.google.com/macros/s/.../exec?p=ABCD1234
```

---

## 1. Antes de empezar

La app de Apps Script debe estar desplegada y funcionando directamente:

1. **Implementar → Gestionar implementaciones**.
2. **Ejecutar como:** `Yo`.
3. **Quién tiene acceso:** `Cualquier persona`.
4. Copia la URL que termina en `/exec`.

El código ya incluye `setXFrameOptionsMode(ALLOWALL)` para permitir que la app se cargue dentro de GitHub Pages. Si vienes de una versión anterior, vuelve a pegar `Code.gs` y publica una **nueva versión**.

No uses la URL `/dev` para esto: solo funciona para el propietario.

---

## 2. Configurar la URL de Apps Script

GitHub Pages es un sitio estático: **no tiene variables de entorno en tiempo de ejecución**. La URL `/exec` tiene que estar en el `config.js` que descarga el navegador. Hay dos formas de hacerlo:

### Opción A: escribirla en `docs/config.js`

Abre `docs/config.js` y cambia el valor de ejemplo:

```js
window.MICRIPTICO_CONFIG = {
  appsScriptUrl: 'https://script.google.com/macros/s/TU_ID/exec'
};
```

La URL debe ser exactamente la de la implementación, terminada en `/exec`.

### Opción B: inyectarla con GitHub Actions

El proyecto incluye el workflow `.github/workflows/pages.yml`. Si no aparece en tu repositorio, añádelo desde GitHub o usa la opción A. Si lo usas, **no edites `docs/config.js`**: el workflow copia la web a `_site/` y sustituye el valor por el de una variable de repositorio antes de publicar.

1. En GitHub, abre **Settings → Secrets and variables → Actions**.
2. En **Variables**, pulsa **New repository variable**.
3. Nombre: `MICRIPTICO_APPS_SCRIPT_URL`.
4. Valor: la URL completa que termina en `/exec`.
5. Guarda.

La variable se usa durante la publicación (build-time), no cuando el visitante abre la página. La URL acabará siendo pública dentro del `config.js` desplegado, porque el navegador necesita conocerla. No es un secreto.

> GitHub Actions no es lo mismo que “Deploy from a branch”. Para esta opción, en **Settings → Pages → Build and deployment → Source** hay que elegir **GitHub Actions**.

---

## 3. Publicar en GitHub Pages

Elige una de estas dos formas según cómo hayas configurado la URL en la sección anterior.

### Opción A: Deploy from a branch (URL escrita en `config.js`)

1. Sube el contenido de esta carpeta `docs/` al repositorio, manteniendo la carpeta `docs`.
2. En GitHub, abre **Settings → Pages**.
3. En **Build and deployment**, elige **Deploy from a branch**.
4. Rama: `main` (o `master`).
5. Carpeta: `/docs`.
6. Guarda y espera a que GitHub publique el sitio.

La URL será:

```text
https://tu-usuario.github.io/micriptico/
```

### Opción B: GitHub Actions (URL en variable de repositorio)

1. Sube todo el proyecto, incluyendo `.github/workflows/pages.yml` y la carpeta `docs/`.
2. En GitHub, abre **Settings → Pages**.
3. En **Build and deployment → Source**, elige **GitHub Actions**.
4. Comprueba que existe la variable `MICRIPTICO_APPS_SCRIPT_URL` (sección 2).
5. Haz push a `main`/`master` o entra en **Actions → Deploy GitHub Pages → Run workflow**.

El workflow copia `docs/` a `_site/`, inyecta la URL y publica el resultado. Si el repositorio no tiene carpeta `docs/` porque copiaste su contenido a la raíz, el workflow también funciona: detecta que no hay `docs/` y publica la raíz.

### Si quieres que sea la página principal de tu usuario

Crea un repositorio llamado `tu-usuario.github.io` y copia el contenido de `docs/` en la raíz del repositorio.

- Con **Deploy from a branch**, elige la raíz (`/`) como carpeta.
- Con **GitHub Actions**, el workflow detectará que no existe `docs/` y publicará la raíz.

La URL será:

```text
https://tu-usuario.github.io/
```

No subas `Code.gs` ni `Index.html` a GitHub Pages: esos archivos viven en Apps Script.

---

## 4. Probar

1. Abre la URL de GitHub Pages.
2. Crea un críptico.
3. Copia el enlace que aparece después de publicar.
4. Comprueba que empieza por `https://tu-usuario.github.io/...` y que abre el críptico correcto.

La página de GitHub Pages calcula su propia dirección pública y se la pasa a la app. Por eso los enlaces nuevos usan ese dominio automáticamente.

---

## 5. Dominio propio (opcional)

Puedes usar un dominio como `criptico.tudominio.com`:

1. En GitHub, **Settings → Pages → Custom domain**.
2. Escribe tu dominio y configura el DNS como indique GitHub.
3. Activa **Enforce HTTPS** cuando esté disponible.
4. Abre el sitio desde el dominio propio.

El envoltorio usa el dominio desde el que se abre, así que los enlaces compartidos también usarán `criptico.tudominio.com`.

Si quieres que los enlaces usen **siempre** un dominio canónico, aunque alguien entre por `github.io`, añade en Apps Script una propiedad de script:

- Nombre: `PUBLIC_BASE_URL`
- Valor: `https://criptico.tudominio.com/`

Esa propiedad tiene prioridad sobre la dirección que detecta GitHub Pages.

---

## 6. Limitaciones y avisos

- **Sigue siendo un iframe.** GitHub Pages no ejecuta la app: solo la incrusta. La app se ejecuta en Apps Script.
- **Almacenamiento local:** el identificador del navegador, las pistas usadas y la pizarra pueden depender del navegador. El envoltorio guarda un UID propio en GitHub Pages y lo pasa a la app para reducir problemas, pero algunos navegadores (especialmente Safari o modo incógnito) pueden limitar el almacenamiento dentro de iframes.
- **Portapapeles:** algunos navegadores bloquean el portapapeles dentro de iframes. La app tiene un método alternativo y, si falla, deja el enlace seleccionado para copiarlo a mano.
- **Vista previa de WhatsApp:** los enlaces apuntan a GitHub Pages, pero la vista previa seguirá siendo genérica porque el contenido del críptico está dentro de un iframe.
- **La URL de Apps Script es pública.** No pasa nada: es la dirección de la aplicación web. La hoja de cálculo y la respuesta de los crípticos siguen siendo privadas.
- No pongas en `config.js` datos secretos. Es un archivo público.

---

## 7. Problemas habituales

### “Falta configurar la URL de Apps Script”

No has cambiado el valor de ejemplo de `docs/config.js`, el archivo no se ha subido a GitHub, o el workflow de Actions no encontró la variable `MICRIPTICO_APPS_SCRIPT_URL`.

### El workflow de GitHub Actions falla o la web muestra “Falta configurar la URL de Apps Script”

Revisa:

1. Que hayas creado la variable `MICRIPTICO_APPS_SCRIPT_URL` en **Settings → Secrets and variables → Actions → Variables**.
2. Que su valor termine en `/exec` y empiece por `https://`.
3. Que **Settings → Pages → Build and deployment → Source** esté en **GitHub Actions**.
4. El log del workflow en **Actions → Deploy GitHub Pages**.

### La página se queda cargando

Comprueba:

1. Que la URL de `config.js` termina en `/exec` y no en `/dev`.
2. Que la implementación tiene acceso **Cualquier persona**.
3. Que has publicado una versión nueva después de añadir `ALLOWALL`.
4. Que la app abre directamente desde su URL `/exec`.

### Aparece una página de inicio de sesión de Google

La implementación no está configurada como **Cualquier persona**. Corrige el acceso en Apps Script y publica una nueva versión.

### Los enlaces siguen siendo de `script.google.com`

Estás abriendo la app directamente desde Apps Script, no desde GitHub Pages. Abre siempre la URL de GitHub Pages. Si quieres forzar el dominio público incluso desde `/exec`, configura `PUBLIC_BASE_URL` en Apps Script.

### He cambiado el código y no se ve

- En Apps Script: publica una **nueva versión** de la implementación.
- En GitHub Pages: espera a que termine el despliegue y recarga con caché limpia.

### He cambiado la URL de Apps Script y no se actualiza

- Si usas `docs/config.js`, edita el archivo, haz commit y espera al despliegue.
- Si usas GitHub Actions, actualiza la variable `MICRIPTICO_APPS_SCRIPT_URL` y vuelve a ejecutar **Actions → Deploy GitHub Pages → Run workflow** (o haz un push).
