# El Armador

Una herramienta para juntar el material de un newsletter durante la semana y
convertirlo en un pedido ordenado para que un modelo de lenguaje escriba el
borrador.

**No escribe el texto por vos.** Te ahorra la parte tediosa: juntar links,
clasificarlos, ordenarlos y formatearlos. La escritura y la verificación
siguen siendo tuyas.

Es una sola página web. No necesita instalar nada, no necesita servidor,
no manda tus datos a ningún lado.

---

## Cómo se usa

### 1. Configurala una vez

**Tu guía de estilo.** Es lo más importante. Viene una de ejemplo: reemplazala
por la tuya. Lo que mejor funciona es destilarla de números que ya publicaste —
tomá dos o tres y anotá qué se repite:

- Cómo abrís cada nota.
- Largo típico de cada ítem.
- Cómo presentás a alguien por primera vez.
- Qué palabras nunca usás.
- Si usás ortografía británica o americana.
- Cómo se ve un buen título de sección tuyo.

Escribila en el idioma en el que publicás: las instrucciones en el mismo idioma
que la salida funcionan mejor.

**Tus secciones.** Una por línea, en el orden en que van. La primera es la nota
principal. La última es el cierre breve.

### 2. Cargá material durante la semana

Por cada noticia:

| Campo | Para qué |
|---|---|
| Sección | Dónde va en el número |
| Subtítulo del bloque | El título que agrupa dos o tres ítems. Opcional |
| Etiqueta en negrita | La frase corta que abre el ítem. Opcional |
| Link | La nota original |
| Fuente | El medio, o quién te lo pasó |
| Hechos duros | Las frases con los datos, pegadas de la nota |
| Tu ángulo | Por qué importa, qué contexto le falta al lector |

**Hace falta hechos duros o un link: uno de los dos.**

- Si pegás los hechos, el modelo usa esos y nada más.
- Si dejás los hechos vacíos, el modelo abre el link y saca los datos de ahí.
  La entrada queda marcada con "el modelo lee el link".
- Si no hay ninguno de los dos, la entrada se marca en rojo y no se guarda.

Cerrá la pestaña cuando quieras: todo queda guardado.

### 3. Generá el pedido

Apretá **Generar prompt** y después **Copiar**. Pegalo en Claude o ChatGPT.

El borrador vuelve con una **checklist de verificación** al final, que es la
parte que tenés que leer primero:

1. Qué sacó de cada página, en vez de tus notas.
2. Qué links no pudo abrir.
3. Dónde le faltó material.
4. Cada `[VERIFICAR]` que dejó y qué chequear.
5. Nombres, cifras y cargos de los que no está seguro.

### 4. Cuando publicaste

Apretá **Cerrar número**. El material se archiva y la fecha se adelanta siete
días. Los números anteriores quedan abajo, y podés **recuperar** cualquiera si
querés arrastrar una noticia que quedó afuera.

---

## Dónde se guardan tus datos

En el `localStorage` de tu navegador, o sea en tu computadora. Nada sale a
ningún servidor: ni tu guía de estilo, ni los links, ni tus notas.

Tres consecuencias:

- **Es por navegador y por máquina.** Cargás en la laptop, no aparece en el celular.
- **La versión online y el archivo local son dos cajones distintos.** Elegí uno
  y usá siempre ese.
- **Si limpiás los datos del navegador, se borra.** Por eso está
  **Exportar copia de seguridad**: te baja un `.json` con todo, incluido el
  archivo histórico. Hacelo una vez por mes.

---

## Límites conocidos

- **No escribe el texto.** Arma el pedido; el modelo escribe.
- **No busca noticias.** Vos las encontrás, la herramienta las ordena.
- **Depende de que el modelo pueda abrir los links.** Si una nota está detrás de
  un muro de pago o el sitio bloquea el acceso, el modelo tiene instrucción de
  avisarte en vez de inventar. Verificá siempre esa lista.
- **No verifica nada.** La responsabilidad de lo que se publica es de quien firma.

---

## Los archivos

```
el-armador/
├── index.html    ← la estructura: campos, botones, orden
├── estilos.css   ← cómo se ve. La paleta está arriba, como variables
├── guion.js      ← la lógica: guardar, ordenar, armar el pedido
└── README.md     ← esto
```

HTML, CSS y JavaScript sin librerías ni frameworks. Se abre con doble clic.

---

## Cómo publicarla

Es una página estática: sirve cualquier hosting gratuito.

Con **GitHub Pages**: subí los archivos a un repositorio, andá a
*Settings → Pages*, elegí la rama `main` y la carpeta `/ (root)`. En un minuto
tenés una URL pública.

---

Hecho en el Taller Anfibia.
