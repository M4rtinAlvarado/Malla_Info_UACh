import { IconoCheck } from "./Iconos";
import styles from "./malla.module.css";
import type { VistaEstacion } from "./vista";

const TEXTO_RELACION = {
  requiere: "Requisito",
  desbloquea: "Siguiente",
} as const;

interface Props {
  estacion: VistaEstacion;
  onSeleccionar: (codigo: string) => void;
}

/** Un ramo en la línea: círculo si es fijo, píldora si es un optativo que se elige. */
export default function Estacion({ estacion: e, onSeleccionar }: Props) {
  const relacion = e.relacion ? TEXTO_RELACION[e.relacion] : null;
  return (
    <button
      type="button"
      className={styles.estacion}
      data-codigo={e.codigo}
      data-estado={e.estado}
      data-cupo={e.esCupo}
      data-relacion={e.relacion ?? undefined}
      aria-current={e.seleccionada ? "true" : undefined}
      aria-label={relacion ? `${e.etiqueta}. ${relacion} del ramo abierto` : e.etiqueta}
      onClick={() => onSeleccionar(e.codigo)}
    >
      <span className={styles.nodo}>{e.estado === "aprobada" && <IconoCheck />}</span>
      <span className={styles.textos}>
        <span className={styles.nombre}>{e.nombre}</span>
        <span className={styles.meta} data-accion={e.metaAccion}>
          {e.meta}
        </span>
        {relacion && <span className={styles.relacion}>{relacion}</span>}
      </span>
    </button>
  );
}
