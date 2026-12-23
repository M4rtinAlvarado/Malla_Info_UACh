# Malla nueva (Admisión 2027) y la nueva dimensión del proyecto

## Fuentes y nivel de certeza

| Dato | Fuente | ¿Verificado? |
|---|---|---|
| Códigos, nombres y semestre de las 64 asignaturas | [uach.cl, plan de estudio car=1708](https://www.uach.cl/dw/admision/plandeestudio.php?car=1708) (vigente al 22/12/2026); nombres y semestres también en el PDF de la Facultad | ✅ cruzado por script con `public/data/malla-2027.json` |
| Área de cada ramo (especialidad, general, vinculante, optativa) y modalidades de titulación | [PDF Malla Curricular](https://ingenieria.uach.cl/wp-content/uploads/2026/12/Malla-Ingenieria-Civil-en-Informatica.pdf) (Facultad de Ciencias de la Ingeniería, modificado el 15/12/2026) | ✅ cruzado por script (color de cada ramo) |
| Hitos: Bachillerato 120 SCT (sem. 4), Licenciatura 240 SCT (sem. 8), Título 300 SCT (sem. 10) | uach.cl | ✅ |
| **Créditos por asignatura** | No están publicados (tampoco en el PDF de diciembre) | ❌ pendiente |
| **Prerrequisitos** | No están publicados (tampoco en el PDF de diciembre) | ❌ pendiente |
| Equivalencias entre planes | Elaboración propia por nombre y contenido | ⚠️ **no oficial** |

El horario del 2.º semestre de 2026 todavía usa solo códigos del plan anterior. El plan nuevo parte con quienes ingresan en 2027, y la cohorte actual (incluida la malla del repo) sigue en su plan.

> **Ojo:** en la fuente oficial, `BAIN071` aparece como "Ondas y Electromagnetismo". En el plan anterior ese código era "Comunicación Idioma Español". Puede ser un código reutilizado o un error de la página; conviene confirmarlo. El PDF de la Facultad no trae códigos, así que no lo aclara.

### Revisión del 22/12/2026

La Facultad reemplazó el PDF de agosto (su enlace da 404) por otro sin "Admisión 2027" en el título. Es el mismo plan: 10 semestres y los mismos 64 ramos, y la página de la carrera lo muestra como "Malla 2027". Diferencias encontradas:

- **`INFO298` Proyecto de Título** está en el área vinculante; el JSON decía especialidad. Corregido.
- **Modalidades de titulación:** el PDF nombra tres (Memoria tradicional, Artículo de Investigación y Proyecto Concursable Adjudicado); el JSON tenía dos. Corregido. La página de Admisión todavía nombra solo las dos primeras y las ubica en un "11º semestre" que este plan no tiene.
- **`ELECT12`** aparece como "OFG 1" en Admisión y como "Optativo de formación general" en el PDF. Se mantiene el nombre del PDF.

## Resumen de cambios

| | Plan anterior (repo) | Plan Admisión 2027 |
|---|---|---|
| Duración | 11 semestres (el 11.º es de titulación) | **10 semestres** (la titulación queda dentro del 10.º) |
| Créditos del título | 330 SCT | **300 SCT** |
| Asignaturas | 62 (contando las 2 modalidades de título) | 64 |
| Optativos | 1 OFG, 3 de especialización y 2 de profundización | 1 OFG, **4** de especialización y **4** de profundización |
| Inglés | 3 ramos (Comunicación, Instrumental, Funcional) | **1** (Inglés Elemental) |
| Áreas | No hay | 4 áreas con color propio |
| Modalidades de titulación | `INFO298` Artículo / `INFO299` Memoria | `INFO298` Proyecto de Título (Memoria, Artículo o **Proyecto Concursable Adjudicado**) |

### Tendencias de fondo
1. **La especialidad llega antes.** Arquitectura de Computadores pasa del semestre 5 al 2, Bases de Datos del 5 al 3, Sistemas Operativos del 6 al 4, Gestión Organizacional del 7 al 4 e Ingeniería de Software del 7 al 5.
2. **Más IA y datos.** Ingresan Ciencia de Datos (sem. 5), IA Aplicada (sem. 6) y PLN e IA Generativa (sem. 8). Antes había un solo ramo de IA, en el semestre 7.
3. **Temas nuevos:** Ciberseguridad Aplicada (sem. 8) y Computación de Alto Rendimiento (sem. 9).
4. **Redes reorganizadas:** Comunicaciones + Redes + Sistemas Distribuidos se convierten en Comunicación y Redes (sem. 5), Arquitectura de Redes y Sistemas Distribuidos (sem. 6) y un Taller de Redes y SD (sem. 9).
5. **Software reorganizado:** salen Ingeniería de Requisitos y Arquitectura de Software, y aparece Diseño de Software (sem. 7).
6. **Matemáticas comprimidas:** Cálculo en una/varias variables pasa a Cálculo I/II, más tarde (sem. 3 y 4). Física: Mecánica pasa a Física General. EDO se mueve del semestre 3 al 5 y Métodos Numéricos del 4 al 6.
7. **Salen:** Taller de Emprendimiento, Taller de Ingeniería: EDA, Inglés Instrumental e Inglés Funcional.
8. **Entra:** Taller de Ingeniería: Cierre de Ciclo (sem. 4), que cierra el bachillerato.

## Tabla de equivalencias (borrador NO oficial)

Confianza: **A** = mismo ramo con otro código o nombre; **M** = fusión, división o cambio de enfoque; **–** = sin equivalente.

| Plan anterior | Sem | → Plan 2027 | Sem | Conf. |
|---|---|---|---|---|
| BAIN065 Álgebra para Ingeniería | 1 | BAIN016 Álgebra para Ingeniería | 1 | A |
| BAIN067 Geometría para Ingeniería | 1 | BAIN035 Geometría para Ingeniería | 2 | A |
| ELECT12 OFG 1 | 1 | ELECT12 Optativo de Formación General | 2 | A |
| INFO063 Introducción a la Programación | 1 | INFO018 Introducción a la Programación | 1 | A |
| INFO073 Taller de Ing.: Introducción a la Profesión | 1 | INFO028 (mismo nombre) | 1 | A |
| BAIN069 Química para Ingeniería | 2 | BAIN069 (mismo código) | 1 | A |
| BAIN071 Comunicación Idioma Español | 2 | BAIN055 Taller de Competencias Comunicativas | 1 | M |
| BAIN073 Álgebra Lineal | 2 | BAIN073 (mismo código) | 2 | A |
| BAIN075 Cálculo en una Variable | 2 | BAIN037 Cálculo I para Ingeniería | 3 | A |
| DYRE070 Educación Física y Salud | 2 | DYRE070 (mismo código) | 1 | A |
| INFO081 Programación | 2 | INFO081 (mismo código) | 2 | A |
| INFO083 Taller de Ing.: Programación Aplicada | 2 | INFO084 (mismo nombre) | 2 | A |
| BAIN077 Física: Mecánica | 3 | BAIN048 Física General | 3 | M |
| BAIN079 Comunicación Idioma Inglés | 3 | BAIN027 Inglés Elemental para Ingeniería | 2 | M |
| BAIN081 Ecuaciones Diferenciales | 3 | BAIN081 (mismo código) | 5 | A |
| BAIN083 Cálculo en Varias Variables | 3 | BAIN045 Cálculo II para Ingeniería | 4 | M |
| INFO085 Estructuras de Datos y Algoritmos | 3 | INFO085 (mismo código) | 3 | A |
| INFO088 Taller de Ing.: EDA | 3 | — (se elimina) | – | – |
| BAIN085 Física: Ondas y Electromagnetismo | 4 | BAIN071 Ondas y Electromagnetismo | 4 | A |
| BAIN087 Métodos Numéricos | 4 | BAIN087 (mismo código) | 6 | A |
| BAIN091 Estadística y Probabilidades | 4 | BAIN091 (mismo código) | 3 | A |
| INFO090 Programación Orientada a Objeto | 4 | INFO094 Programación Orientada a Objetos | 3 | A |
| INFO099 Estructuras Discretas | 4 | INFO129 Estructuras Discretas | 4 | A |
| INFO104 Taller de Construcción de Software | 4 | INFO197 Taller de Construcción de Software | 6 | A |
| BAIN140 Inglés Instrumental | 5 | — (se elimina) | – | – |
| EICI146 Práctica Inicial | 5 | INFO224 Práctica Inicial | 7 | A |
| ELECT100 Optativo de Especialización I | 5 | ELECT100 | 7 | A |
| INFO128 Arquitectura de Computadores | 5 | INFO087 Arquitecturas de Computadores | **2** | A |
| INFO133 Base de Datos | 5 | INFO107 Bases de Datos | **3** | A |
| INFO139 Teoría de Autómatas | 5 | INFO164 Teoría de Autómatas | 5 | A |
| INFO145 Diseño y Análisis de Algoritmos | 5 | INFO192 Diseño y Análisis de Algoritmos | 6 | A |
| BAIN150 Inglés Funcional | 6 | — (se elimina) | – | – |
| INFO188 Prog. en Paradigmas Funcional y Paralelo | 6 | INFO203 Programación Funcional (+ lo paralelo pasa a INFO269 Computación de Alto Rendimiento) | 7 | M |
| INFO198 Sistemas Operativos | 6 | INFO135 Sistemas Operativos | **4** | A |
| INFO200 Investigación Operativa | 6 | INFO205 Investigación Operativa | 7 | A |
| INFO208 Ingeniería de Requisitos | 6 | probablemente absorbida por INFO178 Ingeniería de Software | 5 | M |
| INFO229 Arquitectura de Software | 6 | INFO213 Diseño de Software | 7 | M |
| ELECT101 Optativo de Especialización II | 7 | ELECT101 | 7 | A |
| INFO221 Gestión Organizacional | 7 | INFO149 Gestión Organizacional | **4** | A |
| INFO239 Comunicaciones | 7 | INFO191 Comunicación y Redes | 5 | M |
| INFO245 Interacción Humano-Computador | 7 | INFO183 Diseño de Interacción | 5 | M |
| INFO248 Ingeniería de Software | 7 | INFO178 Ingeniería de Software | 5 | A |
| INFO257 Inteligencia Artificial | 7 | INFO199 Inteligencia Artificial Aplicada | 6 | M |
| ELECT111 Optativo de Especialización III | 8 | ELECT111 | 8 | A |
| INFO270 Evaluación de Proyectos Informáticos | 8 | INFO215 Evaluación y Gestión de Proyectos | 7 | M |
| INFO276 Redes | 8 | INFO196 Arquitectura de Redes y Sistemas Distribuidos | 6 | M |
| INFO278 Sistemas de Información | 8 | INFO194 Sistemas de Información | 6 | A |
| INFO280 Seminario de Ética Profesional | 8 | INFO280 (mismo código) | 8 | A |
| INFO282 Taller de Ingeniería de Software | 8 | INFO249 Taller de Ingeniería de Software | 8 | A |
| ELECT112 Optativo de Profundización I | 9 | ELECT112 | 9 | A |
| INFO283 Taller de Emprendimiento | 9 | — (se elimina) | – | – |
| INFO286 Sistemas de Gestión | 9 | INFO235 Sistemas de Gestión | 8 | A |
| INFO288 Sistemas Distribuidos | 9 | INFO196 (fusionado) / INFO284 Taller de Redes y SD | 6 / 9 | M |
| INFO289 Taller de Integración de TIC | 9 | INFO222 Taller de Integración de TIC | 7 | A |
| INFO290 Métodos y Modelos de Ing. de Software | 9 | INFO267 Modelos y Métodos de Ing. de Software | 9 | A |
| ELECT116 Optativo de Profundización II | 10 | ELECT116 | 9 | A |
| INFO293 TI para la Gestión Organizacional | 10 | INFO271 (mismo nombre) | 9 | A |
| INFO294 Realidad Tecnológica Nacional | 10 | INFO256 Realidad Tecnológica Nacional | 8 | A |
| INFO297 Taller de Título | 10 | INFO291 Taller de Título | 9 | A |
| INFO295 Práctica Profesional (a) y (b) | 11 | INFO296 Práctica Profesional | 10 | A |
| INFO298 Proyecto de Título: Artículo (b) | 11 | INFO298 Proyecto de Título (modalidad Artículo) | 10 | A |
| INFO299 Proyecto de Título: Memoria (a) | 11 | INFO298 Proyecto de Título (modalidad Memoria) | 10 | A |

**Ramos nuevos sin antecesor:** INFO177 Ciencia de Datos (5), INFO155 Taller de Ing.: Cierre de Ciclo (4), INFO262 Ciberseguridad Aplicada (8), INFO232 PLN e IA Generativa (8), INFO269 Computación de Alto Rendimiento (9; parte de lo "paralelo" de INFO188), INFO284 Taller de Redes y Sistemas Distribuidos (9), ELECT118 Optativo de Especialización IV, ELECT126 y ELECT145 Optativos de Profundización III y IV.

---

## La nueva dimensión: Malla multi-plan

Hoy la app sirve para **una** malla. La propuesta es convertirla en una herramienta para **cualquier plan de la carrera**, y que acompañe la transición entre planes.

### Funcionalidades (en orden de valor y esfuerzo)

1. **Selector de plan:** "Plan anterior (ingreso ≤2026)" o "Admisión 2027". Cada plan guarda su progreso por separado en `localStorage` (`malla:<planId>`).
2. **Colores por área** en el plan 2027 (especialidad en azul, general en rojo, vinculante en naranja, optativa en verde), como en la malla oficial. Se activan con un toggle "colorear por área / por semestre".
3. **Hitos visibles:** separadores verticales con "Bachillerato", "Licenciatura" y "Título" entre semestres, como en el PDF oficial, y una barra de progreso de créditos hacia cada hito.
4. **Vista "¿Qué cambió?":** cada ramo del plan 2027 lleva un indicador: *igual*, *movido (sem X→Y)*, *renombrado*, *fusionado* o *nuevo*. Los eliminados aparecen en una columna "ya no está". Sale directo de la tabla de equivalencias.
5. **Simulador de transición** (informativo): toma tus aprobados del plan anterior, los proyecta al plan 2027 con las equivalencias y muestra qué te quedaría pendiente. Debe advertir que la convalidación oficial la decide la Escuela.

### Cambios de datos

```
public/data/
  planes.json                  ← índice: [{ id, nombre, archivo, estado }]
  mallas/
    plan-anterior.json         ← el malla.json actual, sin BOM y con area/hitos agregados
    admision-2027.json         ← hoy malla-2027.json (borrador)
  equivalencias/
    anterior-a-2027.json       ← { "BAIN065": { "a": ["BAIN016"], "confianza": "A" }, ... }
```

Extensiones de esquema, compatibles con lo actual:
- `plan.hitos[]`, `plan.areas{}` y `plan.verificado{}`. Ya están en `malla-2027.json`.
- `asignatura.area`, ya definido en la interfaz y ahora con datos.
- `asignatura.modalidades` o un `grupoAlternativo`, para modelar las alternativas de titulación sin sumar créditos dos veces.
- `creditos: number | null`, y la UI debe mostrar "— SCT" cuando sea `null`.

### Cambios de código

| Archivo | Cambio |
|---|---|
| `lib/types.ts` (nuevo) | Tipos `Plan`, `Malla`, `Asignatura` y `Equivalencia` |
| `lib/malla.ts` (nuevo) | Lógica pura, independiente del plan: desbloqueo, cascada y créditos por hito |
| `lib/storage.ts` (nuevo) | Persistencia por `planId` |
| `app/page.tsx` | Leer `?plan=` de la URL y cargar el plan |
| `components/PlanSelector.tsx` (nuevo) | Selector de plan |
| `components/MallaGrid.tsx` | Color por área, separadores de hitos, `creditos` null |
| `components/CambiosBadge.tsx` (nuevo) | Indicador de la vista "¿Qué cambió?" |

### Pendientes antes de publicar la malla 2027
- [ ] Conseguir **créditos SCT por asignatura** del plan 2027 (Escuela de Informática, `escuelainformatica@uach.cl`, o los programas de asignatura). Cada semestre debería sumar ≈30.
- [ ] Conseguir los **prerrequisitos** del plan 2027.
- [ ] Confirmar el código `BAIN071`.
- [ ] Confirmar si existe una tabla oficial de convalidación entre planes. Si existe, reemplazar el borrador de esta página.
- [ ] Mientras falten datos, mostrar el plan 2027 con la etiqueta "Borrador: créditos y prerrequisitos por confirmar".
