// Optativos: cupos de la malla que se llenan con un ramo elegido de un catálogo.
// También los tipos de las fichas (resumen y programa de cada ramo).

import { todasLasAsignaturas, type Malla, type Programa } from "./malla";
import type { PlanId } from "./planes";

export interface OpcionOptativo {
  id: string;
  nombre: string;
  prerrequisitos: string[];
  resumen?: string;
  programa?: Programa;
}

export interface GrupoOptativo {
  nombre: string;
  singular: string;
  plural: string;
  opciones: OpcionOptativo[];
}

export interface CatalogoOptativos {
  /** true mientras las opciones sean inventadas para probar el diseño. */
  ejemplo?: boolean;
  grupos: Record<string, GrupoOptativo>;
  /** Por plan: código del cupo → id del grupo. */
  cupos: Partial<Record<PlanId, Record<string, string>>>;
}

export const CATALOGO_VACIO: CatalogoOptativos = { grupos: {}, cupos: {} };

export interface Ficha {
  resumen?: string;
  contenidos?: string[];
  programa?: Programa;
}

export interface Fichas {
  ejemplo?: boolean;
  fichas: Record<string, Ficha>;
}

export const FICHAS_VACIAS: Fichas = { fichas: {} };

/** Prefijo de una elección escrita a mano, para un optativo que no está en el catálogo. */
export const PREFIJO_OTRO = "otro:";

export interface Eleccion {
  nombre: string;
  /** null si el ramo se escribió a mano. */
  opcion: OpcionOptativo | null;
}

export const grupoDeCupo = (catalogo: CatalogoOptativos, plan: PlanId, codigo: string): GrupoOptativo | null => {
  const id = catalogo.cupos[plan]?.[codigo];
  return id ? catalogo.grupos[id] ?? null : null;
};

/** Cupos del mismo grupo, en el orden de la malla. */
export const cuposDelGrupo = (catalogo: CatalogoOptativos, plan: PlanId, codigo: string): string[] => {
  const cupos = catalogo.cupos[plan] ?? {};
  const grupo = cupos[codigo];
  return grupo ? Object.keys(cupos).filter((c) => cupos[c] === grupo) : [];
};

export const eleccionDe = (
  catalogo: CatalogoOptativos,
  plan: PlanId,
  codigo: string,
  elecciones: Record<string, string>
): Eleccion | null => {
  const valor = elecciones[codigo];
  if (!valor) return null;
  if (valor.startsWith(PREFIJO_OTRO)) {
    const nombre = valor.slice(PREFIJO_OTRO.length).trim();
    return nombre ? { nombre, opcion: null } : null;
  }
  const opcion = grupoDeCupo(catalogo, plan, codigo)?.opciones.find((o) => o.id === valor);
  return opcion ? { nombre: opcion.nombre, opcion } : null;
};

/**
 * Se queda con las elecciones válidas: cupos de este plan, opciones que existen en su grupo
 * y cada opción en un solo cupo.
 */
export const normalizarElecciones = (
  catalogo: CatalogoOptativos,
  plan: PlanId,
  elecciones: Record<string, string>
): Record<string, string> => {
  const usadas = new Set<string>();
  const resultado: Record<string, string> = {};
  for (const [codigo, valor] of Object.entries(elecciones)) {
    const grupo = catalogo.cupos[plan]?.[codigo];
    if (!grupo || !eleccionDe(catalogo, plan, codigo, elecciones)) continue;
    const clave = valor.startsWith(PREFIJO_OTRO) ? `${codigo}:${valor}` : `${grupo}:${valor}`;
    if (usadas.has(clave)) continue;
    usadas.add(clave);
    resultado[codigo] = valor;
  }
  return resultado;
};

/** La malla con los prerrequisitos de cada opción elegida sumados a los de su cupo. */
export const mallaConElecciones = (
  malla: Malla,
  catalogo: CatalogoOptativos,
  plan: PlanId,
  elecciones: Record<string, string>
): Malla => {
  const existentes = new Set(todasLasAsignaturas(malla).map((a) => a.codigo));
  return {
    ...malla,
    años: malla.años.map((año) => ({
      ...año,
      semestres: año.semestres.map((sem) => ({
        ...sem,
        asignaturas: sem.asignaturas.map((asig) => {
          const opcion = eleccionDe(catalogo, plan, asig.codigo, elecciones)?.opcion;
          if (!opcion) return asig;
          const extra = opcion.prerrequisitos.filter(
            (c) => existentes.has(c) && c !== asig.codigo && !asig.prerrequisitos.includes(c)
          );
          return extra.length ? { ...asig, prerrequisitos: [...asig.prerrequisitos, ...extra] } : asig;
        }),
      })),
    })),
  };
};
