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

### 4. Pulsación larga poco confiable (probable; verificar en Android)

- `longPressTimer` (`MallaGrid.tsx:405`) es una variable local que se vuelve a crear en cada render. Si el componente se renderiza mientras el dedo sigue apoyado (por ejemplo, por el listener de `resize`), el timer se pierde y ya no se puede cancelar.
- En Android Chrome, una pulsación larga también dispara `contextmenu` (≈500 ms), que ya alterna "en curso". Después, el timer de 1,2 s lo vuelve a alternar. Puede que el ramo termine sin cambio.

**Solución:** usar `useRef` para el timer y una sola vía, `onContextMenu` o el timer, no ambas.

## Problemas de calidad

| # | Problema | Dónde |
|---|---|---|
| 5 | ✅ Corregido: los tipos viven en `lib/malla.ts`, sin `any` ni duplicados | `lib/malla.ts` |
| 6 | Componente de 500 líneas: modal de ayuda, cabecera, columnas y tarjetas en un solo archivo | `MallaGrid.tsx` |
| 7 | Estilos inline y tres bloques `<style>` que se inyectan en cada render. La clase `titulo-label-stack` no se usa | `MallaGrid.tsx:203, 254, 306` |
| 8 | Código muerto: `AsignaturaCard.tsx` y `page.module.css` (del template) | |
| 9 | `page.tsx` marcado `'use client'` sin necesidad, y la malla se descarga con `fetch` en runtime. Un `import` estático del JSON evitaría el estado de carga y permitiría prerender | `app/page.tsx:1` |
| 10 | `lang="en"` en un sitio en español; `suppressHydrationWarning` oculta advertencias | `app/layout.tsx:26` |
| 11 | El `globals.css` del template cambia a fondo oscuro con `prefers-color-scheme: dark`, pero la malla impone su propio fondo claro. Mezcla rara en modo oscuro | `app/globals.css` |
| 12 | Accesibilidad: tarjetas `div` con `onClick` sin `role="button"`, `tabIndex` ni manejo de teclado. El estado solo se comunica con color y tachado | `MallaGrid.tsx:427` |
| 13 | `malla.json` tiene BOM UTF-8. No tiene `area` ni `descripcion`, aunque las interfaces los declaran | `public/data/malla.json` |
| 14 | No hay relación O: `INFO298` e `INFO299` (alternativas de titulación) se modelan como dos ramos obligatorios y suman 344 SCT en vez de 330 | `public/data/malla.json` |
| 15 | README de create-next-app y `package.json` con `"name": "frontend"` | |
| 16 | `npm run lint` no funciona (no hay ESLint), no hay tests ni CI | |
| 17 | `ELECT101` exige `ELECT100`, y así en cadena: los optativos quedan encadenados de forma artificial | `public/data/malla.json` |

## Mejoras de producto (lo que más valor da)

1. ✅ **Guardar el progreso** en `localStorage` (clave `malla-info-uach:progreso:plan-anterior`; al cargar se normaliza contra la malla). Falta un botón "Reiniciar progreso".
2. **Progreso por hitos**: créditos aprobados sobre el total y barras de Bachillerato (120), Licenciatura (240) y Título (330 o 300).
3. **Compartir o exportar**: codificar los aprobados en la URL o en un JSON descargable, para respaldo y para mostrarle la malla a otra persona.
4. **Resaltar la cadena de prerrequisitos** al pasar el mouse o tocar un ramo: qué necesita y qué desbloquea.
5. **Ficha del ramo** (modal) con descripción, créditos, prerrequisitos y área. El campo `descripcion` ya está en las interfaces.
6. **Soporte multi-plan** (plan anterior y admisión 2027). Ver `docs/MALLA_2027.md`.

## Plan para retomarlo

### Fase 0: dejarlo desplegable (≈1 h)
- [x] Arreglar el error TS18048 (`creditosEnCurso = 0`).
- [x] `npm run build` en verde.
- [ ] Hacer push y confirmar el deploy en Vercel.
- [ ] Quitar el BOM de `malla.json`.
- [ ] `lang="es"`, README propio y nombre del paquete.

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
- [ ] Dividir `MallaGrid` en `SemestreColumna`, `AsignaturaTile`, `AyudaModal` y `CreditosBadge`.
- [ ] Pasar a CSS Modules (ya están disponibles) y sacar los `<style>` inline.
- [ ] Pulsación larga con `useRef` y una sola vía de activación.
- [ ] Accesibilidad: `button` o `role="button"`, teclado y `aria-pressed`.
- [ ] Borrar el código muerto.

### Fase 3: nueva dimensión (multi-plan)
Ver `docs/MALLA_2027.md`.
