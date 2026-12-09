// Planes de estudio disponibles y sus hitos (grados).

export type PlanId = "anterior" | "2027";

export interface Hito {
  tipo: "bachillerato" | "licenciatura" | "titulo";
  /** Nombre corto para el mapa. */
  nombre: string;
  /** Grado que se obtiene. */
  grado: string;
  alFinalDelSemestre: number;
  creditos: number;
}

export interface PlanConfig {
  id: PlanId;
  nombre: string;
  archivo: string;
  claveProgreso: string;
  hitos: Hito[];
  /** Créditos y prerrequisitos todavía sin publicar. */
  borrador: boolean;
  /** Ramos alternativos: basta aprobar uno de cada grupo. */
  alternativas: string[][];
}

const bachillerato = (creditos: number): Hito => ({
  tipo: "bachillerato",
  nombre: "Bachillerato",
  grado: "Bachiller en Ciencias de la Ingeniería",
  alFinalDelSemestre: 4,
  creditos,
});

const licenciatura = (creditos: number): Hito => ({
  tipo: "licenciatura",
  nombre: "Licenciatura",
  grado: "Licenciado/a en Ciencias de la Ingeniería",
  alFinalDelSemestre: 8,
  creditos,
});

const titulo = (semestre: number, creditos: number): Hito => ({
  tipo: "titulo",
  nombre: "Título",
  grado: "Ingeniero/a Civil en Informática",
  alFinalDelSemestre: semestre,
  creditos,
});

export const PLANES: Record<PlanId, PlanConfig> = {
  anterior: {
    id: "anterior",
    nombre: "Plan anterior",
    archivo: "/data/malla.json",
    // Misma clave que usaba la versión anterior de la página: así se conserva el avance guardado.
    claveProgreso: "malla-info-uach:progreso:plan-anterior",
    hitos: [bachillerato(120), licenciatura(240), titulo(11, 330)],
    borrador: false,
    // Memoria (a) o Artículo de investigación (b).
    alternativas: [["INFO298", "INFO299"]],
  },
  "2027": {
    id: "2027",
    nombre: "Plan 2027",
    archivo: "/data/malla-2027.json",
    claveProgreso: "malla-info-uach:progreso:plan-2027",
    hitos: [bachillerato(120), licenciatura(240), titulo(10, 300)],
    borrador: true,
    alternativas: [],
  },
};

export const ORDEN_PLANES: PlanId[] = ["anterior", "2027"];
export const PLAN_POR_DEFECTO: PlanId = "anterior";
export const CLAVE_PLAN = "malla-info-uach:plan";

export const esPlanId = (valor: unknown): valor is PlanId => valor === "anterior" || valor === "2027";

const ROMANOS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
export const romano = (n: number): string => ROMANOS[n - 1] ?? String(n);
