// Tipos y lógica pura de la malla curricular (sin React ni DOM).

export interface Asignatura {
  codigo: string;
  nombre: string;
  creditos: number;
  prerrequisitos: string[];
  descripcion?: string;
  area?: string;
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
}

export const todasLasAsignaturas = (malla: Malla): Asignatura[] =>
  malla.años.flatMap((a) => a.semestres.flatMap((s) => s.asignaturas));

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

/**
 * Deja el progreso en un estado válido para esta malla:
 * - descarta códigos que no existen y duplicados;
 * - una aprobada exige todos sus prerrequisitos aprobados;
 * - una en curso no puede estar aprobada y exige todos sus prerrequisitos aprobados.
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

  return { aprobadas: [...aprobadas], enCurso };
};

// --- Persistencia en localStorage ---------------------------------------------

const VERSION_PROGRESO = 1;

export const cargarProgreso = (clave: string): Progreso | null => {
  try {
    const crudo = window.localStorage.getItem(clave);
    if (!crudo) return null;
    const datos = JSON.parse(crudo);
    const esListaDeTextos = (x: unknown): x is string[] =>
      Array.isArray(x) && x.every((c) => typeof c === "string");
    if (datos?.version !== VERSION_PROGRESO) return null;
    if (!esListaDeTextos(datos.aprobadas) || !esListaDeTextos(datos.enCurso)) return null;
    return { aprobadas: datos.aprobadas, enCurso: datos.enCurso };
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
