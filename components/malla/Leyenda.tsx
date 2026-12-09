import type { Estado } from "@/lib/malla";
import styles from "./malla.module.css";
import { TEXTO_ESTADO } from "./vista";

const ESTADOS: Estado[] = ["aprobada", "en-curso", "disponible", "espera", "bloqueada"];

interface Props {
  modoMarcar: boolean;
  /** En móvil va dentro de un desplegable. */
  plegable?: boolean;
}

/** Siempre a la vista en escritorio: el relleno dice el estado y la forma dice el tipo de ramo. */
export default function Leyenda({ modoMarcar, plegable }: Props) {
  const contenido = (
    <div className={styles.leyenda}>
      <ul className={styles.leyendaGrupo} aria-label="Estados">
        {ESTADOS.map((estado) => (
          <li key={estado} className={styles.leyendaItem}>
            <span className={styles.muestra} data-estado={estado} aria-hidden="true" />
            {TEXTO_ESTADO[estado]}
          </li>
        ))}
      </ul>
      <ul className={styles.leyendaGrupo} aria-label="Tipos de ramo">
        <li className={styles.leyendaItem}>
          <span className={styles.muestra} data-forma="fijo" aria-hidden="true" />
          Ramo fijo
        </li>
        <li className={styles.leyendaItem}>
          <span className={styles.muestra} data-forma="cupo" aria-hidden="true" />
          Optativo: eliges uno
        </li>
      </ul>
      <p className={styles.leyendaPie}>
        {modoMarcar ? "Modo marcar: un toque aprueba o quita el ramo." : "Toca un ramo para ver su ficha."}
      </p>
    </div>
  );

  if (!plegable) return contenido;
  return (
    <details className={styles.leyendaPlegable}>
      <summary>Cómo leer el mapa</summary>
      {contenido}
    </details>
  );
}
