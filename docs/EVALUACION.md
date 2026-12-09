# Evaluación del proyecto y plan para retomarlo

Revisión hecha el 8 de diciembre de 2026 sobre `main` (commit `b1f0243`).

> **Actualización (8-dic-2026):** los bugs 1, 2 y 3 están corregidos, el progreso se guarda en `localStorage` y los tipos y la lógica pura viven en `lib/malla.ts`. `npm run build` y `tsc --noEmit` pasan, y los tres casos se probaron en el navegador. Las líneas citadas abajo corresponden al código actual.

## Veredicto general

La idea funciona bien y la UX tiene detalles cuidados: cascada al desmarcar, estado "en curso", ramos en naranja cuando un prerrequisito está en curso, versión móvil con pulsación larga y ayuda distinta para PC y para móvil. En lo técnico es un **prototipo**: casi toda la UI está en un componente de 500 líneas con estilos inline, no hay tipos reales, no se guardaba el estado entre visitas y **el build de producción estaba roto** (ya corregido).

| Aspecto | Nota | Comentario |
|---|---|---|
| Idea y UX | 8/10 | Resuelve un problema real con reglas claras. |
| Datos | 6/10 | La malla está completa, con prerrequisitos y créditos. Tiene BOM, le faltan campos declarados en las interfaces y no modela las alternativas de titulación. |
| Código | 4/10 | `any` en todas partes, componente monolítico, estilos inline repetidos, código muerto. |
| Robustez | 3/10 → 6/10 | El build, los bugs de estado y la persistencia ya están corregidos. Queda la pulsación larga (bug 4). |
| Mantenibilidad | 3/10 | README de plantilla, sin tests, sin lint, una sola malla escrita a mano. |

## Bugs confirmados

### 1. ✅ El build de producción fallaba (crítico, corregido)

```
components/MallaGrid.tsx(250,8): error TS18048: 'creditosEnCurso' is possibly 'undefined'.
components/MallaGrid.tsx(308,10): error TS18048: 'creditosEnCurso' is possibly 'undefined'.
```

El commit `62460c3` ("Malla con los Créditos", 31-ene-2026) cambió `creditosEnCurso && creditosEnCurso > 0` por `creditosEnCurso > 0`. Así se evitaba que React mostrara un "0", pero con `strict: true` TypeScript lo rechaza. **Desde ese commit Vercel no puede desplegar**: probablemente producción sigue en la versión de julio de 2025, sin el ajuste de créditos.

**Corregido:** `creditosEnCurso = 0` como valor por defecto en `MallaGrid.tsx:32`. Al hacer push a `main`, Vercel debería volver a desplegar.

### 2. ✅ Ramos "en curso" que quedaban bloqueados para siempre (corregido)

En la versión anterior de `MallaPageClient.tsx`, al desmarcar un ramo aprobado se quitan sus dependientes de `aprobadas`, pero **no de `enCurso`**.

Ejemplo: apruebas Programación y marcas POO como en curso. Si después desmarcas Programación, POO queda amarilla, bloqueada y sin poder hacerle click (`esCliqueable = false`). La única salida es recargar la página. Además, sus créditos siguen sumando en "Créditos en curso". `handleTacharSemestre` tenía el mismo problema.

**Corregido:** `desmarcarEnCascada()` (`MallaPageClient.tsx`) quita el ramo y todos sus dependientes de `aprobadas` **y** de `enCurso`. La usan tanto el click como el botón del semestre.

### 3. ✅ "Completar semestre" duplicaba créditos en curso (corregido)

`handleTacharSemestre` aprobaba los ramos del semestre pero no los saca de `enCurso`. Si alguno estaba en curso, quedaba aprobado y en curso a la vez, y sus créditos seguían contando.

**Corregido:** al aprobar el semestre, esos ramos salen de `enCurso`.

### 4. ✅ Pulsación larga poco confiable (resuelto con el rediseño: ya no hay pulsación larga ni click derecho)

- `longPressTimer` (`MallaGrid.tsx:405`) es una variable local que se vuelve a crear en cada render. Si el componente se renderiza mientras el dedo sigue apoyado (por ejemplo, por el listener de `resize`), el timer se pierde y ya no se puede cancelar.
- En Android Chrome, una pulsación larga también dispara `contextmenu` (≈500 ms), que ya alterna "en curso". Después, el timer de 1,2 s lo vuelve a alternar. Puede que el ramo termine sin cambio.

**Solución:** usar `useRef` para el timer y una sola vía, `onContextMenu` o el timer, no ambas.

## Problemas de calidad

| # | Problema | Dónde |
|---|---|---|
| 5 | ✅ Corregido: los tipos viven en `lib/malla.ts`, sin `any` ni duplicados | `lib/malla.ts` |
| 6 | ✅ Corregido: `MallaGrid` se reemplazó por componentes chicos en `components/malla/` | |
| 7 | ✅ Corregido: estilos en `components/malla/malla.module.css` y tokens en `globals.css` | |
| 8 | ✅ Corregido: se borraron `AsignaturaCard.tsx`, `MallaGrid.tsx` y `page.module.css` | |
| 9 | `page.tsx` marcado `'use client'` sin necesidad, y la malla se descarga con `fetch` en runtime. Un `import` estático del JSON evitaría el estado de carga y permitiría prerender | `app/page.tsx:1` |
| 10 | ✅ Corregido: `lang="es"` y sin `suppressHydrationWarning` | `app/layout.tsx` |
| 11 | ✅ Corregido: `globals.css` nuevo, solo modo claro | `app/globals.css` |
| 12 | ✅ Corregido: cada ramo es un `<button>` con `aria-label` completo; el estado se ve por relleno y borde (además del color) y se anuncia en una región `aria-live` | `components/malla/Estacion.tsx` |
| 13 | `malla.json` tiene BOM UTF-8. No tiene `area` ni `descripcion`, aunque las interfaces los declaran | `public/data/malla.json` |
| 14 | En parte: el avance cuenta `INFO298` e `INFO299` como un solo ramo (`alternativas` en `lib/planes.ts`). Los datos siguen sumando 344 SCT | `public/data/malla.json` |
| 15 | README de create-next-app y `package.json` con `"name": "frontend"` | |
| 16 | `npm run lint` no funciona (no hay ESLint), no hay tests ni CI | |
| 17 | `ELECT101` exige `ELECT100`, y así en cadena: los optativos quedan encadenados de forma artificial. Se dejó así hasta confirmarlo | `public/data/malla.json` |

## Mejoras de producto (lo que más valor da)

1. ✅ **Guardar el progreso** en `localStorage` (una clave por plan; al cargar se normaliza contra la malla). "Reiniciar" está en la barra superior, con "Deshacer".
2. ✅ **Progreso por hitos**: barras de Bachillerato, Licenciatura y Título. Cuentan ramos, no créditos, porque el plan 2027 no los publica.
3. **Compartir o exportar**: codificar los aprobados en la URL o en un JSON descargable, para respaldo y para mostrarle la malla a otra persona.
4. ✅ **Resaltar los prerrequisitos** al abrir un ramo: qué necesita y qué desbloquea.
5. ✅ **Ficha del ramo** con descripción, contenidos, programa, prerrequisitos y área. Los textos son de ejemplo (`public/data/fichas.json`).
6. ✅ **Soporte multi-plan** (plan anterior y admisión 2027). Ver `docs/MALLA_2027.md`.

## Revisión de la página desplegada (8-dic-2026)

Todas quedaron resueltas con el rediseño "Recorrido" ([`PLAN_DISENO.md`](PLAN_DISENO.md), sección 13).

| # | Problema | Arreglo rápido |
|---|---|---|
| 18 | Los ramos aprobados en los semestres 7 a 9 casi no se distinguen: verde sobre columnas verdes cada vez más oscuras | Fondo neutro igual en todas las columnas |
| 19 | Aprobado = tachado: lo que ya aprobaste se vuelve difícil de leer | Quitar el tachado; marcar con un ✓ o un borde |
| 20 | Los ramos bloqueados (gris claro sobre blanco) no se leen | Texto gris oscuro con contraste ≥ 4,5:1 y borde punteado |
| 21 | La leyenda solo existe dentro del modal de ayuda | Leyenda fija bajo la cabecera |
| 22 | En móvil, el contador flotante de créditos tapa los encabezados de semestre | Moverlo a una barra inferior fija o a la cabecera |
| 23 | En móvil dice "Desliza horizontalmente", pero la página se desplaza en vertical | Texto distinto según el diseño |
| 24 | En móvil, el título ocupa media pantalla y no hay forma de saltar a un semestre | Título más chico y un índice de semestres |
| 25 | Se cargan las fuentes Geist, pero la página usa Arial | Quitar Geist o aplicarla |
| 26 | No hay progreso global ni hitos | Ver mejora de producto 2 |

## Plan para retomarlo

### Fase 0: dejarlo desplegable (≈1 h)
- [x] Arreglar el error TS18048 (`creditosEnCurso = 0`).
- [x] `npm run build` en verde.
- [x] Hacer push y confirmar el deploy en Vercel.
- [ ] Quitar el BOM de `malla.json`.
- [x] `lang="es"`.
- [ ] README propio y nombre del paquete.

### Fase 1: base sólida (≈1 tarde)
- [x] Tipos `Asignatura`, `Semestre`, `Malla` y `Progreso` en `lib/malla.ts`, sin `any`. Falta `Plan` para el multi-plan.
- [x] `getDependientes`, `normalizarProgreso` y la persistencia como funciones puras en `lib/malla.ts`.
- [ ] Mover también los toggles (`toggleAprobada`, `toggleEnCurso`, `toggleSemestre`) a funciones puras.
- [x] Bugs 2 y 3 corregidos con `desmarcarEnCascada()`.
- [ ] Unificar `aprobadas` y `enCurso` en un `useReducer` (opcional, ahora menos urgente).
- [x] Persistencia en `localStorage`.
- [ ] Tests unitarios (Vitest) de la lógica pura, incluidos los casos de los bugs 2 y 3.
- [ ] Un script `scripts/validar-malla.ts` que falle si un prerrequisito no existe, si hay códigos duplicados o ciclos, o si los créditos de un hito no cuadran. Correrlo en CI.

### Fase 2: limpieza de UI (≈1–2 tardes)
- [x] Reemplazar `MallaGrid` por componentes en `components/malla/`.
- [x] CSS Modules, sin `<style>` inline.
- [x] Sin pulsación larga: todo pasa por la ficha o por el modo marcar.
- [x] Accesibilidad: `button`, foco visible, `aria-live` y hoja inferior con foco atrapado.
- [x] Borrar el código muerto.

### Fase 3: nueva dimensión (multi-plan)
- [x] Selector de plan y progreso separado por plan. Ver `docs/MALLA_2027.md`.
- [ ] Lista real de optativos y fuente de los programas de asignatura (hoy son de ejemplo).
