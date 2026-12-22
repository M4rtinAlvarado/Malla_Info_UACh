# Malla Interactiva — Ingeniería Civil en Informática UACh

Contexto del proyecto para retomarlo, tanto una persona como un agente de IA.

## Qué es

Una página web donde estudiantes de Ingeniería Civil en Informática (Universidad Austral de Chile) marcan las asignaturas de la malla curricular como **aprobadas** o **en curso**, eligen sus **optativos** y ven cuánto les falta para cada grado. La página bloquea y desbloquea ramos según los prerrequisitos. No es oficial y lo dice en la barra superior.

- Repositorio: https://github.com/M4rtinAlvarado/Malla_Info_UACh
- Despliegue: Vercel, desde `main` (https://malla-info-uach.vercel.app).
- Estado (dic-2026): rediseño "Recorrido" implementado, en azul (primero fue verde). Los optativos y las fichas son **de ejemplo** hasta tener los datos reales.

## Stack

- Next.js 15.3.8 (App Router), React 19 y TypeScript con `strict: true`.
- CSS Modules y tokens en variables CSS. Fuentes Poppins (títulos) y Source Sans 3 (texto) con `next/font`.
- No hay backend, base de datos, librería de UI ni tests.
- Los datos son JSON estáticos en `public/data/`, descargados con `fetch` en el cliente.

## Comandos

```bash
npm ci          # instalar dependencias
npm run dev     # servidor de desarrollo en http://localhost:3000
npm run build   # build de producción (también valida tipos)
npx tsc --noEmit  # revisar solo los tipos
```

`npm run lint` llama a `next lint`, pero ESLint no está instalado ni configurado.

## Estructura

```
app/
  layout.tsx            Fuentes, metadata y lang="es".
  page.tsx              'use client'; solo renderiza <MallaPageClient/>.
  MallaPageClient.tsx   Contenedor: carga datos, guarda el progreso y aplica las acciones
                        (aprobar, desaprobar en cascada, en curso, semestre, elegir optativo,
                        reiniciar, deshacer). Decide entre escritorio, tablet y móvil.
  globals.css           Tokens de color, radios, sombras, z-index; reset; foco; reduced-motion.
lib/
  malla.ts              Tipos (Asignatura, Malla, Progreso, Estado) y lógica pura: estadoDe,
                        getDependientes, normalizarProgreso, contarAvance, cargar/guardarProgreso.
  planes.ts             PLANES (anterior y 2027): archivo, clave de progreso, hitos, alternativas.
  optativos.ts          Catálogo de optativos y fichas: grupos, cupos por plan, elecciones,
                        mallaConElecciones (suma los prerrequisitos de la opción elegida).
  useMediaQuery.ts      Hook de media queries y scroll que respeta reduced-motion.
components/malla/
  vista.ts              Convierte malla + progreso en lo que pintan los componentes (sin React).
  malla.module.css      Todos los estilos del mapa, la ficha, la hoja y la versión móvil.
  BarraSuperior, TramoGeneral, Recorrido (escritorio), RecorridoVertical (móvil), Estacion,
  Leyenda, FichaRamo, SelectorOptativo, PanelInicio, Hoja, Aviso, Iconos.
public/data/
  malla.json            Plan anterior: 11 semestres y 62 asignaturas.
  malla-2027.json       Plan de admisión 2027 (BORRADOR): 10 semestres y 64 asignaturas,
                        sin créditos ni prerrequisitos.
  optativos.json        EJEMPLO: grupos de optativos, sus opciones y qué cupo es de qué grupo.
  fichas.json           EJEMPLO: resumen y contenidos de 8 ramos; aquí va el enlace al programa.
docs/
  EVALUACION.md         Revisión del código, bugs y mejoras priorizadas.
  MALLA_2027.md         Comparación entre planes, equivalencias y diseño multi-plan.
  PLAN_DISENO.md        Rediseño "Recorrido": tokens, estados, componentes, fases y estado actual.
PRODUCT.md              Público, tono, anti-referencias y principios de diseño.
```

## Modelo de datos

### `malla.json` y `malla-2027.json`

```jsonc
{
  "carrera": "Ingeniería Civil en Informática UACh",
  "años": [                       // las claves llevan ñ: "años", "año"
    { "año": 1, "semestres": [
      { "semestre": 1, "asignaturas": [
        { "codigo": "INFO063", "nombre": "...", "creditos": 7, "prerrequisitos": ["..."] }
      ]}
    ]}
  ]
}
```

- `prerrequisitos` es una lista de códigos que deben estar **todos** aprobados (relación Y). No existe la relación O.
- `malla.json` empieza con un BOM UTF-8. `fetch().json()` lo tolera, pero el `json.load` de Python falla (usar `utf-8-sig`).
- En `malla.json` los créditos suman 344 porque `INFO298` e `INFO299` son alternativas (Memoria o Artículo). El avance las cuenta como un solo ramo (`alternativas` en `lib/planes.ts`).
- En `malla.json`, `ELECT101` exige `ELECT100`, `ELECT111` exige `ELECT101`, etc. Esa cadena se dejó tal cual hasta confirmarla.
- `malla-2027.json` agrega `plan` (metadatos), `area` por asignatura y `modalidades` en `INFO298`. `creditos` es `null`.

### `optativos.json`

```jsonc
{
  "ejemplo": true,                 // quitar cuando la lista sea la real
  "grupos": {
    "especializacion": { "nombre": "...", "singular": "...", "plural": "...",
      "opciones": [ { "id": "vision-computador", "nombre": "...", "prerrequisitos": ["BAIN073"],
                      "resumen": "...", "programa": { "url": "...", "fuente": "...", "fecha": "..." } } ] }
  },
  "cupos": { "anterior": { "ELECT100": "especializacion" }, "2027": { "...": "..." } }
}
```

- Un **cupo** es un ramo de la malla (`ELECT100`) que se llena con una opción de su grupo. Cada opción se puede elegir en un solo cupo del grupo.
- Los prerrequisitos de la opción elegida se suman a los del cupo (`mallaConElecciones`). Solo cuentan códigos que existen en la malla del plan.

### `fichas.json`

`{ "ejemplo": true, "fichas": { "INFO063": { "resumen", "contenidos": [], "programa": { "url", "fuente", "fecha" } } } }`. Sin `programa`, la ficha muestra "Programa no publicado".

## Reglas de negocio

- **Estados** (`estadoDe`): aprobada → en curso → disponible (todos los prerrequisitos aprobados) → espera (le falta un prerrequisito que está en curso) → bloqueada.
- **Tocar un ramo** abre su ficha. Las acciones están en la ficha: "Marcar aprobado", "Lo estoy cursando" y "Quitar aprobado".
- **Modo marcar** (interruptor en la barra): un toque aprueba o quita el ramo. Un ramo bloqueado abre la ficha para mostrar qué falta.
- **Quitar un aprobado** quita en cascada todo lo que depende de él (aprobados y en curso) y muestra un aviso con "Deshacer".
- **Aprobar semestre / Quitar aprobados**: aprueba el semestre completo cuando todos sus ramos están desbloqueados (de cada grupo de alternativas, solo uno). "Quitar aprobados" aparece solo en el último semestre completo y también quita en cascada.
- **Optativos**: no se pueden cambiar si el cupo está aprobado. Si la opción elegida tiene requisitos pendientes y el cupo estaba en curso, deja de estarlo (con aviso y "Deshacer"). "Otro ramo" guarda un nombre escrito a mano (`"otro:Nombre"`).
- **Hitos**: Bachillerato al final del semestre 4, Licenciatura al final del 8 y Título al final del 11 (plan anterior) o del 10 (2027). La barra cuenta ramos aprobados hasta ese semestre.
- **Persistencia**: `localStorage`, una clave por plan: `malla-info-uach:progreso:plan-anterior` (la misma de la versión anterior, para no perder avances) y `malla-info-uach:progreso:plan-2027`. Formato `{version: 2, aprobadas, enCurso, elecciones}`; la versión 1 (sin `elecciones`) se sigue leyendo. El plan elegido va en `malla-info-uach:plan`. Al cargar, todo se normaliza: se descartan códigos inexistentes, elecciones inválidas y ramos sin sus prerrequisitos.

## Diseño

- Idea gráfica: **la malla es una línea de metro**. Cada semestre es un tramo, cada ramo una estación y cada grado una barra de hito. Detalle en `docs/PLAN_DISENO.md`.
- **La forma dice el tipo**: círculo = ramo fijo, píldora = optativo. **El relleno dice el estado**. Nada de tachados.
- Las áreas oficiales no se dibujan en el mapa; solo aparecen como texto en la ficha.
- Tamaños: ≥ 1024 px mapa horizontal + panel lateral; 768–1023 px mapa horizontal + panel flotante; < 768 px línea vertical por semestres + hoja inferior + barra inferior "Ir al semestre…".
- Colores: tokens en `app/globals.css` (`--linea`, `--linea-texto`, `--linea-fuerte`, `--tinte`, `--tinta`, `--hito`, `--bloqueado`, …). Texto sobre fondo claro con `--linea-texto` o más oscuro (≥ 4,5:1). `--linea` solo para gráficos.

## Problemas conocidos

1. Optativos y fichas son de ejemplo. Faltan la oferta real de cada grupo y la fuente de los programas de asignatura.
2. El plan 2027 no tiene créditos ni prerrequisitos publicados: todos sus ramos aparecen disponibles.
3. No hay tests automatizados, ESLint ni script que valide los JSON.
4. `malla.json` tiene BOM y la cadena artificial de `ELECT`.

La lista completa y priorizada está en `docs/EVALUACION.md`.

## Convenciones

- La UI, los comentarios y los commits están en español.
- Lógica pura en `lib/` y `components/malla/vista.ts`; los componentes solo pintan y llaman callbacks.
- Estilos en `malla.module.css` con los tokens de `globals.css`; estados con atributos `data-*` (`data-estado`, `data-cupo`, `data-tramo`).

## Malla nueva (admisión 2027)

La UACh publicó un plan nuevo para quienes ingresen desde 2027: 10 semestres en vez de 11, 300 SCT en vez de 330, y ramos nuevos (Ciencia de Datos, Ciberseguridad Aplicada, PLN e IA Generativa, Computación de Alto Rendimiento, Diseño de Interacción). Detalle y equivalencias en `docs/MALLA_2027.md`.

Fuentes oficiales:
- https://www.uach.cl/dw/admision/plandeestudio.php?car=1708 (códigos y semestres del plan 2027)
- https://ingenieria.uach.cl/wp-content/uploads/2026/12/Malla-Ingenieria-Civil-en-Informatica.pdf (áreas y modalidades de titulación; modificado el 15/12/2026, reemplaza al PDF de agosto, que ya no existe)
- https://ingenieria.uach.cl/carreras/informatica/ (muestra ese PDF como "Malla 2027" y una duración de 10 semestres; si el enlace al PDF vuelve a cambiar, buscarlo aquí)
