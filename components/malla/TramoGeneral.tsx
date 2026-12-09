import { Fragment } from "react";
import styles from "./malla.module.css";
import type { VistaColumna } from "./vista";

interface Props {
  columnas: VistaColumna[];
  /** Solo la línea, sin botones (móvil). */
  compacto?: boolean;
  onIr?: (columna: VistaColumna) => void;
}

const hecha = (col: VistaColumna) => col.total > 0 && col.aprobados === col.total;

/** La carrera completa en una línea: un punto por semestre y uno grande por cada grado. */
export default function TramoGeneral({ columnas, compacto, onIr }: Props) {
  if (compacto) {
    const semestres = columnas.filter((c) => c.tipo === "semestre");
    const actual = semestres.find((c) => c.tipo === "semestre" && c.actual);
    const completos = semestres.filter(hecha).length;
    const resumen = `${completos} de ${semestres.length} semestres completos${
      actual && actual.tipo === "semestre" ? `. Vas en el semestre ${actual.romano}` : ""
    }`;
    return (
      <div className={`${styles.tramo} ${styles.tramoCompacto}`} role="img" aria-label={resumen}>
        <div className={styles.tramoLinea}>
          {columnas.map((col, i) => (
            <Fragment key={col.tipo === "semestre" ? `s${col.numero}` : `h${col.clave}`}>
              {i > 0 && <span className={styles.tramoConector} data-recorrido={hecha(columnas[i - 1])} />}
              <span
                className={styles.puntito}
                data-tipo={col.tipo}
                data-hecho={hecha(col)}
                data-actual={col.tipo === "semestre" && col.actual && !hecha(col)}
              />
            </Fragment>
          ))}
        </div>
      </div>
    );
  }

  return (
    <nav className={styles.tramo} aria-label="Ir a un semestre">
      <div className={styles.tramoLinea}>
        {columnas.map((col, i) => {
          const esSemestre = col.tipo === "semestre";
          const etiqueta = esSemestre
            ? `Semestre ${col.romano}: ${col.aprobados} de ${col.total} aprobados`
            : `${col.nombre}: ${col.aprobados} de ${col.total} ramos aprobados`;
          return (
            <Fragment key={esSemestre ? `s${col.numero}` : `h${col.clave}`}>
              {i > 0 && <span className={styles.tramoConector} data-recorrido={hecha(columnas[i - 1])} />}
              <button
                type="button"
                className={styles.parada}
                data-tipo={col.tipo}
                data-hecho={hecha(col)}
                data-actual={esSemestre && col.actual && !hecha(col)}
                aria-label={etiqueta}
                title={etiqueta}
                onClick={() => onIr?.(col)}
              >
                <span className={styles.paradaNodo} />
                <span className={styles.paradaTexto} aria-hidden="true">
                  {esSemestre ? col.romano : col.nombre}
                </span>
              </button>
            </Fragment>
          );
        })}
      </div>
    </nav>
  );
}
