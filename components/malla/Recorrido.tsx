import { forwardRef } from "react";
import Estacion from "./Estacion";
import styles from "./malla.module.css";
import type { VistaColumna, VistaHito, VistaSemestre } from "./vista";

interface Props {
  columnas: VistaColumna[];
  onSeleccionar: (codigo: string) => void;
  onAccionSemestre: (numero: number, accion: "aprobar" | "quitar") => void;
}

/** El recorrido horizontal (escritorio y tablet): una columna por semestre y una barra por hito. */
const Recorrido = forwardRef<HTMLDivElement, Props>(function Recorrido(
  { columnas, onSeleccionar, onAccionSemestre },
  ref
) {
  return (
    <div ref={ref} className={styles.recorrido}>
      {columnas.map((col) =>
        col.tipo === "semestre" ? (
          <Columna key={`s${col.numero}`} semestre={col} onSeleccionar={onSeleccionar} onAccion={onAccionSemestre} />
        ) : (
          <Hito key={`h${col.clave}`} hito={col} />
        )
      )}
    </div>
  );
});

export default Recorrido;

export const textoAccion = (accion: "aprobar" | "quitar") => (accion === "aprobar" ? "Aprobar semestre" : "Quitar aprobados");

function Columna({
  semestre: s,
  onSeleccionar,
  onAccion,
}: {
  semestre: VistaSemestre;
  onSeleccionar: (codigo: string) => void;
  onAccion: (numero: number, accion: "aprobar" | "quitar") => void;
}) {
  const idTitulo = `semestre-${s.numero}`;
  return (
    <section className={styles.columna} data-semestre={s.numero} aria-labelledby={idTitulo}>
      <div className={styles.encabezado}>
        <h2 id={idTitulo}>Semestre {s.romano}</h2>
        {s.actual && <span className={styles.etiquetaActual}>Ahora</span>}
        <span className={styles.cuenta} aria-label={`${s.aprobados} de ${s.total} aprobados`}>
          {s.aprobados}/{s.total}
        </span>
      </div>
      {s.accion && (
        <button type="button" className={styles.accionSemestre} onClick={() => onAccion(s.numero, s.accion!)}>
          {textoAccion(s.accion)}
        </button>
      )}
      <ul className={styles.lista} data-tramo={s.tramo}>
        {s.estaciones.map((e) => (
          <li key={e.codigo}>
            <Estacion estacion={e} onSeleccionar={onSeleccionar} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Hito({ hito: h }: { hito: VistaHito }) {
  const avance = h.total ? h.aprobados / h.total : 0;
  const texto = `${h.nombre}: ${h.aprobados} de ${h.total} ramos aprobados. Grado: ${h.grado}`;
  return (
    <div className={styles.hito} data-hito={h.clave} role="img" aria-label={texto} title={texto}>
      <div className={styles.hitoRelleno} style={{ transform: `scaleY(${avance})` }} />
      <div className={styles.hitoTexto}>
        <span>
          {h.nombre} · {h.aprobados}/{h.total}
        </span>
      </div>
    </div>
  );
}
