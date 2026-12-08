# Malla Interactiva — Ingeniería Civil en Informática UACh

Contexto del proyecto para retomarlo, tanto una persona como un agente de IA.

## Qué es

Una página web donde estudiantes de Ingeniería Civil en Informática (Universidad Austral de Chile) marcan las asignaturas de la malla curricular como **aprobadas** o **en curso**. La página bloquea y desbloquea ramos según los prerrequisitos.

- Repositorio: https://github.com/M4rtinAlvarado/Malla_Info_UACh
- Despliegue: Vercel. El repo está conectado: el bot de Vercel abrió el PR #1 por el CVE de React Server Components.
- Estado: proyecto personal retomado en diciembre de 2026. El build volvió a pasar (estaba roto desde el commit `62460c3`, del 31-ene-2026).

## Stack

- Next.js 15.3.8 (App Router), React 19 y TypeScript con `strict: true`.
- No hay backend, base de datos, librería de estilos ni tests.
- Los datos están en un JSON estático (`public/data/malla.json`) que se descarga con `fetch` en el cliente.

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
  layout.tsx            Layout raíz: fuentes Geist y metadata. Usa lang="en" (debería ser "es").
  page.tsx              Marcado 'use client'; solo renderiza <MallaPageClient/>.
  MallaPageClient.tsx   Estado y reglas: aprobadas[], enCurso[], desbloqueo, cascada y guardado en localStorage.
  globals.css           Reset y variables del template de create-next-app.
  page.module.css       Sobrante del template; no se usa.
lib/
  malla.ts              Tipos (Asignatura, Semestre, Malla, Progreso) y lógica pura:
                        getDependientes, normalizarProgreso, cargarProgreso/guardarProgreso.
components/
  MallaGrid.tsx         Toda la UI (~500 líneas, estilos inline): columnas por semestre,
                        tarjetas, modal de ayuda, contador de créditos en curso,
                        pulsación larga en móvil.
  AsignaturaCard.tsx    Sin uso (código muerto).
public/data/
  malla.json            Plan vigente hasta la admisión 2026: 11 semestres y 62 asignaturas.
  malla-2027.json       Plan de admisión 2027 (BORRADOR): 10 semestres y 64 asignaturas.
                        Faltan créditos y prerrequisitos.
docs/
  EVALUACION.md         Revisión del código, bugs y mejoras priorizadas.
  MALLA_2027.md         Comparación entre planes, equivalencias y diseño multi-plan.
```

## Modelo de datos (`malla.json`)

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
- Los tipos están en `lib/malla.ts`. `area` y `descripcion` son opcionales: `malla.json` no los trae.
- `malla.json` empieza con un BOM UTF-8. `fetch().json()` lo tolera, pero otras herramientas (por ejemplo, el `json.load` de Python) fallan.
- La suma de créditos da 344 porque cuenta las dos modalidades de titulación (`INFO298` e `INFO299`, alternativas de 14 SCT cada una). El título real es de **330 SCT**.
- `malla-2027.json` usa el mismo esquema y agrega `plan` (metadatos, hitos, áreas con color y banderas de verificación), `area` por asignatura y `modalidades` en `INFO298`. En ese archivo `creditos` es `null`: la UI actual mostraría " créditos" sin número.

## Reglas de negocio (en `MallaPageClient.tsx`)

- **Desbloqueada**: todos los prerrequisitos están aprobados.
- **Click o toque**: en un ramo desbloqueado lo marca como aprobado. En uno aprobado lo desmarca y desmarca en cascada todos sus dependientes, tanto de `aprobadas` como de `enCurso` (`desmarcarEnCascada`). En uno en curso lo quita de "en curso".
- **Click derecho, o pulsación larga de 1,2 s en móvil**: alterna "en curso". No funciona sobre ramos aprobados.
- **Naranja**: todos los prerrequisitos están aprobados o en curso, y al menos uno está en curso. Esos ramos no se pueden seleccionar.
- **"Completar semestre"**: aprueba el semestre completo (y saca esos ramos de "en curso") o lo desaprueba en cascada. Solo se habilita cuando todos sus ramos están desbloqueados.
- **Créditos en curso**: suma de `creditos` de los ramos en curso. Se muestra arriba en escritorio y flotando en móvil (≤700 px).
- **Persistencia**: `aprobadas` y `enCurso` se guardan en `localStorage` bajo `malla-info-uach:progreso:plan-anterior` (`{version: 1, aprobadas, enCurso}`). Al cargar se normalizan contra la malla: se descartan códigos inexistentes y ramos sin sus prerrequisitos aprobados. Si lo guardado está corrupto, se ignora.

## Problemas conocidos

1. La pulsación larga en móvil es frágil: el timer es una variable local, no un `useRef`, y en Android puede chocar con `contextmenu`.
2. `MallaGrid.tsx` sigue siendo monolítico (~480 líneas, estilos inline).
3. No hay tests automatizados ni ESLint.
4. `malla.json` tiene BOM y cuenta dos veces las modalidades de titulación.

La lista completa y priorizada está en `docs/EVALUACION.md`.

## Convenciones

- La UI, los comentarios y los commits están en español.
- Los colores siguen una escala de verdes (`verdeScale` en `MallaGrid.tsx`). Estados: aprobada `#38b36b`, en curso `#ffe066`, prerrequisito en curso `#ffd8b0`, bloqueada `#f5f5f5` y disponible `#fff`.
- El diseño móvil usa un corte en 700 px. Para detectar pantallas táctiles se usa `pointer: coarse` o `maxTouchPoints`.

## Malla nueva (admisión 2027)

La UACh publicó un plan nuevo para quienes ingresen desde 2027. Cambios principales: 10 semestres en vez de 11, 300 SCT en vez de 330, y ramos nuevos (Ciencia de Datos, Ciberseguridad Aplicada, PLN e IA Generativa, Computación de Alto Rendimiento, Diseño de Interacción). Detalle, tabla de equivalencias y propuesta de soporte multi-plan en `docs/MALLA_2027.md`.

Fuentes oficiales:
- https://www.uach.cl/dw/admision/plandeestudio.php?car=1708 (códigos y semestres del plan 2027)
- https://ingenieria.uach.cl/wp-content/uploads/2026/08/Malla-Ingenieria-Civil-en-Informatica-Admision-2027.pdf (áreas y modalidades de titulación)
- https://ingenieria.uach.cl/carreras/informatica/ (todavía muestra el plan anterior en el cuerpo de la página)
