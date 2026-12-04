/**
 * Mi Críptico — backend de Google Apps Script
 *
 * Hoja esperada: "Cripticos"
 * Ejecuta setup() una vez desde el editor antes de desplegar.
 */

var SHEET_NAME = 'Cripticos';

var HEADERS = [
  'id',
  'enunciado',
  'respuesta',
  'tipos',
  'definicion',
  'indicador',
  'relleno',
  'ayuda',
  'ayuda_definicion',
  'ayuda_indicador',
  'ayuda_relleno',
  'explicacion',
  'autor',
  'autor_id',
  'mostrar_autor',
  'creado_en',
  'activo',
  'jugadas',
  'resueltos',
  'conector',
  'segmentos'
];

var COL = {
  id: 0,
  enunciado: 1,
  respuesta: 2,
  tipos: 3,
  definicion: 4,
  indicador: 5,
  relleno: 6,
  ayuda: 7,
  ayudaDefinicion: 8,
  ayudaIndicador: 9,
  ayudaRelleno: 10,
  explicacion: 11,
  autor: 12,
  autorId: 13,
  mostrarAutor: 14,
  creadoEn: 15,
  activo: 16,
  jugadas: 17,
  resueltos: 18,
  conector: 19,
  segmentos: 20
};

var TIPOS = [
  'Anagrama',
  'Palabra escondida',
  'Selector',
  'Reverso',
  'Contenedor',
  'Sustracción',
  'Homófono / Onomatopeya',
  'Doble definición',
  'Definición críptica',
  'Sustitutos / Misceláneas'
];

var ROLES_SEGMENTO = ['definicion', 'relleno', 'indicador', 'conector'];
var ID_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
var ID_LENGTH = 8;
var MAX_AUTOR = 30;
var MIN_AUTOR = 2;
var MAX_ENUNCIADO = 200;
var MIN_ENUNCIADO = 10;
var MAX_RESPUESTA = 20;
var MIN_RESPUESTA = 2;
var MAX_FRAGMENTO = 200;
var MAX_AYUDA = 200;
var MIN_AYUDA = 10;
var MIN_AYUDA_SEGMENTO = 20;
var MAX_EXPLICACION = 500;
var MIN_EXPLICACION = 20;
var LIMITE_CREACIONES = 5;
var LIMITE_SEGUNDOS = 3600;
var UID_RE = /^[A-Za-z0-9-]{8,64}$/;
var ID_RE = /^[A-Z0-9]{8}$/;

/* ------------------------------------------------------------------ */
/* Configuración y hoja                                                */
/* ------------------------------------------------------------------ */

function doGet(e) {
  var params = (e && e.parameter) ? e.parameter : {};
  var vista = String(params.vista || '').trim();
  var id = String(params.p || '').trim().toUpperCase();

  if (id && !ID_RE.test(id)) {
    id = '';
    vista = 'no-encontrado';
  }

  if (id) {
    vista = vista === 'creado' ? 'creado' : 'jugar';
  }

  if (!vista) vista = 'inicio';

  var vistasPermitidas = ['inicio', 'crear', 'jugar', 'creado', 'mis', 'no-encontrado'];
  if (vistasPermitidas.indexOf(vista) === -1) vista = 'inicio';

  if ((vista === 'jugar' || vista === 'creado') && !id) {
    vista = 'no-encontrado';
  }

  var basePublica = getPublicBaseUrl_() ||
    normalizarBasePublica_(params.publicBase) ||
    getWebAppUrl_();
  var uid = String(params.uid || '').trim();
  if (!UID_RE.test(uid)) uid = '';

  var template = HtmlService.createTemplateFromFile('Index');
  template.vista = vista;
  template.id = id;
  template.appUrl = basePublica;
  template.uid = uid;
  template.tipos = TIPOS.join('|');

  return template
    .evaluate()
    .setTitle('Mi Críptico')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function setup() {
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }

  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  sheet.getRange(1, 1, 1, HEADERS.length)
    .setFontWeight('bold')
    .setFontColor('#ffffff')
    .setBackground('#0f766e')
    .setVerticalAlignment('middle')
    .setHorizontalAlignment('left');
  sheet.setFrozenRows(1);
  sheet.setRowHeight(1, 32);

  var widths = [110, 360, 130, 190, 140, 160, 220, 230, 190, 190, 190, 250, 150, 220, 110, 170, 90, 80, 80, 180, 360];
  for (var i = 0; i < widths.length; i++) {
    sheet.setColumnWidth(i + 1, widths[i]);
  }

  var columnasSpoiler = ['respuesta', 'definicion', 'indicador', 'relleno', 'ayuda', 'ayudaDefinicion', 'ayudaIndicador', 'ayudaRelleno', 'explicacion', 'conector', 'segmentos'];
  for (var j = 0; j < columnasSpoiler.length; j++) {
    var col = COL[columnasSpoiler[j]];
    if (col !== undefined) {
      sheet.getRange(1, col + 1).setNote('Contiene partes de la solución. No compartas esta hoja.');
    }
  }

  SpreadsheetApp.flush();
  Logger.log('Hoja preparada: ' + ss.getUrl());
  return 'Hoja "' + SHEET_NAME + '" preparada.';
}

function getSpreadsheet_() {
  var ss = null;

  try {
    ss = SpreadsheetApp.getActiveSpreadsheet();
  } catch (err) {
    ss = null;
  }

  if (ss) return ss;

  var id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  if (id) {
    try {
      return SpreadsheetApp.openById(id.trim());
    } catch (err) {
      throw new Error('No se pudo abrir la hoja indicada en SHEET_ID.');
    }
  }

  throw new Error('No se encontró la hoja. Abre el script desde la hoja (Extensiones → Apps Script) o define SHEET_ID en las propiedades del script.');
}

function getSheet_() {
  var sheet = getSpreadsheet_().getSheetByName(SHEET_NAME);
  if (!sheet) {
    throw new Error('No existe la hoja "' + SHEET_NAME + '". Ejecuta setup() una vez.');
  }
  return sheet;
}

function getWebAppUrl_() {
  try {
    var guardada = PropertiesService.getScriptProperties().getProperty('WEBAPP_URL');
    if (guardada) {
      return String(guardada).trim().replace(/\/dev\/?$/, '/exec');
    }
  } catch (err) {}

  try {
    var url = ScriptApp.getService().getUrl();
    if (url) return String(url).replace(/\/dev\/?$/, '/exec');
  } catch (err) {}

  return '';
}

function getPublicBaseUrl_() {
  try {
    var guardada = PropertiesService.getScriptProperties().getProperty('PUBLIC_BASE_URL');
    if (guardada) return normalizarBasePublica_(guardada);
  } catch (err) {}
  return '';
}

/**
 * Deja una URL pública en la forma https://dominio/ruta/
 * Se usa para los enlaces que se comparten desde GitHub Pages.
 * No admite javascript:, data: ni URLs con usuario/contraseña.
 */
function normalizarBasePublica_(valor) {
  var s = String(valor || '').trim();
  if (!s) return '';

  if (!/^https?:\/\/[a-z0-9.-]+(?::\d+)?(?:\/|$)/i.test(s)) return '';

  s = s.replace(/[?#].*$/, '');
  var m = s.match(/^(https?:\/\/[^\/]+)(\/.*)?$/i);
  if (!m) return '';

  var origen = m[1];
  var ruta = m[2] || '/';
  ruta = ruta.replace(/\/index\.html?$/i, '/');
  ruta = ruta.replace(/\/+$/, '');
  if (!ruta) ruta = '/';
  if (ruta.charAt(ruta.length - 1) !== '/') ruta += '/';

  return origen + ruta;
}

function urlJugar_(id) {
  var base = getPublicBaseUrl_() || getWebAppUrl_();
  if (!base) return '';
  return base + (base.indexOf('?') === -1 ? '?' : '&') + 'p=' + encodeURIComponent(id);
}

/* ------------------------------------------------------------------ */
/* Creación                                                            */
/* ------------------------------------------------------------------ */

function crearCriptico(datos) {
  try {
    if (!datos || typeof datos !== 'object') {
      return error_('No se recibieron datos válidos.');
    }

    var uid = String(datos.uid || '').trim();
    if (!UID_RE.test(uid)) {
      return error_('No se pudo identificar este navegador. Recarga la página e inténtalo de nuevo.');
    }

    var autor = limpiarTexto_(datos.autor).replace(/\s+/g, ' ').trim();
    if (autor.length < MIN_AUTOR) {
      return error_('Escribe tu nombre (al menos ' + MIN_AUTOR + ' caracteres).');
    }
    if (autor.length > MAX_AUTOR) {
      return error_('El nombre no puede tener más de ' + MAX_AUTOR + ' caracteres.');
    }

    var respuesta = limpiarTexto_(datos.respuesta).toUpperCase();
    var respuestaNorm = normalizarRespuesta_(respuesta);
    if (!/^[A-ZÑ]+$/.test(respuestaNorm) || respuestaNorm.length < MIN_RESPUESTA || respuestaNorm.length > MAX_RESPUESTA) {
      return error_('La respuesta debe tener entre ' + MIN_RESPUESTA + ' y ' + MAX_RESPUESTA + ' letras (A-Z, Ñ).');
    }

    var confirmacion = normalizarRespuesta_(datos.confirmacion);
    if (confirmacion !== respuestaNorm) {
      return error_('La respuesta y su repetición no coinciden.');
    }

    var enunciado = limpiarTexto_(datos.enunciado);
    enunciado = quitarEnumeracion_(enunciado, respuestaNorm.length);
    if (enunciado.length < MIN_ENUNCIADO) {
      return error_('El enunciado debe tener al menos ' + MIN_ENUNCIADO + ' caracteres.');
    }
    if (enunciado.length > MAX_ENUNCIADO) {
      return error_('El enunciado no puede tener más de ' + MAX_ENUNCIADO + ' caracteres.');
    }

    var tipos = normalizarTipos_(datos.tipos);
    if (tipos === null) {
      return error_('Uno de los tipos de juego no es válido.');
    }

    var segmentosNormalizados = normalizarSegmentos_(datos, enunciado);
    if (!segmentosNormalizados.ok) {
      return error_(segmentosNormalizados.error);
    }

    var segmentos = segmentosNormalizados.items;
    var grupos = agruparSegmentos_(segmentos);
    var definicion = grupos.definicion.length ? grupos.definicion[0].texto : '';
    var indicador = grupos.indicador.length ? grupos.indicador[0].texto : '';
    var relleno = grupos.relleno.length ? grupos.relleno[0].texto : '';
    var conector = grupos.conector.length ? grupos.conector[0].texto : '';

    var ayuda = limpiarTexto_(datos.ayuda);
    if (ayuda && (ayuda.length < MIN_AYUDA || ayuda.length > MAX_AYUDA)) {
      return error_('La pista extra debe tener entre ' + MIN_AYUDA + ' y ' + MAX_AYUDA + ' caracteres.');
    }

    var ayudaDefinicion = limpiarTexto_(datos.ayudaDefinicion);
    var ayudaIndicador = limpiarTexto_(datos.ayudaIndicador);
    var ayudaRelleno = limpiarTexto_(datos.ayudaRelleno);

    if (ayudaDefinicion && !grupos.definicion.length) {
      return error_('Para la ayuda de definición, indica primero una definición.');
    }
    if (ayudaIndicador && !grupos.indicador.length) {
      return error_('Para la ayuda de indicador, indica primero un indicador.');
    }
    if (ayudaRelleno && !grupos.relleno.length) {
      return error_('Para la ayuda de relleno, indica primero un relleno.');
    }

    var ayudasSegmento = [ayudaDefinicion, ayudaIndicador, ayudaRelleno];
    for (var a = 0; a < ayudasSegmento.length; a++) {
      if (ayudasSegmento[a] && (ayudasSegmento[a].length < MIN_AYUDA_SEGMENTO || ayudasSegmento[a].length > MAX_AYUDA)) {
        return error_('Las ayudas por segmento deben tener entre ' + MIN_AYUDA_SEGMENTO + ' y ' + MAX_AYUDA + ' caracteres.');
      }
    }

    var explicacion = limpiarTexto_(datos.explicacion);
    if (explicacion && (explicacion.length < MIN_EXPLICACION || explicacion.length > MAX_EXPLICACION)) {
      return error_('La explicación debe tener entre ' + MIN_EXPLICACION + ' y ' + MAX_EXPLICACION + ' caracteres.');
    }

    var mostrarAutor = aBool_(datos.mostrarAutor, true);

    if (!comprobarLimiteCreacion_(uid)) {
      return error_('Has creado demasiados crípticos seguidos. Espera un rato y vuelve a intentarlo.');
    }

    var lock = LockService.getScriptLock();
    try {
      lock.waitLock(10000);
    } catch (err) {
      return error_('El sistema está ocupado. Inténtalo de nuevo en unos segundos.');
    }

    try {
      var sheet = getSheet_();
      var id = generarIdUnico_(sheet);
      var creadoEn = new Date().toISOString();

      var row = [
        safeCell_(id),
        safeCell_(enunciado),
        safeCell_(respuesta),
        safeCell_(tipos.join('|')),
        safeCell_(definicion),
        safeCell_(indicador),
        safeCell_(relleno),
        safeCell_(ayuda),
        safeCell_(ayudaDefinicion),
        safeCell_(ayudaIndicador),
        safeCell_(ayudaRelleno),
        safeCell_(explicacion),
        safeCell_(autor),
        safeCell_(uid),
        mostrarAutor,
        safeCell_(creadoEn),
        true,
        0,
        0,
        safeCell_(conector),
        safeCell_(JSON.stringify(segmentos))
      ];

      sheet.appendRow(row);
      SpreadsheetApp.flush();

      return {
        ok: true,
        id: id,
        url: urlJugar_(id)
      };
    } catch (err) {
      Logger.log('crearCriptico: ' + (err && err.message ? err.message : err));
      return error_('No se pudo guardar el críptico. Inténtalo de nuevo.');
    } finally {
      try { lock.releaseLock(); } catch (ignore) {}
    }
  } catch (err) {
    Logger.log('crearCriptico general: ' + (err && err.message ? err.message : err));
    return error_('No se pudo crear el críptico. Inténtalo de nuevo.');
  }
}

/* ------------------------------------------------------------------ */
/* Lectura y juego                                                     */
/* ------------------------------------------------------------------ */

function listarRecientes() {
  try {
    var sheet = getSheet_();
    var last = sheet.getLastRow();
    if (last < 2) return { ok: true, items: [] };

    var rows = sheet.getRange(2, 1, last - 1, HEADERS.length).getValues();
    var items = [];

    for (var i = 0; i < rows.length; i++) {
      var o = filaAObjeto_(rows[i]);
      if (!o.id || !o.activo) continue;
      items.push(tarjetaPublica_(o));
    }

    items.sort(ordenarPorFecha_);
    return { ok: true, items: items.slice(0, 30) };
  } catch (err) {
    Logger.log('listarRecientes: ' + (err && err.message ? err.message : err));
    return error_('No se pudieron cargar los crípticos.');
  }
}

function listarMisCripticos(uid) {
  try {
    var limpio = String(uid || '').trim();
    if (!UID_RE.test(limpio)) {
      return error_('No se pudo identificar este navegador.');
    }

    var sheet = getSheet_();
    var last = sheet.getLastRow();
    if (last < 2) return { ok: true, items: [] };

    var rows = sheet.getRange(2, 1, last - 1, HEADERS.length).getValues();
    var items = [];

    for (var i = 0; i < rows.length; i++) {
      var o = filaAObjeto_(rows[i]);
      if (!o.id || o.autorId !== limpio) continue;

      var card = tarjetaPublica_(o);
      card.autor = o.autor;
      card.mostrarAutor = o.mostrarAutor;
      card.activo = o.activo;
      card.url = urlJugar_(o.id);
      items.push(card);
    }

    items.sort(ordenarPorFecha_);
    return { ok: true, items: items };
  } catch (err) {
    Logger.log('listarMisCripticos: ' + (err && err.message ? err.message : err));
    return error_('No se pudieron cargar tus crípticos.');
  }
}

function obtenerCriptico(id) {
  try {
    var limpio = String(id || '').trim().toUpperCase();
    if (!ID_RE.test(limpio)) {
      return error_('No encontramos ese críptico.');
    }

    var sheet = getSheet_();
    var row = buscarFila_(sheet, limpio);
    if (row < 0) {
      return error_('No encontramos ese críptico. Puede que el enlace esté mal o que ya no exista.');
    }

    var o = leerCriptico_(sheet, row);
    if (!o.activo) {
      return error_('Este críptico ya no está disponible.');
    }

    return {
      ok: true,
      criptico: {
        id: o.id,
        enunciado: o.enunciado,
        letras: normalizarRespuesta_(o.respuesta).length,
        autor: o.mostrarAutor ? o.autor : 'Anónimo',
        tipos: o.tipos,
        creadoEn: o.creadoEn,
        url: urlJugar_(o.id),
        respuesta: o.respuesta,
        explicacion: o.explicacion,
        anatomia: {
          definicion: o.definicion,
          indicador: o.indicador,
          relleno: o.relleno,
          conector: o.conector
        },
        segmentos: o.segmentos,
        pistas: pistasDisponibles_(o),
        tienePistas: tienePistas_(o),
        tieneAnatomia: tieneAnatomia_(o)
      }
    };
  } catch (err) {
    Logger.log('obtenerCriptico: ' + (err && err.message ? err.message : err));
    return error_('No se pudo cargar el críptico.');
  }
}

function obtenerPistas(id) {
  try {
    var limpio = String(id || '').trim().toUpperCase();
    if (!ID_RE.test(limpio)) return error_('No encontramos ese críptico.');

    var sheet = getSheet_();
    var row = buscarFila_(sheet, limpio);
    if (row < 0) return error_('No encontramos ese críptico.');

    var o = leerCriptico_(sheet, row);
    if (!o.activo) return error_('Este críptico ya no está disponible.');

    var grupos = agruparSegmentos_(o.segmentos);
    var segmentos = [];
    agregarSegmento_(segmentos, 'definicion', 'Definición', grupos.definicion, o.ayudaDefinicion);
    agregarSegmento_(segmentos, 'indicador', 'Indicador', grupos.indicador, o.ayudaIndicador);
    agregarSegmento_(segmentos, 'relleno', 'Relleno', grupos.relleno, o.ayudaRelleno);

    return {
      ok: true,
      general: o.ayuda,
      segmentos: segmentos
    };
  } catch (err) {
    Logger.log('obtenerPistas: ' + (err && err.message ? err.message : err));
    return error_('No se pudieron cargar las pistas.');
  }
}

function obtenerPista(id, tipo) {
  try {
    var limpio = String(id || '').trim().toUpperCase();
    if (!ID_RE.test(limpio)) return error_('No encontramos ese críptico.');

    var sheet = getSheet_();
    var row = buscarFila_(sheet, limpio);
    if (row < 0) return error_('No encontramos ese críptico.');

    var o = leerCriptico_(sheet, row);
    if (!o.activo) return error_('Este críptico ya no está disponible.');

    var t = String(tipo || '').trim();

    if (t === 'general') {
      if (!o.ayuda) return error_('Este críptico no tiene pista extra.');
      return {
        ok: true,
        tipo: 'general',
        etiqueta: 'Pista extra',
        ayuda: o.ayuda,
        fragmentos: [],
        fragmento: ''
      };
    }

    var grupos = agruparSegmentos_(o.segmentos);
    var grupo = grupos[t];

    if (!grupo || !grupo.length) {
      return error_('Este críptico no tiene pista de ' + t + '.');
    }

    var fragmentos = grupo.map(function (segmento) { return segmento.texto; });
    var etiqueta = t === 'definicion' ? 'Definición' : (t === 'indicador' ? 'Indicador' : 'Relleno');
    var ayudaPersonalizada = t === 'definicion' ? o.ayudaDefinicion : (t === 'indicador' ? o.ayudaIndicador : o.ayudaRelleno);

    return {
      ok: true,
      tipo: t,
      etiqueta: etiqueta,
      ayuda: ayudaPersonalizada || ayudaGenericaMultiple_(t, fragmentos),
      fragmentos: fragmentos,
      fragmento: fragmentos[0]
    };

    return error_('Tipo de pista no válido.');
  } catch (err) {
    Logger.log('obtenerPista: ' + (err && err.message ? err.message : err));
    return error_('No se pudo cargar la pista.');
  }
}

function obtenerLetra(id, posicion) {
  try {
    var limpio = String(id || '').trim().toUpperCase();
    if (!ID_RE.test(limpio)) return error_('No encontramos ese críptico.');

    var sheet = getSheet_();
    var row = buscarFila_(sheet, limpio);
    if (row < 0) return error_('No encontramos ese críptico.');

    var o = leerCriptico_(sheet, row);
    if (!o.activo) return error_('Este críptico ya no está disponible.');

    var normalizada = normalizarRespuesta_(o.respuesta);
    var indice = Number(posicion);

    if (!isFinite(indice) || Math.floor(indice) !== indice || indice < 0 || indice >= normalizada.length) {
      return error_('Posición de letra no válida.');
    }

    return {
      ok: true,
      posicion: indice,
      letra: normalizada.charAt(indice),
      letras: normalizada.length
    };
  } catch (err) {
    Logger.log('obtenerLetra: ' + (err && err.message ? err.message : err));
    return error_('No se pudo revelar la letra.');
  }
}

function comprobarRespuesta(id, intento, uid, primerIntento, primerAcierto) {
  try {
    var limpio = String(id || '').trim().toUpperCase();
    if (!ID_RE.test(limpio)) return error_('No encontramos ese críptico.');

    var sheet = getSheet_();
    var row = buscarFila_(sheet, limpio);
    if (row < 0) return error_('No encontramos ese críptico.');

    var o = leerCriptico_(sheet, row);
    if (!o.activo) return error_('Este críptico ya no está disponible.');

    var intentoNorm = normalizarRespuesta_(intento);
    var respuestaNorm = normalizarRespuesta_(o.respuesta);
    var esValido = /^[A-ZÑ]+$/.test(intentoNorm) && intentoNorm.length >= MIN_RESPUESTA && intentoNorm.length <= MAX_RESPUESTA;
    var correcto = esValido && intentoNorm === respuestaNorm;

    incrementarContadores_(limpio, aBool_(primerIntento, false), correcto && aBool_(primerAcierto, false));

    if (!correcto) {
      return { ok: true, correcto: false };
    }

    return {
      ok: true,
      correcto: true,
      respuesta: o.respuesta,
      explicacion: o.explicacion,
      anatomia: {
        definicion: o.definicion,
        indicador: o.indicador,
        relleno: o.relleno,
        conector: o.conector
      },
      segmentos: o.segmentos
    };
  } catch (err) {
    Logger.log('comprobarRespuesta: ' + (err && err.message ? err.message : err));
    return error_('No se pudo comprobar la respuesta.');
  }
}

/* ------------------------------------------------------------------ */
/* Helpers de segmentos                                                */
/* ------------------------------------------------------------------ */

function normalizarSegmentos_(datos, enunciado) {
  var items = [];
  var vistos = {};

  if (Array.isArray(datos.segmentos)) {
    if (datos.segmentos.length > 50) {
      return { ok: false, error: 'Hay demasiados segmentos marcados.' };
    }

    for (var i = 0; i < datos.segmentos.length; i++) {
      var seg = datos.segmentos[i];
      if (!seg || typeof seg !== 'object') {
        return { ok: false, error: 'Hay un segmento no válido.' };
      }

      var rol = String(seg.rol || '').trim();
      var texto = limpiarTexto_(seg.texto);

      if (ROLES_SEGMENTO.indexOf(rol) === -1) {
        return { ok: false, error: 'Hay un rol de segmento no válido.' };
      }
      if (!texto) {
        return { ok: false, error: 'Hay un segmento vacío.' };
      }
      if (texto.length > MAX_FRAGMENTO) {
        return { ok: false, error: 'Cada segmento puede tener como máximo ' + MAX_FRAGMENTO + ' caracteres.' };
      }
      if (!contieneFragmento_(enunciado, texto)) {
        return { ok: false, error: 'Todos los segmentos deben aparecer dentro del enunciado.' };
      }

      var clave = rol + '|' + texto;
      if (vistos[clave]) {
        return { ok: false, error: 'Hay un segmento repetido: «' + texto + '».' };
      }
      vistos[clave] = true;
      items.push({ rol: rol, texto: texto });
    }
  } else {
    var escalares = [
      ['definicion', datos.definicion],
      ['indicador', datos.indicador],
      ['relleno', datos.relleno],
      ['conector', datos.conector]
    ];

    for (var j = 0; j < escalares.length; j++) {
      var textoEscalar = limpiarTexto_(escalares[j][1]);
      if (!textoEscalar) continue;
      if (textoEscalar.length > MAX_FRAGMENTO) {
        return { ok: false, error: 'Cada segmento puede tener como máximo ' + MAX_FRAGMENTO + ' caracteres.' };
      }
      if (!contieneFragmento_(enunciado, textoEscalar)) {
        return { ok: false, error: 'Todos los segmentos deben aparecer dentro del enunciado.' };
      }
      items.push({ rol: escalares[j][0], texto: textoEscalar });
    }
  }

  return { ok: true, items: items };
}

function agruparSegmentos_(segmentos) {
  var grupos = {
    definicion: [],
    relleno: [],
    indicador: [],
    conector: []
  };

  (segmentos || []).forEach(function (segmento) {
    if (grupos[segmento.rol]) grupos[segmento.rol].push(segmento);
  });

  return grupos;
}

function parseSegmentos_(raw, fila) {
  var items = [];
  var parsed = null;

  try {
    parsed = JSON.parse(String(raw || ''));
  } catch (err) {
    parsed = null;
  }

  if (Array.isArray(parsed)) {
    for (var i = 0; i < parsed.length; i++) {
      var seg = parsed[i];
      if (!seg || typeof seg !== 'object') continue;
      var rol = String(seg.rol || '').trim();
      var texto = leerTexto_(seg.texto);
      if (ROLES_SEGMENTO.indexOf(rol) === -1 || !texto) continue;
      items.push({ rol: rol, texto: texto });
    }
  }

  if (items.length) return items;

  var alternativos = [
    ['definicion', COL.definicion],
    ['indicador', COL.indicador],
    ['relleno', COL.relleno],
    ['conector', COL.conector]
  ];

  for (var j = 0; j < alternativos.length; j++) {
    var texto = leerTexto_(fila[alternativos[j][1]]);
    if (texto) items.push({ rol: alternativos[j][0], texto: texto });
  }

  return items;
}

/* ------------------------------------------------------------------ */
/* Helpers de datos                                                    */
/* ------------------------------------------------------------------ */

function filaAObjeto_(fila) {
  return {
    id: String(fila[COL.id] || '').trim().toUpperCase(),
    enunciado: leerTexto_(fila[COL.enunciado]),
    respuesta: leerTexto_(fila[COL.respuesta]),
    tipos: parseTipos_(leerTexto_(fila[COL.tipos])),
    definicion: leerTexto_(fila[COL.definicion]),
    indicador: leerTexto_(fila[COL.indicador]),
    relleno: leerTexto_(fila[COL.relleno]),
    ayuda: leerTexto_(fila[COL.ayuda]),
    ayudaDefinicion: leerTexto_(fila[COL.ayudaDefinicion]),
    ayudaIndicador: leerTexto_(fila[COL.ayudaIndicador]),
    ayudaRelleno: leerTexto_(fila[COL.ayudaRelleno]),
    explicacion: leerTexto_(fila[COL.explicacion]),
    autor: leerTexto_(fila[COL.autor]),
    autorId: String(fila[COL.autorId] || '').trim(),
    mostrarAutor: aBool_(fila[COL.mostrarAutor], true),
    creadoEn: fechaIso_(fila[COL.creadoEn]),
    activo: aBool_(fila[COL.activo], true),
    jugadas: Number(fila[COL.jugadas]) || 0,
    resueltos: Number(fila[COL.resueltos]) || 0,
    conector: leerTexto_(fila[COL.conector]),
    segmentos: parseSegmentos_(fila[COL.segmentos], fila)
  };
}

function tarjetaPublica_(o) {
  return {
    id: o.id,
    enunciado: o.enunciado,
    autor: o.mostrarAutor ? o.autor : 'Anónimo',
    letras: normalizarRespuesta_(o.respuesta).length,
    tipos: o.tipos,
    creadoEn: o.creadoEn,
    jugadas: o.jugadas,
    resueltos: o.resueltos,
    tienePistas: tienePistas_(o)
  };
}

function leerCriptico_(sheet, row) {
  var values = sheet.getRange(row, 1, 1, HEADERS.length).getValues()[0];
  return filaAObjeto_(values);
}

function buscarFila_(sheet, id) {
  var last = sheet.getLastRow();
  if (last < 2) return -1;

  var ids = sheet.getRange(2, 1, last - 1, 1).getValues();
  var objetivo = String(id || '').trim().toUpperCase();

  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0] || '').trim().toUpperCase() === objetivo) return i + 2;
  }
  return -1;
}

function generarIdUnico_(sheet) {
  var existentes = {};
  var last = sheet.getLastRow();

  if (last > 1) {
    var ids = sheet.getRange(2, 1, last - 1, 1).getValues();
    for (var i = 0; i < ids.length; i++) {
      existentes[String(ids[i][0] || '').trim().toUpperCase()] = true;
    }
  }

  for (var intento = 0; intento < 20; intento++) {
    var id = generarId_();
    if (!existentes[id]) return id;
  }

  throw new Error('No se pudo generar un ID único.');
}

function generarId_() {
  var id = '';
  for (var i = 0; i < ID_LENGTH; i++) {
    id += ID_ALPHABET.charAt(Math.floor(Math.random() * ID_ALPHABET.length));
  }
  return id;
}

function incrementarContadores_(id, sumarJugada, sumarAcierto) {
  if (!sumarJugada && !sumarAcierto) return;

  var lock = LockService.getScriptLock();
  try {
    if (!lock.tryLock(3000)) return;

    var sheet = getSheet_();
    var row = buscarFila_(sheet, id);
    if (row < 0) return;

    var rango = sheet.getRange(row, COL.jugadas + 1, 1, 2);
    var valores = rango.getValues()[0];
    var jugadas = Number(valores[0]) || 0;
    var resueltos = Number(valores[1]) || 0;

    if (sumarJugada) jugadas++;
    if (sumarAcierto) resueltos++;

    rango.setValues([[jugadas, resueltos]]);
  } catch (err) {
    Logger.log('incrementarContadores: ' + (err && err.message ? err.message : err));
  } finally {
    try { lock.releaseLock(); } catch (ignore) {}
  }
}

function comprobarLimiteCreacion_(uid) {
  try {
    var cache = CacheService.getScriptCache();
    var key = 'crear_' + uid;
    var actual = Number(cache.get(key) || 0);

    if (actual >= LIMITE_CREACIONES) return false;

    cache.put(key, String(actual + 1), LIMITE_SEGUNDOS);
    return true;
  } catch (err) {
    return true;
  }
}

/* ------------------------------------------------------------------ */
/* Helpers de texto                                                    */
/* ------------------------------------------------------------------ */

function limpiarTexto_(valor) {
  var s = valor == null ? '' : String(valor);
  s = s.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  s = s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
  return s.trim();
}

function normalizarRespuesta_(valor) {
  var s = String(valor == null ? '' : valor).trim().toUpperCase();
  s = s.replace(/Ñ/g, '\u0001');
  if (s.normalize) {
    s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  return s.replace(/\u0001/g, 'Ñ');
}

function normalizarComparacion_(valor) {
  var s = String(valor == null ? '' : valor).toUpperCase();
  s = s.replace(/Ñ/g, 'N');
  if (s.normalize) {
    s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  return s;
}

function contieneFragmento_(enunciado, fragmento) {
  return normalizarComparacion_(enunciado).indexOf(normalizarComparacion_(fragmento)) !== -1;
}

function quitarEnumeracion_(texto, letras) {
  if (!letras || letras < MIN_RESPUESTA) return texto;
  var re = new RegExp('\\s*\\(\\s*' + letras + '\\s*\\)\\s*$');
  return String(texto).replace(re, '').trim();
}

function normalizarTipos_(tipos) {
  if (tipos === undefined || tipos === null || tipos === '') return [];

  if (!Array.isArray(tipos)) return null;
  if (tipos.length > TIPOS.length) return null;

  var resultado = [];
  for (var i = 0; i < tipos.length; i++) {
    var t = String(tipos[i] == null ? '' : tipos[i]).trim();
    if (!t) continue;
    if (TIPOS.indexOf(t) === -1) return null;
    if (resultado.indexOf(t) === -1) resultado.push(t);
  }
  return resultado;
}

function parseTipos_(valor) {
  var raw = String(valor || '').trim();
  if (!raw) return [];

  var partes = raw.split('|');
  var resultado = [];
  for (var i = 0; i < partes.length; i++) {
    var t = partes[i].trim();
    if (t && TIPOS.indexOf(t) !== -1 && resultado.indexOf(t) === -1) {
      resultado.push(t);
    }
  }
  return resultado;
}

function leerTexto_(valor) {
  return unsafeCell_(valor == null ? '' : String(valor)).trim();
}

function safeCell_(valor) {
  var s = valor == null ? '' : String(valor);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function unsafeCell_(valor) {
  var s = valor == null ? '' : String(valor);
  if (s.charAt(0) === "'" && /^'[=+\-@]/.test(s)) return s.substring(1);
  return s;
}

function aBool_(valor, porDefecto) {
  if (valor === undefined || valor === null || valor === '') return porDefecto;
  if (typeof valor === 'boolean') return valor;

  var s = String(valor).trim().toLowerCase();
  if (s === 'true' || s === '1' || s === 'sí' || s === 'si' || s === 'yes') return true;
  if (s === 'false' || s === '0' || s === 'no') return false;
  return porDefecto;
}

function fechaIso_(valor) {
  if (valor instanceof Date) return valor.toISOString();

  var s = String(valor == null ? '' : valor).trim();
  if (!s) return '';

  var d = new Date(s);
  if (!isNaN(d.getTime())) return d.toISOString();
  return s;
}

function ordenarPorFecha_(a, b) {
  var da = new Date(a.creadoEn).getTime();
  var db = new Date(b.creadoEn).getTime();
  if (isNaN(da)) da = 0;
  if (isNaN(db)) db = 0;
  return db - da;
}

/* ------------------------------------------------------------------ */
/* Helpers de pistas                                                   */
/* ------------------------------------------------------------------ */

function tienePistas_(o) {
  var grupos = agruparSegmentos_(o.segmentos);
  return !!(
    o.ayuda ||
    grupos.definicion.length ||
    grupos.indicador.length ||
    grupos.relleno.length ||
    o.ayudaDefinicion ||
    o.ayudaIndicador ||
    o.ayudaRelleno
  );
}

function pistasDisponibles_(o) {
  var grupos = agruparSegmentos_(o.segmentos);
  var pistas = [];

  agregarSegmento_(pistas, 'definicion', 'Definición', grupos.definicion, o.ayudaDefinicion);
  agregarSegmento_(pistas, 'indicador', 'Indicador', grupos.indicador, o.ayudaIndicador);
  agregarSegmento_(pistas, 'relleno', 'Relleno', grupos.relleno, o.ayudaRelleno);

  if (o.ayuda) {
    pistas.push({
      tipo: 'general',
      etiqueta: 'Pista extra',
      ayuda: o.ayuda,
      fragmentos: [],
      fragmento: ''
    });
  }

  return pistas;
}

function tieneAnatomia_(o) {
  var grupos = agruparSegmentos_(o.segmentos);
  return !!(
    grupos.definicion.length ||
    grupos.indicador.length ||
    grupos.relleno.length ||
    grupos.conector.length
  );
}

function agregarSegmento_(arr, tipo, etiqueta, grupo, ayudaPersonalizada) {
  if (!grupo || !grupo.length) return;

  var fragmentos = grupo.map(function (segmento) { return segmento.texto; });

  arr.push({
    tipo: tipo,
    etiqueta: etiqueta,
    ayuda: ayudaPersonalizada || ayudaGenericaMultiple_(tipo, fragmentos),
    fragmentos: fragmentos,
    fragmento: fragmentos[0]
  });
}

function formatearFragmentos_(fragmentos) {
  var citados = (fragmentos || []).map(function (fragmento) {
    return '«' + fragmento + '»';
  });

  if (!citados.length) return '';
  if (citados.length === 1) return citados[0];
  if (citados.length === 2) return citados[0] + ' y ' + citados[1];

  return citados.slice(0, -1).join(', ') + ' y ' + citados[citados.length - 1];
}

function ayudaGenericaMultiple_(tipo, fragmentos) {
  var lista = formatearFragmentos_(fragmentos);
  var varias = (fragmentos || []).length > 1;

  if (tipo === 'definicion') {
    return varias
      ? 'Las definiciones están en ' + lista + '. La respuesta encaja con esas ideas.'
      : 'La definición está en ' + lista + '. La respuesta encaja con esa idea.';
  }
  if (tipo === 'indicador') {
    return varias
      ? 'Los indicadores están en ' + lista + '. Marcan las operaciones que hay que hacer.'
      : 'El indicador está en ' + lista + '. Marca la operación que hay que hacer.';
  }
  return varias
    ? 'Los rellenos están en ' + lista + '. Habrá que transformarlos según los indicadores.'
    : 'El relleno está en ' + lista + '. Habrá que transformarlo según el indicador.';
}

function ayudaGenerica_(tipo, fragmento) {
  return ayudaGenericaMultiple_(tipo, [fragmento]);
}

/* ------------------------------------------------------------------ */
/* Errores                                                             */
/* ------------------------------------------------------------------ */

function error_(mensaje) {
  return { ok: false, error: mensaje };
}
