import { ORDEN_PLANES, PLANES, type PlanId } from "@/lib/planes";
import styles from "./malla.module.css";

interface Props {
  planId: PlanId;
  aprobados: number;
  total: number;
  enCurso: number;
  /** null si el plan no tiene créditos publicados. */
  creditosEnCurso: number | null;
  modoMarcar: boolean;
  onPlan: (plan: PlanId) => void;
  onModoMarcar: (activo: boolean) => void;
  onReiniciar: () => void;
}

export default function BarraSuperior({
  planId,
  aprobados,
  total,
  enCurso,
  creditosEnCurso,
  modoMarcar,
  onPlan,
  onModoMarcar,
  onReiniciar,
}: Props) {
  return (
    <header className={styles.barra}>
      <div className={styles.barraInterior}>
        <div className={styles.marca}>
          <h1>Ingeniería Civil en Informática</h1>
          <span>Malla interactiva no oficial, hecha por estudiantes · UACh</span>
        </div>

        <div className={styles.segmentado} role="group" aria-label="Plan de estudios">
          {ORDEN_PLANES.map((id) => (
            <button
              key={id}
              type="button"
              className={styles.segmento}
              aria-pressed={id === planId}
              onClick={() => onPlan(id)}
            >
              {PLANES[id].nombre}
            </button>
          ))}
        </div>

        <p className={styles.cifras}>
          <span>
            <b>{aprobados}</b>/{total} aprobados
          </span>
          <span>
            <b>{enCurso}</b> en curso
            {creditosEnCurso != null && enCurso > 0 && <> · {creditosEnCurso} SCT</>}
          </span>
        </p>

        <div className={styles.acciones}>
          <button
            type="button"
            role="switch"
            aria-checked={modoMarcar}
            className={styles.interruptor}
            onClick={() => onModoMarcar(!modoMarcar)}
          >
            <span className={styles.interruptorPista} aria-hidden="true" />
            Modo marcar
          </button>
          <button type="button" className={styles.botonBarra} onClick={onReiniciar}>
            Reiniciar
          </button>
        </div>
      </div>
    </header>
  );
}
