// Convierte la malla y el progreso en lo que muestran los componentes (sin React).

import {
  contarAvance,
  estadoDe,
  getDependientesDirectos,
  todosLosSemestres,
  type Asignatura,
  type Estado,
  type Malla,
  type Programa,
  type Progreso,
} from "@/lib/malla";
import {
  cuposDelGrupo,
  eleccionDe,
  grupoDeCupo,
  PREFIJO_OTRO,
  type CatalogoOptativos,
  type Eleccion,
  type Fichas,
  type GrupoOptativo,
} from "@/lib/optativos";
import { romano, type PlanConfig } from "@/lib/planes";

export const TEXTO_ESTADO: Record<Estado, string> = {
  aprobada: "Aprobado",
  "en-curso": "En curso",
  disponible: "Disponible",
  espera: "Espera un ramo en curso",
  bloqueada: "Bloqueado",
};

const AREAS: Record<string, string> = {
  especialidad: "Especialidad",
  general: "Formación general",
  vinculante: "Vinculante",
  optativa: "Optativo",
};

export interface Contexto {
  plan: PlanConfig;
  /** Malla con los prerrequisitos de las opciones elegidas ya sumados. */
  malla: Malla;
  catalogo: CatalogoOptativos;
  fichas: Fichas;
  progreso: Progreso;
  aprobadas: ReadonlySet<string>;
  enCurso: ReadonlySet<string>;
}

interface Ubicacion {
  asig: Asignatura;
  semestre: number;
}

export const indice = (malla: Malla): Map<string, Ubicacion> => {
  const mapa = new Map<string, Ubicacion>();
  for (const sem of todosLosSemestres(malla)) {
    for (const asig of sem.asignaturas) mapa.set(asig.codigo, { asig, semestre: sem.semestre });
  }
  return mapa;
};

export const esCupo = (ctx: Contexto, codigo: string): boolean => !!grupoDeCupo(ctx.catalogo, ctx.plan.id, codigo);

export const nombreVisible = (ctx: Contexto, asig: Asignatura): string =>
  eleccionDe(ctx.catalogo, ctx.plan.id, asig.codigo, ctx.progreso.elecciones)?.nombre ?? asig.nombre;

// --- Mapa ---------------------------------------------------------------------

export interface VistaEstacion {
  codigo: string;
  nombre: string;
  meta: string;
  /** La segunda línea invita a elegir un optativo. */
  metaAccion: boolean;
  estado: Estado;
  esCupo: boolean;
  relacion: "requiere" | "desbloquea" | null;
  seleccionada: boolean;
  etiqueta: string;
}

export interface VistaSemestre {
  tipo: "semestre";
  numero: number;
  romano: string;
  estaciones: VistaEstacion[];
  aprobados: number;
  total: number;
  actual: boolean;
  tramo: "completo" | "actual" | "pendiente";
  /** "Aprobar semestre" o "Quitar aprobados"; null si todavía hay ramos sin desbloquear. */
  accion: "aprobar" | "quitar" | null;
}

export interface VistaHito {
  tipo: "hito";
  clave: string;
  nombre: string;
  grado: string;
  aprobados: number;
  total: number;
}

export type VistaColumna = VistaSemestre | VistaHito;

/** El primer semestre con ramos en curso; si no hay, el primero incompleto. */
export const semestreActual = (ctx: Contexto): number => {
  const semestres = todosLosSemestres(ctx.malla);
  const conCurso = semestres.find((s) => s.asignaturas.some((a) => ctx.enCurso.has(a.codigo)));
  if (conCurso) return conCurso.semestre;
  const incompleto = semestres.find((s) => {
    const { aprobados, total } = contarAvance(s.asignaturas, ctx.aprobadas, ctx.plan.alternativas);
    return aprobados < total;
  });
  return incompleto?.semestre ?? semestres[semestres.length - 1]?.semestre ?? 1;
};

const metaDe = (ctx: Contexto, asig: Asignatura, estado: Estado): { meta: string; accion: boolean } => {
  const grupo = grupoDeCupo(ctx.catalogo, ctx.plan.id, asig.codigo);
  const sufijo = estado === "en-curso" ? " · en curso" : estado === "espera" ? " · espera" : "";
  if (grupo) {
    const eleccion = eleccionDe(ctx.catalogo, ctx.plan.id, asig.codigo, ctx.progreso.elecciones);
    if (eleccion) return { meta: asig.nombre + sufijo, accion: false };
    const n = grupo.opciones.length;
    if (estado === "bloqueada" || estado === "aprobada") return { meta: `Por elegir · ${n} opciones`, accion: false };
    return { meta: `Elegir ramo · ${n} opciones ›`, accion: true };
  }
  const creditos = asig.creditos != null ? ` · ${asig.creditos} SCT` : "";
  return { meta: asig.codigo + creditos + sufijo, accion: false };
};

export const construirColumnas = (ctx: Contexto, seleccion: string | null): VistaColumna[] => {
  const actual = semestreActual(ctx);
  const sel = seleccion ? indice(ctx.malla).get(seleccion)?.asig : undefined;
  const requiere = new Set(sel?.prerrequisitos ?? []);
  const desbloquea = new Set(sel ? getDependientesDirectos(sel.codigo, ctx.malla) : []);
  const semestres = todosLosSemestres(ctx.malla);
  const columnas: VistaColumna[] = [];

  for (const sem of semestres) {
    const estaciones = sem.asignaturas.map((asig): VistaEstacion => {
      const estado = estadoDe(asig, ctx.aprobadas, ctx.enCurso);
      const { meta, accion } = metaDe(ctx, asig, estado);
      const nombre = nombreVisible(ctx, asig);
      const cupo = esCupo(ctx, asig.codigo);
      const sinElegir = cupo && !eleccionDe(ctx.catalogo, ctx.plan.id, asig.codigo, ctx.progreso.elecciones);
      return {
        codigo: asig.codigo,
        nombre,
        meta,
        metaAccion: accion,
        estado,
        esCupo: cupo,
        relacion: requiere.has(asig.codigo) ? "requiere" : desbloquea.has(asig.codigo) ? "desbloquea" : null,
        seleccionada: asig.codigo === seleccion,
        etiqueta: `${nombre}, ${asig.codigo}, ${TEXTO_ESTADO[estado].toLowerCase()}${sinElegir ? ", optativo sin elegir" : ""}`,
      };
    });
    const { aprobados, total } = contarAvance(sem.asignaturas, ctx.aprobadas, ctx.plan.alternativas);
    const todasDesbloqueadas = estaciones.every((e) => e.estado !== "bloqueada" && e.estado !== "espera");
    columnas.push({
      tipo: "semestre",
      numero: sem.semestre,
      romano: romano(sem.semestre),
      estaciones,
      aprobados,
      total,
      actual: sem.semestre === actual,
      tramo: aprobados === total ? "completo" : sem.semestre === actual ? "actual" : "pendiente",
      accion: aprobados === total ? "quitar" : todasDesbloqueadas ? "aprobar" : null,
    });

    const hito = ctx.plan.hitos.find((h) => h.alFinalDelSemestre === sem.semestre);
    if (hito) {
      const hasta = semestres.filter((s) => s.semestre <= sem.semestre).flatMap((s) => s.asignaturas);
      const avance = contarAvance(hasta, ctx.aprobadas, ctx.plan.alternativas);
      columnas.push({ tipo: "hito", clave: hito.tipo, nombre: hito.nombre, grado: hito.grado, ...avance });
    }
  }

  // "Quitar aprobados" solo en el último semestre completo (sin nada aprobado después),
  // para no repetir el mismo botón en cada columna del pasado.
  let despuesHayAprobados = false;
  for (let i = columnas.length - 1; i >= 0; i--) {
    const col = columnas[i];
    if (col.tipo !== "semestre") continue;
    if (col.accion === "quitar" && despuesHayAprobados) col.accion = null;
    if (col.aprobados > 0) despuesHayAprobados = true;
  }
  return columnas;
};

// --- Ficha --------------------------------------------------------------------

export interface Relacionado {
  codigo: string;
  nombre: string;
  semestre: string;
  estado: Estado;
}

export interface VistaOpcion {
  id: string;
  nombre: string;
  resumen?: string;
  requisitos: { nombre: string; aprobado: boolean }[];
  /** Nombre del otro cupo donde ya se eligió esta opción. */
  ocupadaEn: string | null;
}

export interface VistaCupo {
  grupo: GrupoOptativo;
  cupos: { codigo: string; lleno: boolean }[];
  elegidos: number;
  eleccion: Eleccion | null;
  valorActual: string | null;
  textoOtro: string;
  opciones: VistaOpcion[];
  ejemplo: boolean;
  /** No se puede cambiar el ramo de un optativo aprobado. */
  fijo: boolean;
}

export interface VistaRamo {
  codigo: string;
  nombre: string;
  semestre: string;
  area: string | null;
  estado: Estado;
  creditos: number | null;
  resumen?: string;
  contenidos?: string[];
  programa?: Programa;
  /** El resumen es de ejemplo. */
  ejemplo: boolean;
  modalidades?: string[];
  requiere: Relacionado[];
  desbloquea: Relacionado[];
  motivoBloqueo: string | null;
  cupo: VistaCupo | null;
}

const lista = (nombres: string[]): string =>
  nombres.length <= 1 ? nombres.join("") : `${nombres.slice(0, -1).join(", ")} y ${nombres[nombres.length - 1]}`;

export const construirRamo = (ctx: Contexto, codigo: string): VistaRamo | null => {
  const idx = indice(ctx.malla);
  const ubic = idx.get(codigo);
  if (!ubic) return null;
  const { asig } = ubic;
  const estado = estadoDe(asig, ctx.aprobadas, ctx.enCurso);
  const relacionado = (c: string): Relacionado | null => {
    const u = idx.get(c);
    return u
      ? { codigo: c, nombre: nombreVisible(ctx, u.asig), semestre: romano(u.semestre), estado: estadoDe(u.asig, ctx.aprobadas, ctx.enCurso) }
      : null;
  };
  const requiere = asig.prerrequisitos.map(relacionado).filter((r): r is Relacionado => !!r);
  const desbloquea = getDependientesDirectos(codigo, ctx.malla)
    .map(relacionado)
    .filter((r): r is Relacionado => !!r);

  let motivoBloqueo: string | null = null;
  if (estado === "bloqueada") {
    motivoBloqueo = `Te falta aprobar ${lista(requiere.filter((r) => r.estado !== "aprobada").map((r) => r.nombre))}.`;
  } else if (estado === "espera") {
    motivoBloqueo = `Se habilita cuando apruebes ${lista(requiere.filter((r) => r.estado === "en-curso").map((r) => r.nombre))}, que está en curso.`;
  }

  const grupo = grupoDeCupo(ctx.catalogo, ctx.plan.id, codigo);
  const eleccion = eleccionDe(ctx.catalogo, ctx.plan.id, codigo, ctx.progreso.elecciones);
  let cupo: VistaCupo | null = null;
  if (grupo) {
    const cupos = cuposDelGrupo(ctx.catalogo, ctx.plan.id, codigo).filter((c) => idx.has(c));
    const ocupadas = new Map<string, string>();
    for (const otro of cupos) {
      const valor = ctx.progreso.elecciones[otro];
      if (otro !== codigo && valor && !valor.startsWith(PREFIJO_OTRO)) ocupadas.set(valor, idx.get(otro)!.asig.nombre);
    }
    const valorActual = ctx.progreso.elecciones[codigo] ?? null;
    cupo = {
      grupo,
      cupos: cupos.map((c) => ({ codigo: c, lleno: !!eleccionDe(ctx.catalogo, ctx.plan.id, c, ctx.progreso.elecciones) })),
      elegidos: cupos.filter((c) => eleccionDe(ctx.catalogo, ctx.plan.id, c, ctx.progreso.elecciones)).length,
      eleccion,
      valorActual,
      textoOtro: valorActual?.startsWith(PREFIJO_OTRO) ? valorActual.slice(PREFIJO_OTRO.length) : "",
      opciones: grupo.opciones.map((o) => ({
        id: o.id,
        nombre: o.nombre,
        resumen: o.resumen,
        requisitos: o.prerrequisitos
          .map((c) => idx.get(c))
          .filter((u): u is Ubicacion => !!u)
          .map((u) => ({ nombre: u.asig.nombre, aprobado: ctx.aprobadas.has(u.asig.codigo) })),
        ocupadaEn: ocupadas.get(o.id) ?? null,
      })),
      ejemplo: !!ctx.catalogo.ejemplo,
      fijo: estado === "aprobada",
    };
  }

  const ficha = ctx.fichas.fichas[codigo];
  const opcion = eleccion?.opcion;
  return {
    codigo,
    nombre: nombreVisible(ctx, asig),
    semestre: romano(ubic.semestre),
    area: asig.area ? AREAS[asig.area] ?? asig.area : null,
    estado,
    creditos: asig.creditos,
    resumen: opcion?.resumen ?? ficha?.resumen,
    contenidos: opcion ? undefined : ficha?.contenidos,
    programa: opcion?.programa ?? ficha?.programa,
    ejemplo: opcion ? !!ctx.catalogo.ejemplo : !!(ficha && ctx.fichas.ejemplo),
    modalidades: asig.modalidades,
    requiere,
    desbloquea,
    motivoBloqueo,
    cupo,
  };
};
