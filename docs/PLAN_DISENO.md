# Plan de diseño: la malla como recorrido

Plan para rediseñar la página junto con el cambio a la malla de Admisión 2027. El público, el tono y las anti-referencias están en [`PRODUCT.md`](../PRODUCT.md). Los datos del plan nuevo y las equivalencias, en [`MALLA_2027.md`](MALLA_2027.md).

Maquetas: [lienzo de diseño](https://claude.ai/artifact/U92BGpzJw9TjdWbdHHUioG). Arriba está la versión vigente, **A, que en las maquetas es verde y en el código es azul** (elegir un optativo, ficha del ramo y celular). Abajo, la primera ronda con los tres conceptos (A · Recorrido, B · Río, C · Plano).

## 1. Punto de partida

Lo que conviene conservar de la versión actual:

- Las reglas: desbloqueo por prerrequisitos, cascada al desmarcar, estado "en curso", ramos que esperan un prerrequisito en curso.
- **El verde como identidad.** La página ya es verde y quienes la usan la reconocen así.
- La lectura por semestre, de izquierda a derecha.
- El progreso guardado en el navegador.

Lo que el rediseño tiene que resolver (revisión de la página desplegada, 8-dic-2026):

| Problema | Efecto |
|---|---|
| A 1440 px se ven 5,5 de 11 semestres y no hay ninguna referencia de dónde estás | Hay que desplazarse para entender la carrera. El postulante no ve su forma completa. |
| Las columnas se oscurecen semestre a semestre | En los semestres 7 a 9, un ramo aprobado (verde y tachado) casi no se distingue del fondo. |
| Aprobado = tachado | Lo que ya aprobaste se vuelve lo más difícil de leer. |
| Bloqueado: gris muy claro sobre blanco | No se lee el nombre del ramo. |
| La leyenda está dentro del modal de ayuda | Los colores no se explican mientras miras la malla. |
| No hay progreso global ni hitos | No responde "¿cuánto me falta para el Bachillerato?". |
| Los optativos aparecen como ramos fijos y encadenados (`ELECT101` exige `ELECT100`) | No se ve que son una elección ni cuáles son las opciones. |
| No hay información del ramo más allá del nombre | Para saber de qué trata hay que buscar el programa en otra parte. |
| En móvil, una columna de 6.700 px de alto; el contador flotante tapa los encabezados; dice "Desliza horizontalmente" | Hay que recorrer todo para llegar al semestre actual. |
| "En curso" se marca con click derecho o pulsación larga | Son gestos que nadie descubre, y la pulsación larga falla en Android (bug 4 de `EVALUACION.md`). |
| Tarjetas `div` con `onClick` | No se pueden usar con teclado ni con lector de pantalla. |
| Se cargan las fuentes Geist, pero la página se ve en Arial | Peso de descarga sin uso; la tipografía no tiene voz. |

## 2. Tres ideas y la elegida

| Concepto | Idea | A favor | En contra |
|---|---|---|---|
| **A · Recorrido** | La carrera como una línea de transporte: cada semestre es un tramo, cada ramo una estación y los grados son combinaciones. | Calza con "mapa / recorrido". Funciona igual en escritorio y en móvil (la línea se vuelve vertical). Explica prerrequisitos y avance sin texto extra. | Exige disciplina para que la metáfora no se vuelva decorativa. |
| B · Río | La carrera como un río que baja hacia el título; los hitos son puentes. | Muy reconocible y propio del sur de Chile. | El agua y los puentes compiten con los datos. En móvil la metáfora pierde fuerza. |
| C · Plano | La malla como plano técnico: grilla, cotas, cajetín y marcas de revisión. | Excelente para comparar planes ("Δ antes V", "N"). | Frío para un postulante. Se acerca al "dashboard". |

**Se eligió A · Recorrido.** De C se toma una sola cosa: las marcas de revisión para la vista "¿Qué cambió?" (sección 6.8), dibujadas con el lenguaje de A.

Decisiones de la revisión del 8-dic-2026:

- **El color es verde**, no el teal de la malla oficial. Da continuidad con la página actual.
- **Las áreas oficiales (especialidad, general, vinculante, optativa) no se dibujan en el mapa.** No ayudan a decidir qué tomar. Quedan como texto en la ficha.
- **Los optativos son una elección**: cada uno es una casilla que se llena con el ramo que eliges entre varias opciones.
- **Cada ramo tiene una ficha** con un resumen de su programa y el enlace al programa de asignatura.

## 3. La idea gráfica y cómo mantenerla

### Correspondencias

| En la malla | En el recorrido | Cómo se dibuja |
|---|---|---|
| Plan de estudios | Una línea | Nombre del plan en el selector; la línea siempre es verde. |
| Semestre | Tramo | Columna (escritorio) o tramo vertical (móvil), numerado en romanos I–X. |
| Ramo fijo | Estación | Nodo circular de 20 px más nombre y código. |
| Optativo | Bifurcación | Nodo en forma de pastilla (28 × 20 px). Al tocarlo se abre el selector, donde cada opción sale de la línea como un ramal. |
| Prerrequisito | Conexión | Al seleccionar un ramo se resaltan las estaciones que requiere y las que desbloquea. |
| Bachillerato, Licenciatura, Título | Combinación | Barra gris institucional entre tramos, que se llena de verde con el avance. |
| Avance | Línea recorrida | El tramo superior se pinta de verde hasta el semestre actual. |
| Semestre actual | "Estás aquí" | Estación del semestre con anillo grueso y la etiqueta "Actual"; botón "Ir a hoy". |

### Reglas

1. **Todo elemento nuevo se expresa como línea, estación, bifurcación o combinación.** Si no cabe, probablemente sobra.
2. **El verde es la línea y nada más.** Indica avance, foco y acciones principales. No se usa para decorar.
3. **Lo que no orienta no se pinta.** Las áreas viven en la ficha, como texto. En el mapa no hay más colores que el verde, los grises y el gris de los hitos.
4. **El relleno del nodo dice el estado y la forma dice el tipo:** círculo para un ramo fijo, pastilla para un optativo.
5. **Un solo grosor de línea por rol:** 2 px para conexiones y ramales, 4 px para el tramo general y 8 px para las barras de hito.
6. **Nada de íconos ilustrativos, insignias ni confeti.** El único "logro" es que la línea avance y la barra de hito se llene.
7. **Ninguna pantalla sin orientación:** el tramo general (I–X con hitos) está siempre visible, arriba en escritorio y comprimido en la cabecera en móvil.

## 4. Tokens

Implementarlos como variables CSS en `app/tokens.css`. Los valores son los de las maquetas en verde. Los verdes base vienen de la escala actual (`#2f6fd0`, `#1d5bb8`, `#123f80` en `MallaGrid.tsx`).

### Color

| Token | Valor | Uso | Contraste |
|---|---|---|---|
| `--linea` | `#2f6fd0` | Línea recorrida, relleno de nodos aprobados, anillos | 4,9:1 sobre blanco (solo elementos gráficos, nunca texto chico) |
| `--linea-texto` | `#1d5bb8` | Texto y enlaces azules, botón primario, foco, relleno de las barras de hito | 6,5:1 sobre blanco; 5,9:1 sobre `--fondo` |
| `--linea-fuerte` | `#123f80` | Barra superior, hover del botón primario | Texto blanco encima: 10,3:1 |
| `--linea-suave` | `#a3c3ee` | Tramo del semestre en curso | Decorativo |
| `--tinte` | `#e8f0fb` | Hover de filas, opción marcada, botón desactivado | — |
| `--seleccion` | `#dcebf8` | Fila del ramo seleccionado | — |
| `--tinta` | `#12243d` | Texto principal | 14:1 sobre `--fondo` |
| `--tinta-media` | `#2b4263` | Párrafos de la ficha | 10,2:1 sobre blanco |
| `--tinta-suave` | `#4a5f7d` | Texto secundario, códigos | 5,9:1 sobre `--fondo` |
| `--fondo` | `#f1f5fa` | Fondo de página (neutro apenas teñido de azul) | — |
| `--superficie` | `#ffffff` | Mapa, ficha | — |
| `--borde` | `#d3deec` | Separadores | — |
| `--hito` | `#58595b` | Gris de las barras de hito | 6,4:1 sobre `--fondo` |
| `--bloqueado` | `#6c80a0` | Contorno punteado de estaciones bloqueadas | 3,7:1 sobre `--fondo` |

El texto blanco dentro de las barras de hito va sobre `--hito` o sobre `--linea-texto`, nunca sobre `--linea` (4,9:1 alcanza, pero se deja el margen para texto de 14 px).

### Áreas y tipos de ramo

- En el mapa solo se distinguen **dos tipos**, por forma: ramo fijo (círculo) y optativo (pastilla).
- El ciclo de cada ramo se lee por los hitos: los semestres I a IV forman el Bachillerato y del V al VIII, la Licenciatura.
- El área oficial aparece como texto en la ficha: "Especialidad", "Formación general", "Vinculante" u "Optativo".
- Si más adelante hace falta mirar una sola categoría, se agrega un filtro ("Todos · Especialidad · Optativos") que atenúa el resto. No se vuelve a colorear el mapa por área.

### Tipografía

- **Poppins** (600 y 700) para títulos, números romanos de tramo y cifras de avance. Es la fuente de la malla oficial.
- **Source Sans 3** (400, 600) para nombres de ramos, ficha y textos. Es humanista y se lee bien en tamaños chicos; contrasta con la geometría de Poppins.
- Cargar ambas con `next/font/google` y quitar Geist.
- Escala: 13 / 15 / 17 / 20 / 30 px. El nombre del ramo va en 15 px y el código en 13 px; el cuerpo de la ficha en 15 px.
- Números con `font-variant-numeric: tabular-nums` en créditos y contadores.

### Espaciado y forma

- Escala de 4 px: 4, 8, 12, 16, 24, 32, 48.
- Radios: 6 px en etiquetas, 8 px en filas y botones, 12 px en la ficha, círculo o pastilla en nodos.
- Sin sombras salvo en la ficha y la hoja inferior de móvil (`0 8px 24px rgb(20 92 50 / 0.10)`).

## 5. Estados de una estación

Valen igual para el círculo (ramo fijo) y la pastilla (optativo).

| Estado | Nodo | Nombre | Texto para lectores |
|---|---|---|---|
| Aprobado | Relleno `--linea`, borde `--linea-texto`, ✓ blanco | `--tinta`, sin tachar | "aprobado" |
| En curso | Anillo de 3 px `--linea` con punto central | `--tinta`, en negrita | "en curso" |
| Disponible | Anillo de 2 px `--linea` | `--tinta`, semibold | "disponible" |
| Espera prerrequisito en curso | Anillo de 2 px punteado `--linea-texto` | `--tinta` | "disponible cuando apruebes …" |
| Bloqueado | Anillo punteado `--bloqueado` | `--tinta-suave` | "bloqueado, requiere …" |
| Seleccionado | Cualquier estado; la fila toma `--seleccion` | — | `aria-current` |

Las formas tienen que distinguirse en escala de grises. Probarlo con el emulador de visión de Chrome DevTools (acromatopsia y deuteranopia).

## 6. Componentes

### 6.1 Barra superior
Fondo `--linea-fuerte`, texto blanco. Contiene el nombre de la carrera, el selector de plan (control segmentado: "Plan 2027" / "Plan anterior"), el avance en cifras ("37 de 64 ramos aprobados · 6 en curso") y el interruptor "Modo marcar". Debajo, una línea en texto chico: "Herramienta no oficial hecha por estudiantes". No usar el escudo ni el logo de la UACh.

### 6.2 Tramo general
Línea horizontal de 4 px con los semestres I–X como puntos y los tres hitos como estaciones de combinación con su nombre. La parte recorrida es verde; el resto, `--borde`. Cada punto es un botón que lleva a ese semestre.

### 6.3 Columna de semestre (tramo)
Encabezado con el número romano, la etiqueta "Actual" en el semestre en curso, el avance del semestre ("2 de 8") y el botón "Completar semestre". Las estaciones van unidas por una línea vertical de 4 px: verde si el semestre está completo, `--linea-suave` si está en curso y `--borde` si está por venir. Fondo blanco en todos los semestres: se eliminan los verdes por columna.

### 6.4 Estación (ramo fijo)
Un `<button>` con el nodo, el nombre (máximo tres líneas, sin cortar con "…") y una línea con código y estado. Altura mínima de 44 px. Foco visible: anillo de 2 px `--linea-texto` con 2 px de separación.

### 6.5 Casilla de optativo
El mismo botón, con el nodo en forma de pastilla. Según si ya se eligió el ramo:

| Situación | Nombre | Segunda línea |
|---|---|---|
| Sin elegir, disponible | "Optativo de Especialización II" | "Elegir ramo · 7 opciones ›", en `--linea-texto` y semibold |
| Sin elegir, bloqueado | "Optativo de Especialización III" | "Por elegir · 7 opciones", en `--tinta-suave` |
| Elegido | Nombre del ramo elegido ("Robótica Móvil") | "Optativo I · en curso" |

Se puede elegir con anticipación aunque la casilla esté bloqueada: sirve para planificar.

### 6.6 Selector de optativos
Se abre en el panel de la derecha (escritorio) o en la hoja inferior (móvil) al tocar una casilla.

- **Encabezado:** código y semestre del cupo, nombre del cupo y una frase que explica la regla: "Eliges un ramo de la oferta del semestre. En la carrera tomas 4 optativos de especialización y 4 de profundización."
- **Cupos:** una pastilla por cupo del grupo, rellena si ya tiene ramo, y el texto "1 de 4 elegidos".
- **Opciones como ramales:** una línea vertical de 2 px y, para cada opción, un ramal de 14 px que termina en un nodo de 16 px. La opción marcada pinta su ramal y su nodo de verde (anillo de 5 px). Cada opción muestra su nombre, su requisito con ✓ si está cumplido y un enlace "Programa".
- **Opciones ocupadas:** una opción ya elegida en otro cupo aparece con nodo punteado y el texto "Ya está en Optativo I". No se puede elegir dos veces.
- **Otro ramo:** al final de la lista, "Otro (escribir nombre)" para un optativo que no esté en el catálogo.
- **Confirmar:** el botón dice "Elegir Desarrollo de Videojuegos". Una vez elegido, pasa a "Elegido: Desarrollo de Videojuegos". Se puede cambiar mientras el ramo no esté aprobado.
- Elegir no cambia el estado. "En curso" y "aprobado" se marcan después, sobre la casilla ya llena.

### 6.7 Ficha del ramo
Reemplaza al modal de ayuda como lugar donde se explica cada ramo.

- Escritorio: panel fijo de 340 px a la derecha. Sin ramo seleccionado, muestra la leyenda y una instrucción breve.
- Móvil: hoja inferior que ocupa hasta el 65 % de la pantalla.
- Contenido, en este orden:
  1. Código, semestre y área ("INFO213 · Semestre VII · Especialidad").
  2. Nombre y estado.
  3. "De qué trata": resumen del programa en 2 o 3 líneas.
  4. Contenidos principales, como etiquetas.
  5. Créditos, "Requiere" y "Desbloquea".
  6. Enlace **"Programa de asignatura"**: el PDF oficial, que se abre en otra pestaña, con la fuente y la fecha.
  7. Botones "Marcar como aprobado" y "Marcar en curso".
- Lo que no está confirmado se escribe "Por confirmar", nunca se deja vacío ni se pone 0. Si no hay programa publicado, se escribe "Programa no publicado" y no se muestra enlace.

### 6.8 Vista "¿Qué cambió?"
Interruptor en la barra superior, solo con el Plan 2027 activo. Sobre cada estación aparece una marca: **N** (ramo nuevo), **Δ** (cambió de semestre o de nombre, con el detalle en la ficha) o nada si no cambió. Una lista aparte enumera los ramos del plan anterior que desaparecen. Las equivalencias de confianza media se marcan "equivalencia no oficial".

### 6.9 Leyenda
Siempre visible, en una franja bajo el mapa (escritorio) o plegada bajo la cabecera (móvil). Tiene dos grupos: **Estado** (aprobado, en curso, disponible, bloqueado) y **Forma** (ramo fijo, optativo). El modal de ayuda queda solo para atajos de teclado y preguntas frecuentes.

## 7. Datos nuevos

Lo que hay que agregar a los JSON para los optativos y la ficha:

```jsonc
// En cada asignatura (todo opcional)
{
  "codigo": "INFO213",
  "resumen": "Cómo pasar de los requisitos a un diseño que se pueda mantener…",
  "contenidos": ["Arquitectura de software", "Patrones de diseño"],
  "programa": { "url": "https://…/INFO213.pdf", "fuente": "Escuela de Ingeniería Civil en Informática", "fecha": "2027-03" }
}

// Cada cupo de optativo se marca como tal y deja de exigir el cupo anterior
{ "codigo": "ELECT101", "nombre": "Optativo de Especialización II", "tipo": "optativo", "grupo": "especializacion", "prerrequisitos": [] }

// public/data/optativos-2027.json: el catálogo de opciones por grupo
{
  "grupos": {
    "especializacion": {
      "nombre": "Optativos de especialización",
      "cupos": ["ELECT100", "ELECT101", "ELECT111", "ELECT118"],
      "opciones": [
        { "codigo": "…", "nombre": "…", "prerrequisitos": ["…"], "programa": { "url": "…" } }
      ]
    },
    "profundizacion": { "cupos": ["ELECT112", "ELECT116", "ELECT126", "ELECT145"], "opciones": [] },
    "formacionGeneral": { "cupos": ["ELECT12"], "opciones": [] }
  }
}
```

- El progreso pasa a `version: 2` y guarda las elecciones: `{ version: 2, aprobadas, enCurso, elecciones: { "ELECT101": "<código de la opción>" } }`. Al cargar una `version: 1`, `elecciones` queda vacío.
- Los prerrequisitos de la opción elegida pasan a ser los del cupo.
- En el plan anterior los cupos son `ELECT100`, `ELECT101` y `ELECT111` (especialización), `ELECT112` y `ELECT116` (profundización) y `ELECT12` (formación general). Se quita la cadena artificial `ELECT101 → ELECT100` (punto 17 de `EVALUACION.md`).

## 8. Diseño por tamaño de pantalla

| Ancho | Distribución |
|---|---|
| ≥ 1280 px | Tramo general arriba. Ventana de 4 semestres más la barra de hito que corresponda, más la ficha de 340 px. Flechas y el tramo general para moverse. Botón "Ver malla completa". |
| 1024–1279 px | 3 semestres más la ficha. |
| 768–1023 px | 3 semestres; la ficha pasa a ser hoja inferior. |
| < 768 px | Línea vertical: cada semestre es una estación grande. El semestre actual se abre por defecto; los demás se abren al tocarlos. Barra inferior con "Ir a hoy". |

**Vista completa** (pensada para postulantes): los 10 semestres en una pantalla, con las estaciones reducidas al nodo y un nombre corto. Se activa con "Ver malla completa" y es la vista inicial cuando no hay progreso guardado.

## 9. Interacción

- **Tocar o hacer click en una estación la selecciona** y abre la ficha. Las acciones están en la ficha. Así desaparecen el click derecho y la pulsación larga, y con ellos el bug 4.
- **Tocar una casilla de optativo** abre el selector (6.6) en lugar de la ficha. Si ya tiene ramo elegido, el selector lo muestra marcado y el enlace "Ver ficha" lleva a la ficha de ese ramo.
- **Modo marcar**, para cargar el avance de una vez: un interruptor en la barra superior. Mientras está activo, tocar una estación la aprueba o la desaprueba directamente, como hoy.
- **Teclado:** flechas para moverse entre estaciones de un semestre y entre semestres; Enter abre la ficha; `A` aprueba y `C` marca en curso con la ficha abierta; Escape la cierra. En el selector, las opciones son un grupo de radio: flechas para recorrerlas y Enter para elegir.
- **Prerrequisitos:** al seleccionar un ramo, las estaciones que requiere y las que desbloquea llevan un contorno y la etiqueta "Requisito" o "Siguiente". El resto no se atenúa: al 40 % de opacidad el texto dejaba de cumplir el contraste AA.
- **Desmarcar en cascada:** si afecta a otros ramos, antes de hacerlo la ficha dice cuáles ("También se desmarcarán: Programación Orientada a Objeto, Estructura de Datos y Algoritmos") y ofrece "Deshacer" durante 6 segundos.
- **Reiniciar progreso:** en el menú de la barra superior, con confirmación.

## 10. Movimiento

- Cambios de estado de un nodo: 160 ms, `cubic-bezier(0.25, 1, 0.5, 1)` (ease-out-quart).
- Línea recorrida y barras de hito: el relleno crece en 240 ms con `transform: scaleX/scaleY`, no animando el ancho.
- Al elegir un optativo, el ramal marcado se pinta de verde en 160 ms y la casilla del mapa cambia su nombre con un fundido de 120 ms.
- Ficha y hoja inferior: entran en 200 ms con desplazamiento de 16 px y opacidad.
- Sin rebotes ni animaciones al cargar la página.
- Con `prefers-reduced-motion: reduce`, todo cambia sin transición.

## 11. Accesibilidad

- WCAG 2.1 AA (supuesto por confirmar en `PRODUCT.md`). Los contrastes de la sección 4 ya lo cumplen.
- Cada estación es un `<button>` con `aria-label` completo: "INFO063 Introducción a la Programación, 7 créditos, aprobado". Una casilla de optativo: "Optativo de Especialización II, sin elegir, 7 opciones".
- El selector es un `role="radiogroup"` con un `<input type="radio">` por opción; las ocupadas van `disabled` con su motivo en el texto.
- Las columnas son `<section>` con encabezado; el tramo general es un `<nav>`.
- Los cambios de estado se anuncian en una región `aria-live="polite"` ("Introducción a la Programación marcada como aprobada; se desbloquearon 3 ramos").
- El enlace al programa dice que abre otra pestaña y que es un PDF.
- `lang="es"` en `layout.tsx`.

## 12. Fases de implementación

Cada fase se puede desplegar sola. Las fases 1 a 4 mejoran el plan anterior antes de que exista el multi-plan.

| Fase | Qué incluye | Lista cuando |
|---|---|---|
| 0 · Base | `tokens.css` con la paleta verde, fuentes con `next/font`, CSS Modules, `lang="es"`. Quitar Geist y los `<style>` inline. Partir `MallaGrid` (fase 2 de `EVALUACION.md`). | La página se ve igual, pero sin estilos inline ni Geist. |
| 1 · Estaciones | Componentes `Estacion` y `Tramo` con los estados de la sección 5. Fondo neutro y sin tachado. Navegación con teclado. | Todos los estados se distinguen en escala de grises; se puede usar sin mouse. |
| 2 · Ficha | Panel y hoja inferior, modo marcar, deshacer la cascada, reiniciar progreso. Campos `resumen`, `contenidos` y `programa` en el JSON. Se eliminan el click derecho y la pulsación larga. | Cada ramo con programa conocido enlaza a él; en Android, marcar "en curso" funciona al primer intento. |
| 3 · Recorrido | Tramo general, barras de hito, línea recorrida, "Ir a hoy", leyenda siempre visible. | Se ve el avance hacia los tres grados sin abrir nada. |
| 4 · Optativos | Casillas con forma de pastilla, selector, catálogo `optativos-*.json`, `elecciones` en el progreso (`version: 2`), quitar la cadena `ELECT100 → ELECT101`. | Se elige un optativo en dos toques y la elección sobrevive a recargar la página. |
| 5 · Multi-plan | Selector de plan, `malla-2027.json`, "Por confirmar". Clave de `localStorage` por plan. Depende del tipo `Plan` (`MALLA_2027.md`). | Se cambia de plan sin perder el avance de ninguno. |
| 6 · Móvil | Línea vertical, semestre actual abierto por defecto, selector y ficha en hoja inferior. | Desde que se abre la página, se llega al semestre actual en ≤ 1 toque. |
| 7 · Comparar | Vista "¿Qué cambió?" y, si los datos oficiales lo permiten, el simulador de transición. | Un estudiante del plan anterior ve qué ramos le convalidarían. Depende de la tabla oficial. |

## 13. Estado de la implementación (8-dic-2026)

El diseño está en código (`components/malla/`, `app/MallaPageClient.tsx`), con **optativos y fichas de ejemplo** (`public/data/optativos.json` y `fichas.json`, ambos con `"ejemplo": true`). La página lo avisa en la franja bajo la barra y en cada ficha.

| Fase | Estado |
|---|---|
| 0 · Base | Lista. Tokens en `globals.css`, Poppins y Source Sans 3 con `next/font`, CSS Modules, `lang="es"`. `MallaGrid` y `AsignaturaCard` se borraron. |
| 1 · Estaciones | Lista, salvo las flechas del teclado: cada estación es un `<button>` y se recorre con Tab. |
| 2 · Ficha | Lista. Panel lateral (≥ 1024 px), panel flotante (768–1023 px) y hoja inferior (< 768 px). Sin enlaces reales a programas todavía. |
| 3 · Recorrido | Lista. |
| 4 · Optativos | Lista con datos de ejemplo. **No** se quitó la cadena `ELECT100 → ELECT101 → …` de `malla.json`: es un cambio de datos que debe confirmar quien mantiene el proyecto. |
| 5 · Multi-plan | Lista. El plan elegido se guarda en `malla-info-uach:plan`. Falta la etiqueta "Por confirmar" por ramo. |
| 6 · Móvil | Lista. |
| 7 · Comparar | Pendiente. |

Diferencias con lo escrito arriba:

- **El selector va dentro de la ficha.** Al tocar un optativo se abre su ficha con las opciones arriba; no hay un paso "Ver ficha" aparte.
- **La cascada no avisa antes:** se aplica y un aviso dice cuántos ramos se quitaron, con "Deshacer" durante 6 s (el tiempo se detiene con el puntero o el foco encima).
- **Reiniciar no pide confirmación:** borra y ofrece "Deshacer" durante 10 s.
- **"Quitar aprobados"** aparece solo en el último semestre completo, para no repetir el mismo enlace en cada columna del pasado.
- **Avance por ramos, no por créditos:** los hitos cuentan ramos aprobados sobre el total hasta ese semestre, porque el plan 2027 no tiene créditos. Memoria y Artículo cuentan como un solo ramo.
- **En tablet** los nombres de los grados van sobre la línea del tramo general y los semestres debajo, para que no choquen.

Falta: vista completa para postulantes, vista "¿Qué cambió?", flechas y atajos `A`/`C` del teclado, la etiqueta "Por confirmar" y el script que valida los datos.

## 14. Pendientes y riesgos

- **Lista de optativos:** las opciones de las maquetas son de ejemplo. Falta la oferta real de cada grupo (especialización, profundización y formación general), con sus prerrequisitos.
- **Fuente de los programas:** no se encontró un sitio público con los programas de asignatura. `informatica.inf.uach.cl` no respondió desde aquí. Hay que definir de dónde salen los enlaces: un sitio de la Escuela, PDFs que se suban al repositorio o enlaces que aporten los estudiantes.
- **Reglas de los optativos:** confirmar si un mismo ramo puede contar como especialización o como profundización, y si la oferta cambia cada semestre.
- **Créditos y prerrequisitos del plan 2027** no están publicados. Hasta entonces el plan 2027 funciona como mapa para explorar, no para marcar avance con bloqueos. La UI lo dice en la barra superior.
- **Uso de la identidad UACh:** la página no debe parecer un sitio oficial. Por eso no lleva escudo ni logo y dice que es no oficial.
- **Vista completa a 1280 px:** el nombre del ramo cabe en unos 110 px por columna. Validarlo con los nombres más largos ("Tecnologías de Información para la Gestión Organizacional", "Procesamiento del Lenguaje Natural e IA Generativa").
- **Postulantes:** confirmar con 2 o 3 personas que la vista completa se entiende sin explicación.
