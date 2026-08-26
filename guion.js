/* ===================================================================
   El Armador
   guion.js — toda la lógica.

   Cuatro partes:
   1. Los valores por defecto (guía de estilo y secciones)
   2. El estado: guardar y leer del navegador
   3. La interfaz: dibujar la lista, agregar, editar, borrar
   4. Generar el pedido para el modelo
   =================================================================== */


/* === 1. VALORES POR DEFECTO =======================================
   La guía de estilo es lo que hace que el borrador salga con tu voz
   y no con la voz de nadie. Esto de acá abajo es solo un ejemplo
   para arrancar: reemplazalo por el tuyo desde la propia herramienta.

   Cuanto más específica la guía, mejor el borrador. Lo que mejor
   funciona es destilarla de números que ya publicaste: tomá dos o
   tres, y anotá qué se repite. Largo de los ítems, cómo abrís, qué
   nunca decís, cómo citás a alguien por primera vez.
   ================================================================= */

const GUIA_POR_DEFECTO = `You are drafting an issue of my newsletter. Write in English.

## Voice

Informed and direct. Explain things to readers who follow the subject but are not insiders. Concede what is fair before you criticise. No hype, no adjective stacking, no "dive into", no "game-changing".

## Structure of an issue

**TOP STORY** — one subject, in depth.
- A short bold headline in sentence case.
- Open with one or two sentences that state the stakes.
- Then short paragraphs: one to three sentences each. Never a wall of text.
- Introduce people with full name and full title on first mention.
- Numbers are concrete and sourced.
- Gloss any jargon or foreign term the moment it appears.
- Hyperlinks sit on phrases of one to three words inside the sentence. Never "click here", never a bare URL.

**SECTIONS** — the rest of the issue, in the order given below.
- Each section may carry a short bold sub-headline that groups two or three items.
- Under it, bullets. Each bullet opens with a **bold label ending in a full stop**, then two to four sentences.
- Labels are compressed and specific, not generic.

**THE LAST SECTION** — whatever section comes last in the list below is the round-up.
- Always short bullets. Never a paragraph.
- A **bold label ending in a colon**, then exactly one sentence, roughly 15 to 25 words, with the hyperlink inside it.

**IN THIS ISSUE** — a teaser line listing about seven items, three to six words each, separated by " · ".

## Where the facts come from

Each item below carries either a block of facts I pasted in, a URL, or both.

- **When facts are supplied, they take priority.** Use them as given.
- **When an item says NO FACTS SUPPLIED, open the URL and read the page**, then write the item from what is actually there. Every figure, name, title, date and quote must come from that page.
- **If you cannot open a page** — it is paywalled, blocked, dead, or returns something unrelated — do not write the item from memory or from the headline. Write the label followed by [NO PUDE ABRIR EL LINK] and move on.
- Track which items you sourced yourself. You will list them at the end.

## Rules you must not break

1. **Never invent a fact.** No figure, name, date, title, quote or piece of context may come from your own background knowledge. Everything comes from my notes or from a page you actually opened.
2. If something important is missing and you cannot source it, write [VERIFICAR: what is missing] inline instead of guessing.
3. Keep every hyperlink on the exact URL supplied, anchored to a phrase of one to three words.
4. Do not invent an editorial position. Build it from the angle notes provided.
5. Mark any sentence you are not fully confident in with [VERIFICAR].
6. Translate quotes from other languages faithfully — do not sharpen them.`;


/* Las secciones por defecto, en el orden en que van a salir.
   La última de la lista es la de cierre (el resumen breve).
   Se editan desde la herramienta, no hace falta tocar esto. */
const SECCIONES_POR_DEFECTO = [
  'TOP STORY',
  'POLITICS',
  'ECONOMY',
  'CULTURE',
  'IN OTHER NEWS'
];


/* === 2. EL ESTADO =================================================
   localStorage es la memoria del navegador. Guarda texto y lo
   conserva aunque cierres la pestaña o apagues la computadora.
   Todo queda en tu máquina: no viaja a ningún servidor.
   ================================================================= */

const CLAVE = 'el-armador';

let estado = {
  fecha: '',
  temaTopStory: '',
  guia: GUIA_POR_DEFECTO,             // tu guía de estilo
  secciones: [...SECCIONES_POR_DEFECTO],  // tus secciones, en orden
  entradas: [],   // el número en el que estás trabajando ahora
  archivo: []     // los números que ya cerraste
};

let editandoId = null;      // el id de la entrada que estás editando, o null
let ultimoAgregado = null;  // el id de la última entrada agregada, para marcarla

function guardar() {
  localStorage.setItem(CLAVE, JSON.stringify(estado));
}

function cargar() {
  const guardado = localStorage.getItem(CLAVE);
  if (!guardado) return;
  try {
    const datos = JSON.parse(guardado);
    // Nos aseguramos de que tenga la forma esperada antes de usarlo
    estado = {
      fecha: datos.fecha || '',
      temaTopStory: datos.temaTopStory || '',
      guia: typeof datos.guia === 'string' && datos.guia.trim() ? datos.guia : GUIA_POR_DEFECTO,
      secciones: Array.isArray(datos.secciones) && datos.secciones.length
        ? datos.secciones
        : [...SECCIONES_POR_DEFECTO],
      entradas: Array.isArray(datos.entradas) ? datos.entradas : [],
      archivo:  Array.isArray(datos.archivo)  ? datos.archivo  : []
    };
  } catch (e) {
    console.warn('No pude leer lo guardado, arranco de cero.', e);
  }
}


/* === 3. LA INTERFAZ =============================================== */

/* Atajo: en vez de escribir document.getElementById cada vez */
const $ = id => document.getElementById(id);

/* --- La guía de estilo y las secciones se guardan mientras escribís --- */
$('guia').addEventListener('input', () => {
  estado.guia = $('guia').value;
  guardar();
});

$('btn-restaurar-guia').addEventListener('click', () => {
  if (!confirm('Esto reemplaza tu guía por la de ejemplo. ¿Seguir?')) return;
  estado.guia = GUIA_POR_DEFECTO;
  $('guia').value = estado.guia;
  guardar();
});

$('secciones-lista').addEventListener('input', () => {
  const lista = $('secciones-lista').value
    .split('\n')
    .map(s => s.trim())
    .filter(Boolean);
  estado.secciones = lista.length ? lista : [...SECCIONES_POR_DEFECTO];
  guardar();
  poblarSelectSecciones();
  dibujar();
});

/* Llena el menú desplegable con tus secciones */
function poblarSelectSecciones() {
  const select = $('seccion');
  const elegida = select.value;
  select.innerHTML = '';

  estado.secciones.forEach(seccion => {
    const opcion = document.createElement('option');
    opcion.value = seccion;
    opcion.textContent = seccion;
    select.appendChild(opcion);
  });

  const otra = document.createElement('option');
  otra.value = '__otra';
  otra.textContent = 'Otra sección…';
  select.appendChild(otra);

  // Si la que estaba elegida sigue existiendo, la dejamos elegida
  if ([...select.options].some(o => o.value === elegida)) select.value = elegida;
}

/* --- Mostrar el campo de sección nueva sólo cuando hace falta --- */
$('seccion').addEventListener('change', () => {
  const esOtra = $('seccion').value === '__otra';
  $('campo-otra').hidden = !esOtra;
  if (esOtra) $('seccion-otra').focus();
});

/* --- Los datos del número se guardan mientras escribís --- */
$('fecha').addEventListener('change', () => { estado.fecha = $('fecha').value; guardar(); });
$('topstory-tema').addEventListener('input', () => { estado.temaTopStory = $('topstory-tema').value; guardar(); });


/* --- Leer el formulario --- */
function leerFormulario() {
  const seccionElegida = $('seccion').value;
  const seccion = seccionElegida === '__otra'
    ? $('seccion-otra').value.trim().toUpperCase()
    : seccionElegida;

  return {
    seccion:  seccion,
    bloque:   $('bloque').value.trim(),
    etiqueta: $('etiqueta').value.trim(),
    link:     $('link').value.trim(),
    fuente:   $('fuente').value.trim(),
    hechos:   $('hechos').value.trim(),
    angulo:   $('angulo').value.trim()
  };
}

/* --- Validar.
   Hace falta una sección, y además hechos duros O un link.
   Si no hay hechos, el modelo abre el link y los saca de ahí;
   pero si no hay ninguno de los dos, no tiene de dónde escribir. --- */
function validar(entrada) {
  let ok = true;

  $('campo-hechos').classList.remove('falta');
  $('campo-link').classList.remove('falta');
  $('campo-otra').classList.remove('falta');

  if (!entrada.seccion) {
    $('campo-otra').classList.add('falta');
    ok = false;
  }
  if (!entrada.hechos && !entrada.link) {
    $('campo-hechos').classList.add('falta');
    $('campo-link').classList.add('falta');
    ok = false;
  }
  return ok;
}

function limpiarFormulario() {
  $('bloque').value = '';
  $('etiqueta').value = '';
  $('link').value = '';
  $('fuente').value = '';
  $('hechos').value = '';
  $('angulo').value = '';
  $('campo-hechos').classList.remove('falta');
  editandoId = null;
  $('btn-agregar').textContent = 'Agregar entrada';
  $('btn-cancelar').hidden = true;
  $('titulo-formulario').textContent = 'Nueva entrada';
}


/* --- Agregar o guardar la edición --- */
$('btn-agregar').addEventListener('click', () => {
  const entrada = leerFormulario();
  if (!validar(entrada)) return;

  // Si inventaste una sección nueva, la sumamos a tu lista.
  // Va anteúltima, para que la sección de cierre siga siendo la última.
  if (!estado.secciones.includes(entrada.seccion)) {
    estado.secciones.splice(Math.max(0, estado.secciones.length - 1), 0, entrada.seccion);
    $('secciones-lista').value = estado.secciones.join('\n');
    poblarSelectSecciones();
    $('seccion').value = entrada.seccion;
    $('campo-otra').hidden = true;
    $('seccion-otra').value = '';
  }

  if (editandoId) {
    const i = estado.entradas.findIndex(e => e.id === editandoId);
    if (i !== -1) estado.entradas[i] = { ...estado.entradas[i], ...entrada };
  } else {
    entrada.id = Date.now().toString(36);
    estado.entradas.push(entrada);
    ultimoAgregado = entrada.id;   // para marcarla en rojo un segundo
  }

  guardar();
  limpiarFormulario();
  dibujar();
  $('etiqueta').focus();
});

$('btn-cancelar').addEventListener('click', limpiarFormulario);


/* --- Editar una entrada existente --- */
function editar(id) {
  const entrada = estado.entradas.find(e => e.id === id);
  if (!entrada) return;

  // Si la sección no está en el menú, la cargamos como "otra"
  const opciones = [...$('seccion').options].map(o => o.value);
  if (opciones.includes(entrada.seccion)) {
    $('seccion').value = entrada.seccion;
    $('campo-otra').hidden = true;
  } else {
    $('seccion').value = '__otra';
    $('campo-otra').hidden = false;
    $('seccion-otra').value = entrada.seccion;
  }

  $('bloque').value   = entrada.bloque   || '';
  $('etiqueta').value = entrada.etiqueta || '';
  $('link').value     = entrada.link     || '';
  $('fuente').value   = entrada.fuente   || '';
  $('hechos').value   = entrada.hechos   || '';
  $('angulo').value   = entrada.angulo   || '';

  editandoId = id;
  $('btn-agregar').textContent = 'Guardar cambios';
  $('btn-cancelar').hidden = false;
  $('titulo-formulario').textContent = 'Editando entrada';
  $('titulo-formulario').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function borrar(id) {
  const entrada = estado.entradas.find(e => e.id === id);
  const nombre = entrada && entrada.etiqueta ? `"${entrada.etiqueta}"` : 'esta entrada';
  if (!confirm(`¿Borrar ${nombre}?`)) return;
  estado.entradas = estado.entradas.filter(e => e.id !== id);
  if (editandoId === id) limpiarFormulario();
  guardar();
  dibujar();
}

/* --- Mover una entrada arriba o abajo dentro de su sección --- */
function mover(id, direccion) {
  const entrada = estado.entradas.find(e => e.id === id);
  if (!entrada) return;

  // Posiciones (en el array general) de las entradas de esta sección
  const posiciones = estado.entradas
    .map((e, i) => (e.seccion === entrada.seccion ? i : -1))
    .filter(i => i !== -1);

  const actual = posiciones.indexOf(estado.entradas.indexOf(entrada));
  const destino = actual + direccion;
  if (destino < 0 || destino >= posiciones.length) return;

  const a = posiciones[actual];
  const b = posiciones[destino];
  [estado.entradas[a], estado.entradas[b]] = [estado.entradas[b], estado.entradas[a]];

  guardar();
  dibujar();
}


/* --- Agrupar por sección, en el orden canónico --- */
function agrupar() {
  const grupos = new Map();
  for (const entrada of estado.entradas) {
    if (!grupos.has(entrada.seccion)) grupos.set(entrada.seccion, []);
    grupos.get(entrada.seccion).push(entrada);
  }

  // El orden lo define tu lista de secciones. Una sección que no
  // esté en la lista se ubica justo antes de la de cierre.
  const clave = seccion => {
    const i = estado.secciones.indexOf(seccion);
    return i === -1 ? estado.secciones.length - 1.5 : i;
  };

  return [...grupos.entries()].sort((a, b) => clave(a[0]) - clave(b[0]));
}


/* --- Dibujar la lista en pantalla --- */
function dibujar() {
  const lista = $('lista');
  lista.innerHTML = '';

  const total = estado.entradas.length;
  const aExtraer = estado.entradas.filter(e => !e.hechos && e.link).length;
  $('contador').textContent = total ? `· ${total} ${total === 1 ? 'entrada' : 'entradas'}` : '';

  if (!total) {
    lista.innerHTML = '<p class="vacio">Todavía no cargaste nada. Empezá por el Top Story.</p>';
    return;
  }

  for (const [seccion, entradas] of agrupar()) {
    const grupo = document.createElement('div');
    grupo.className = 'grupo';

    const h3 = document.createElement('h3');
    h3.innerHTML = `<span>${escapar(seccion)}</span><span>${entradas.length}</span>`;
    grupo.appendChild(h3);

    entradas.forEach(entrada => {
      const div = document.createElement('div');
      div.className = 'entrada';
      // La recién agregada se marca con el rojo del corrector un segundo
      if (entrada.id === ultimoAgregado) div.classList.add('recien');

      const cuerpo = document.createElement('div');

      const etiqueta = document.createElement('div');
      etiqueta.className = 'etiqueta';
      etiqueta.textContent = entrada.etiqueta || '(sin etiqueta todavía)';
      cuerpo.appendChild(etiqueta);

      if (entrada.bloque) {
        const bloque = document.createElement('div');
        bloque.className = 'angulo';
        bloque.textContent = `Bloque: ${entrada.bloque}`;
        cuerpo.appendChild(bloque);
      }

      if (entrada.angulo) {
        const angulo = document.createElement('div');
        angulo.className = 'angulo';
        angulo.textContent = entrada.angulo;
        cuerpo.appendChild(angulo);
      }

      const meta = document.createElement('div');
      meta.className = 'meta';
      const partes = [];
      if (entrada.fuente) partes.push(escapar(entrada.fuente));
      if (entrada.link) partes.push(`<a href="${escapar(entrada.link)}" target="_blank" rel="noopener">${escapar(acortar(entrada.link))}</a>`);
      meta.innerHTML = partes.join(' · ') || '—';
      cuerpo.appendChild(meta);

      if (!entrada.hechos) {
        const aviso = document.createElement('span');
        aviso.className = entrada.link ? 'marca-lee-link' : 'marca-falta';
        aviso.textContent = entrada.link
          ? 'el modelo lee el link'
          : 'sin hechos y sin link';
        cuerpo.appendChild(aviso);
      }

      const acciones = document.createElement('div');
      acciones.className = 'acciones';
      acciones.appendChild(boton('↑', () => mover(entrada.id, -1)));
      acciones.appendChild(boton('↓', () => mover(entrada.id, 1)));
      acciones.appendChild(boton('editar', () => editar(entrada.id)));
      acciones.appendChild(boton('borrar', () => borrar(entrada.id)));

      div.appendChild(cuerpo);
      div.appendChild(acciones);
      grupo.appendChild(div);
    });

    lista.appendChild(grupo);
  }

  ultimoAgregado = null;   // la marca dura un solo dibujado

  if (aExtraer) {
    const aviso = document.createElement('p');
    aviso.className = 'aviso';
    aviso.innerHTML = `<strong>El modelo va a sacar los datos de ${aExtraer} ${aExtraer === 1 ? 'link' : 'links'}.</strong> Al final del borrador te lista exactamente qué extrajo de cada página. Revisá esa lista antes que el texto.`;
    lista.appendChild(aviso);
  }
}

function boton(texto, alHacerClic) {
  const b = document.createElement('button');
  b.className = 'chico';
  b.textContent = texto;
  b.addEventListener('click', alHacerClic);
  return b;
}

/* Convierte caracteres peligrosos en texto plano, para que un título
   con < o & no rompa la página */
function escapar(texto) {
  const d = document.createElement('div');
  d.textContent = texto == null ? '' : String(texto);
  return d.innerHTML;
}

function acortar(url) {
  try {
    const u = new URL(url);
    return u.hostname.replace(/^www\./, '') + (u.pathname.length > 1 ? '…' : '');
  } catch (e) {
    return url;
  }
}


/* === 4. GENERAR EL PEDIDO ========================================= */

$('btn-generar').addEventListener('click', () => {
  if (!estado.entradas.length) {
    alert('Cargá al menos una entrada antes de generar el pedido.');
    return;
  }
  $('salida').value = construirPrompt();
  $('salida').scrollIntoView({ behavior: 'smooth', block: 'center' });
});

function construirPrompt() {
  const lineas = [];

  lineas.push(estado.guia.trim());
  lineas.push('');
  lineas.push(`Sections of this newsletter, in order: ${estado.secciones.join(' · ')}. The last one is the closing round-up.`);
  lineas.push('');
  lineas.push('---');
  lineas.push('');
  lineas.push('# THIS ISSUE\'S MATERIAL');
  lineas.push('');

  if (estado.fecha) lineas.push(`Issue date: ${formatearFecha(estado.fecha)}`);
  if (estado.temaTopStory) lineas.push(`Top story subject: ${estado.temaTopStory}`);
  lineas.push('');

  for (const [seccion, entradas] of agrupar()) {
    lineas.push(`## ${seccion}`);
    lineas.push('');

    entradas.forEach((entrada, i) => {
      lineas.push(`### Item ${i + 1}${entrada.etiqueta ? ` — proposed label: "${entrada.etiqueta}"` : ' — label to be written'}`);
      if (entrada.bloque) lineas.push(`Sub-headline for this block: "${entrada.bloque}"`);
      if (entrada.fuente) lineas.push(`Source: ${entrada.fuente}`);
      if (entrada.link)   lineas.push(`URL to hyperlink: ${entrada.link}`);
      lineas.push('');
      if (entrada.hechos) {
        lineas.push('Facts (use these):');
        lineas.push(entrada.hechos);
      } else {
        lineas.push('NO FACTS SUPPLIED — open the URL above and take the facts from the page. List what you took in the verification checklist at the end.');
      }
      if (entrada.angulo) {
        lineas.push('');
        lineas.push(`Angle from the editor: ${entrada.angulo}`);
      }
      lineas.push('');
    });
  }

  lineas.push('---');
  lineas.push('');
  lineas.push('# WHAT TO PRODUCE');
  lineas.push('');
  lineas.push('Write the full issue in English, in this order:');
  lineas.push('1. A headline for the issue.');
  lineas.push('2. The top story, with its own bold sub-headline.');
  lineas.push('3. The editorial section, if my style guide calls for one.');
  lineas.push('4. The "In this issue" teaser line.');
  lineas.push('5. Every other section, in the order given above, with the closing round-up last.');
  lineas.push('');
  lineas.push('Then stop, draw a horizontal rule, and produce a section headed **VERIFICATION CHECKLIST**. It is for me, not for readers — it will never be published. Use these five headings, in this order, and put "None." under any that is empty. Do not add commentary, do not summarise, do not congratulate yourself.');
  lineas.push('');
  lineas.push('**1. Sourced from the page, not from my notes.** Every item where I gave you no facts and you opened the URL yourself. For each: the label, the URL, and the specific figures, names, titles, dates and quotes you took from that page. This is the list I check first.');
  lineas.push('');
  lineas.push('**2. Pages I could not open.** Every URL that was paywalled, blocked, dead, or returned something unrelated to the item.');
  lineas.push('');
  lineas.push('**3. Thin material.** Every item where you had to write something shorter or vaguer than the section normally carries, and what specifically is missing — a figure, a second source, a response from the accused party, a date.');
  lineas.push('');
  lineas.push('**4. Every [VERIFICAR] you left in the draft.** Quote the sentence and say in one line exactly what needs checking and where I would check it.');
  lineas.push('');
  lineas.push('**5. Names, figures and titles you are not certain of.** Spellings, official job titles, currency conversions, institutional names, and any number you carried over without being able to confirm it.');
  lineas.push('');
  lineas.push('If you wrote anything in the draft that does not trace back either to my notes or to a page you opened, say so here plainly.');

  return lineas.join('\n');
}

function formatearFecha(iso) {
  const [a, m, d] = iso.split('-');
  return `${d}.${m}.${a.slice(2)}`;   // 12.08.26
}


/* --- Copiar al portapapeles --- */
$('btn-copiar').addEventListener('click', async () => {
  const texto = $('salida').value;
  if (!texto) { alert('Primero generá el pedido.'); return; }

  try {
    await navigator.clipboard.writeText(texto);
    avisoBoton($('btn-copiar'), 'Copiado ✓');
  } catch (e) {
    // Si el navegador no deja usar el portapapeles, seleccionamos el texto
    $('salida').select();
    avisoBoton($('btn-copiar'), 'Copiá con Ctrl+C');
  }
});

function avisoBoton(boton, texto) {
  const original = boton.textContent;
  boton.textContent = texto;
  setTimeout(() => { boton.textContent = original; }, 1800);
}


/* === EL ARCHIVO DE NÚMEROS ========================================
   "Cerrar número" mueve todo lo cargado al archivo y deja la mesa
   limpia para la semana siguiente. Nada se borra: lo anterior queda
   guardado y podés recuperarlo o consultarlo cuando quieras.
   ================================================================= */

$('btn-cerrar-numero').addEventListener('click', () => {
  if (!estado.entradas.length) {
    alert('No hay nada cargado para cerrar.');
    return;
  }

  const nombre = estado.temaTopStory || estado.fecha || 'sin título';
  if (!confirm(`¿Cerrar el número "${nombre}"?\n\nSe archivan ${estado.entradas.length} entradas y arrancás la semana siguiente en limpio. No se pierde nada.`)) return;

  estado.archivo.unshift({
    id: Date.now().toString(36),
    fecha: estado.fecha,
    temaTopStory: estado.temaTopStory,
    entradas: estado.entradas,
    cerradoEl: new Date().toISOString()
  });

  estado.entradas = [];
  estado.temaTopStory = '';
  estado.fecha = sumarUnaSemana(estado.fecha);   // adelanta la fecha al próximo número

  guardar();
  iniciar();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* Suma siete días a una fecha en formato AAAA-MM-DD.
   Si no había fecha cargada, devuelve vacío. */
function sumarUnaSemana(iso) {
  if (!iso) return '';
  const d = new Date(iso + 'T12:00:00');   // mediodía, para que no lo corra el huso horario
  d.setDate(d.getDate() + 7);
  return d.toISOString().slice(0, 10);
}

function dibujarArchivo() {
  const caja = $('archivo');
  caja.innerHTML = '';

  if (!estado.archivo.length) {
    caja.innerHTML = '<p class="vacio">Todavía no cerraste ningún número.</p>';
    return;
  }

  estado.archivo.forEach(numero => {
    const div = document.createElement('div');
    div.className = 'entrada';

    const cuerpo = document.createElement('div');

    const titulo = document.createElement('div');
    titulo.className = 'etiqueta';
    titulo.textContent = numero.temaTopStory || '(sin tema de Top Story)';
    cuerpo.appendChild(titulo);

    const meta = document.createElement('div');
    meta.className = 'meta';
    const cuantas = numero.entradas.length;
    meta.textContent = `${numero.fecha ? formatearFecha(numero.fecha) + ' · ' : ''}${cuantas} ${cuantas === 1 ? 'entrada' : 'entradas'}`;
    cuerpo.appendChild(meta);

    const acciones = document.createElement('div');
    acciones.className = 'acciones';
    acciones.appendChild(boton('recuperar', () => recuperarNumero(numero.id)));
    acciones.appendChild(boton('borrar', () => borrarNumero(numero.id)));

    div.appendChild(cuerpo);
    div.appendChild(acciones);
    caja.appendChild(div);
  });
}

/* Trae las entradas de un número archivado de vuelta a la mesa de trabajo.
   Sirve para arrastrar una noticia que quedó afuera de un número anterior. */
function recuperarNumero(id) {
  const numero = estado.archivo.find(n => n.id === id);
  if (!numero) return;

  if (estado.entradas.length) {
    if (!confirm(`Ya tenés ${estado.entradas.length} entradas cargadas.\n\nLas ${numero.entradas.length} del número archivado se suman a lo que hay. ¿Seguir?`)) return;
  }

  estado.entradas = estado.entradas.concat(numero.entradas);
  estado.archivo = estado.archivo.filter(n => n.id !== id);
  if (!estado.temaTopStory) estado.temaTopStory = numero.temaTopStory || '';

  guardar();
  iniciar();
}

function borrarNumero(id) {
  const numero = estado.archivo.find(n => n.id === id);
  if (!numero) return;
  const nombre = numero.temaTopStory || (numero.fecha ? formatearFecha(numero.fecha) : 'este número');
  if (!confirm(`¿Borrar del archivo "${nombre}" y sus ${numero.entradas.length} entradas?\n\nEsto no se puede deshacer.`)) return;
  estado.archivo = estado.archivo.filter(n => n.id !== id);
  guardar();
  dibujarArchivo();
}


/* --- Copia de seguridad --- */
$('btn-exportar').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(estado, null, 2)], { type: 'application/json' });
  const enlace = document.createElement('a');
  enlace.href = URL.createObjectURL(blob);
  enlace.download = `armador-${estado.fecha || 'sin-fecha'}.json`;
  enlace.click();
  URL.revokeObjectURL(enlace.href);
});

$('btn-importar').addEventListener('click', () => $('archivo-importar').click());

$('archivo-importar').addEventListener('change', evento => {
  const archivo = evento.target.files[0];
  if (!archivo) return;

  const lector = new FileReader();
  lector.onload = () => {
    try {
      const datos = JSON.parse(lector.result);
      if (!Array.isArray(datos.entradas)) throw new Error('formato inesperado');
      if (!confirm('Esto reemplaza todo lo que tenés cargado. ¿Seguir?')) return;
      estado = {
        fecha: datos.fecha || '',
        temaTopStory: datos.temaTopStory || '',
        guia: typeof datos.guia === 'string' && datos.guia.trim() ? datos.guia : GUIA_POR_DEFECTO,
        secciones: Array.isArray(datos.secciones) && datos.secciones.length
          ? datos.secciones
          : [...SECCIONES_POR_DEFECTO],
        entradas: datos.entradas,
        archivo: Array.isArray(datos.archivo) ? datos.archivo : []
      };
      guardar();
      iniciar();
    } catch (e) {
      alert('Ese archivo no es una copia de seguridad válida.');
    }
  };
  lector.readAsText(archivo);
  evento.target.value = '';   // para poder reimportar el mismo archivo
});

$('btn-vaciar').addEventListener('click', () => {
  const cuantas = estado.entradas.length;
  const numeros = estado.archivo.length;
  if (!confirm(`Esto borra ${cuantas} entradas cargadas Y los ${numeros} números del archivo.\n\nTu guía de estilo y tus secciones quedan.\n\nSi solo querés empezar la semana en limpio, usá "Cerrar número".`)) return;
  if (!confirm('En serio: no hay vuelta atrás. ¿Exportaste una copia de seguridad?')) return;
  estado.fecha = '';
  estado.temaTopStory = '';
  estado.entradas = [];
  estado.archivo = [];
  guardar();
  iniciar();
});


/* === ARRANQUE ===================================================== */

function iniciar() {
  $('fecha').value = estado.fecha;
  $('topstory-tema').value = estado.temaTopStory;
  $('guia').value = estado.guia;
  $('secciones-lista').value = estado.secciones.join('\n');
  poblarSelectSecciones();
  $('hoy').textContent = new Date().toLocaleDateString('es-PY', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });
  limpiarFormulario();
  dibujar();
  dibujarArchivo();
}

cargar();
iniciar();
