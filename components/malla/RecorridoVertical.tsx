import Estacion from "./Estacion";
import { IconoChevron } from "./Iconos";
import styles from "./malla.module.css";
import { textoAccion } from "./Recorrido";
import type { VistaColumna } from "./vista";

interface Props {
  columnas: VistaColumna[];
  abiertos: ReadonlySet<number>;
  onAlternar: (numero: number) => void;
  onSeleccionar: (codigo: string) => void;
  onAccionSemestre: (numero: number, accion: "aprobar" | "quitar") => void;
}

/** El recorrido en vertical (móvil): la línea baja por la izquierda y cada semestre se abre y se cierra. */
export default function RecorridoVertical({ columnas, abiertos, onAlternar, onSeleccionar, onAccionSemestre }: Props) {
  return (
    <div className={styles.vertical}>
      {columnas.map((col) => {
        if (col.tipo === "hito") {
          const avance = col.total ? col.aprobados / col.total : 0;
          return (
            <div
              key={`h${col.clave}`}
              className={styles.vHito}
              data-hito={col.clave}
              data-completo={col.aprobados === col.total}
            >
              <span className={styles.vHitoCirculo} aria-hidden="true" />
              <div className={styles.vHitoBarra}>
                <div className={styles.hitoRelleno} style={{ transform: `scaleX(${avance})` }} />
                <span>
                  {col.nombre} · {col.aprobados}/{col.total}
                  <span className="sr-only"> ramos aprobados. Grado: {col.grado}</span>
                </span>
              </div>
            </div>
          );
        }

        const abierto = abiertos.has(col.numero);
        const idContenido = `v-contenido-${col.numero}`;
        return (
          <section key={`s${col.numero}`} id={`v-sem-${col.numero}`} className={styles.vTramo} data-tramo={col.tramo}>
            <h2>
              <button
                type="button"
                className={styles.vEncabezado}
                aria-expanded={abierto}
                aria-controls={idContenido}
                onClick={() => onAlternar(col.numero)}
              >
                <span className={styles.vCirculo} aria-hidden="true">
                  {col.romano}
                </span>
                <span className={styles.vTitulo}>
                  <b>Semestre {col.romano}</b>
                  {col.actual && <span className={styles.etiquetaActual}>Ahora</span>}
                  <span className={styles.cuenta}>
                    {col.aprobados}/{col.total}
                    <span className="sr-only"> aprobados</span>
                  </span>
                </span>
                <IconoChevron className={styles.vChevron} />
              </button>
            </h2>
            {abierto && (
              <div id={idContenido} className={styles.vContenido}>
                {col.accion && (
                  <button
                    type="button"
                    className={styles.accionSemestre}
                    onClick={() => onAccionSemestre(col.numero, col.accion!)}
                  >
                    {textoAccion(col.accion)}
                  </button>
                )}
                <ul className={styles.lista}>
                  {col.estaciones.map((e) => (
                    <li key={e.codigo}>
                      <Estacion estacion={e} onSeleccionar={onSeleccionar} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
