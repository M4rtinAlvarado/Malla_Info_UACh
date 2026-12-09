// Tipos y lógica pura de la malla curricular (sin React ni DOM).

export interface Programa {
  url: string;
  fuente?: string;
  fecha?: string;
}

export interface Asignatura {
  codigo: string;
  nombre: string;
  /** null cuando el plan todavía no publica los créditos (plan 2027). */
  creditos: number | null;
  prerrequisitos: string[];
  area?: string;
  modalidades?: string[];
}

export interface Semestre {
  semestre: number;
  asignaturas: Asignatura[];
}

export interface Malla {
  carrera: string;
  años: { año?: number; semestres: Semestre[] }[];
}

export interface Progreso {
  aprobadas: string[];
  enCurso: string[];
  /** Ramo elegido para cada cupo de optativo: código del cupo → id de la opción (o "otro:Nombre"). */
  elecciones: Record<string, string>;
}

export const PROGRESO_VACIO: Progreso = { aprobadas: [], enCurso: [], elecciones: {} };

/**
 * - aprobada / en-curso: lo marcó el estudiante.
 * - disponible: todos sus prerrequisitos están aprobados.
 * - espera: le falta un prerrequisito que está en curso.
 * - bloqueada: le falta al menos un prerrequisito sin cursar.
 */
export type Estado = "aprobada" | "en-curso" | "disponible" | "espera" | "bloqueada";

export const todosLosSemestres = (malla: Malla): Semestre[] => malla.años.flatMap((a) => a.semestres);

export const todasLasAsignaturas = (malla: Malla): Asignatura[] =>
  todosLosSemestres(malla).flatMap((s) => s.asignaturas);

/** Todas las asignaturas que dependen (directa o indirectamente) de `codigo`. */
export const getDependientes = (codigo: string, malla: Malla): string[] => {
  const asignaturas = todasLasAsignaturas(malla);
  const encontrados = new Set<string>();
  const pendientes = [codigo];
  while (pendientes.length > 0) {
    const actual = pendientes.pop()!;
    for (const asig of asignaturas) {
      if (asig.prerrequisitos.includes(actual) && !encontrados.has(asig.codigo)) {
        encontrados.add(asig.codigo);
        pendientes.push(asig.codigo);
      }
    }
  }
  encontrados.delete(codigo);
  return [...encontrados];
};

/** Asignaturas que tienen a `codigo` como prerrequisito directo. */
export const getDependientesDirectos = (codigo: string, malla: Malla): string[] =>
  todasLasAsignaturas(malla)
    .filter((a) => a.prerrequisitos.includes(codigo))
    .map((a) => a.codigo);

export const estadoDe = (
  asig: Asignatura,
  aprobadas: ReadonlySet<string>,
  enCurso: ReadonlySet<string>
): Estado => {
  if (aprobadas.has(asig.codigo)) return "aprobada";
  if (enCurso.has(asig.codigo)) return "en-curso";
  if (asig.prerrequisitos.every((pr) => aprobadas.has(pr))) return "disponible";
  if (asig.prerrequisitos.every((pr) => aprobadas.has(pr) || enCurso.has(pr))) return "espera";
  return "bloqueada";
};

/**
 * Deja el progreso en un estado válido para esta malla:
 * - descarta códigos que no existen y duplicados;
 * - una aprobada exige todos sus prerrequisitos aprobados;
 * - una en curso no puede estar aprobada y exige todos sus prerrequisitos aprobados;
 * - las elecciones solo se guardan para códigos de la malla.
 */
export const normalizarProgreso = (malla: Malla, progreso: Progreso): Progreso => {
  const porCodigo = new Map(todasLasAsignaturas(malla).map((a) => [a.codigo, a]));
  const aprobadas = new Set(progreso.aprobadas.filter((c) => porCodigo.has(c)));

  let cambio = true;
  while (cambio) {
    cambio = false;
    for (const codigo of aprobadas) {
      const asig = porCodigo.get(codigo)!;
      if (!asig.prerrequisitos.every((pr) => aprobadas.has(pr))) {
        aprobadas.delete(codigo);
        cambio = true;
      }
    }
  }

  const enCurso = [...new Set(progreso.enCurso)].filter((codigo) => {
    const asig = porCodigo.get(codigo);
    return !!asig && !aprobadas.has(codigo) && asig.prerrequisitos.every((pr) => aprobadas.has(pr));
  });

  const elecciones = Object.fromEntries(
    Object.entries(progreso.elecciones).filter(([codigo, valor]) => porCodigo.has(codigo) && valor.length > 0)
  );

  return { aprobadas: [...aprobadas], enCurso, elecciones };
};

/**
 * Cuenta ramos aprobados sobre el total, tratando cada grupo de `alternativas`
 * (por ejemplo, las dos modalidades de titulación) como un solo ramo.
 */
export const contarAvance = (
  asignaturas: Asignatura[],
  aprobadas: ReadonlySet<string>,
  alternativas: string[][]
): { aprobados: number; total: number } => {
  const grupoDe = new Map<string, string>();
  alternativas.forEach((grupo, i) => grupo.forEach((codigo) => grupoDe.set(codigo, `alt:${i}`)));
  const total = new Set<string>();
  const hechos = new Set<string>();
  for (const asig of asignaturas) {
    const clave = grupoDe.get(asig.codigo) ?? asig.codigo;
    total.add(clave);
    if (aprobadas.has(asig.codigo)) hechos.add(clave);
  }
  return { aprobados: hechos.size, total: total.size };
};

// --- Persistencia en localStorage ---------------------------------------------

// v1: { aprobadas, enCurso }. v2 agrega `elecciones`.
const VERSION_PROGRESO = 2;

export const cargarProgreso = (clave: string): Progreso | null => {
  try {
    const crudo = window.localStorage.getItem(clave);
    if (!crudo) return null;
    const datos = JSON.parse(crudo);
    const esListaDeTextos = (x: unknown): x is string[] =>
      Array.isArray(x) && x.every((c) => typeof c === "string");
    if (datos?.version !== 1 && datos?.version !== 2) return null;
    if (!esListaDeTextos(datos.aprobadas) || !esListaDeTextos(datos.enCurso)) return null;
    const elecciones: Record<string, string> = {};
    if (datos.version === 2 && datos.elecciones && typeof datos.elecciones === "object") {
      for (const [codigo, valor] of Object.entries(datos.elecciones)) {
        if (typeof valor === "string") elecciones[codigo] = valor;
      }
    }
    return { aprobadas: datos.aprobadas, enCurso: datos.enCurso, elecciones };
  } catch {
    return null; // almacenamiento no disponible o JSON corrupto
  }
};

export const guardarProgreso = (clave: string, progreso: Progreso): void => {
  try {
    window.localStorage.setItem(clave, JSON.stringify({ version: VERSION_PROGRESO, ...progreso }));
  } catch {
    // Modo privado o cuota llena: se sigue funcionando, solo que sin guardar.
  }
};
