import styles from "./malla.module.css";

export interface ResumenInicio {
  semestreActual: string;
  disponibles: number;
  proximoHito: { nombre: string; grado: string; faltan: number } | null;
  /** Optativos que ya se pueden elegir y siguen vacíos. */
  optativosPorElegir: { codigo: string; nombre: string }[];
}

interface Props {
  resumen: ResumenInicio;
  onIrARamo: (codigo: string) => void;
}

/** Lo que muestra el panel cuando no hay ningún ramo abierto. */
export default function PanelInicio({ resumen: r, onIrARamo }: Props) {
  const primero = r.optativosPorElegir[0];
  return (
    <div className={styles.inicio}>
      <h2>Vas en el semestre {r.semestreActual}</h2>
      <p className={styles.parrafo}>
        {r.disponibles === 1 ? "Tienes 1 ramo disponible para tomar." : `Tienes ${r.disponibles} ramos disponibles para tomar.`}{" "}
        {r.proximoHito ? (
          <>
            Próximo hito: <b>{r.proximoHito.nombre}</b>, {r.proximoHito.faltan === 1 ? "falta 1 ramo" : `faltan ${r.proximoHito.faltan} ramos`}{" "}
            ({r.proximoHito.grado}).
          </>
        ) : (
          "Completaste todos los hitos del plan."
        )}
      </p>

      {primero && (
        <p className={styles.motivo}>
          {r.optativosPorElegir.length === 1
            ? "Tienes un optativo por elegir: "
            : `Tienes ${r.optativosPorElegir.length} optativos por elegir. Empieza por `}
          <button type="button" className={styles.enlaceRamo} onClick={() => onIrARamo(primero.codigo)}>
            {primero.nombre}
          </button>
          .
        </p>
      )}

      <ul>
        <li>Toca un ramo para ver su ficha: qué requiere, qué desbloquea y su programa.</li>
        <li>Los optativos tienen forma alargada: ábrelos para elegir qué ramo vas a tomar.</li>
        <li>
          Activa <b>Modo marcar</b> para aprobar o quitar ramos con un solo toque.
        </li>
      </ul>
    </div>
  );
}
