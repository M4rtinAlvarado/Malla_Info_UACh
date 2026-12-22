# Malla Interactiva · Ingeniería Civil en Informática UACh

La malla curricular como una línea de metro: dónde estás, qué ramos puedes tomar ahora, cuáles siguen bloqueados y cuánto te falta para cada grado.

**[Abrir la malla](https://malla-info-uach.vercel.app)**

[![Malla interactiva con cuatro semestres aprobados y el quinto en curso](docs/captura.png)](https://malla-info-uach.vercel.app)

> Proyecto hecho por estudiantes. No es un sitio oficial de la Universidad Austral de Chile: ante cualquier diferencia, vale la información de la Facultad.

## Qué puedes hacer

- **Marcar tu avance.** Cada ramo puede estar aprobado o en curso, y los demás se bloquean o desbloquean según sus prerrequisitos.
- **Ver la ficha de un ramo.** Muestra qué requiere, qué desbloquea y sus créditos SCT.
- **Elegir tus optativos.** Los requisitos del optativo elegido se suman a los de la malla.
- **Seguir tus grados.** Cuenta los ramos que faltan para Bachillerato, Licenciatura y Título.
- **Comparar planes.** Incluye el plan anterior, de 11 semestres, y el de admisión 2027, de 10.

Funciona en computador, tablet y celular. No pide cuenta: tu avance se guarda solo en tu navegador, así que no pasa de un dispositivo a otro.

## Estado de los datos

| Datos | Estado |
|---|---|
| Plan anterior | Ramos, créditos y prerrequisitos cargados |
| Plan 2027 | Borrador: faltan créditos y prerrequisitos, por lo que todos los ramos aparecen disponibles |
| Optativos y descripciones de ramos | De ejemplo, hasta tener la oferta y los programas reales |

El plan 2027 sale del [plan de estudios publicado por la UACh](https://www.uach.cl/dw/admision/plandeestudio.php?car=1708) y de la malla que la Facultad enlaza en la [página de la carrera](https://ingenieria.uach.cl/carreras/informatica/). La comparación entre ambos planes está en [`docs/MALLA_2027.md`](docs/MALLA_2027.md).

## Ejecutar en tu computador

```bash
git clone https://github.com/M4rtinAlvarado/Malla_Info_UACh.git
cd Malla_Info_UACh
npm ci
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000). Para compilar la versión de producción, que también revisa los tipos, usa `npm run build`.

## Cómo está hecho

Next.js 15, React 19 y TypeScript, con CSS Modules y sin librería de componentes. No tiene backend: los datos son archivos JSON. Cada cambio en `main` se publica en Vercel.

| Carpeta | Contenido |
|---|---|
| `app/` | Página principal, estilos globales y acciones sobre el avance |
| `components/malla/` | Mapa, estaciones, fichas y versión para celular |
| `lib/` | Reglas de prerrequisitos, planes, optativos y guardado del avance |
| `public/data/` | Mallas, optativos y fichas en JSON |
| `docs/` | Evaluación del código, plan 2027 y plan de diseño |

## Corregir un dato

Si un ramo, crédito o prerrequisito está mal, [abre un issue](https://github.com/M4rtinAlvarado/Malla_Info_UACh/issues/new) con el código del ramo y un enlace a la fuente. También puedes editar el archivo en `public/data/` y enviar un pull request.

El modelo de datos, las reglas de negocio y las convenciones están en [`CLAUDE.md`](CLAUDE.md); el público y los principios de diseño, en [`PRODUCT.md`](PRODUCT.md).

## Autor

[Martín Alvarado](https://github.com/M4rtinAlvarado), estudiante de Ingeniería Civil en Informática en la UACh.
