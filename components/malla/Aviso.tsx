import { useEffect, useState } from "react";
import styles from "./malla.module.css";

interface Props {
  texto: string;
  /** ms antes de cerrarse solo; se detiene mientras el puntero o el foco están encima. */
  duracion: number;
  onDeshacer?: () => void;
  onCerrar: () => void;
}

/** Aviso breve tras una acción que borra avance, con la opción de deshacerla. */
export default function Aviso({ texto, duracion, onDeshacer, onCerrar }: Props) {
  const [pausado, setPausado] = useState(false);

  useEffect(() => {
    if (pausado) return;
    const t = window.setTimeout(onCerrar, duracion);
    return () => window.clearTimeout(t);
  }, [pausado, duracion, onCerrar, texto]);

  return (
    <div
      className={styles.aviso}
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocus={() => setPausado(true)}
      onBlur={() => setPausado(false)}
    >
      <span>{texto}</span>
      {onDeshacer && (
        <button type="button" onClick={onDeshacer}>
          Deshacer
        </button>
      )}
    </div>
  );
}
