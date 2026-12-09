import { useEffect, useRef, type ReactNode } from "react";
import { IconoCerrar } from "./Iconos";
import styles from "./malla.module.css";

interface Props {
  /** Móvil: modal con fondo, foco atrapado y scroll de la página bloqueado. Tablet: panel flotante. */
  modal: boolean;
  idTitulo: string;
  onCerrar: () => void;
  children: ReactNode;
}

const ENFOCABLES = 'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Hoja inferior para la ficha en pantallas sin espacio para el panel lateral. */
export default function Hoja({ modal, idTitulo, onCerrar, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  // Al abrir, el foco va al título; al cerrar, vuelve a donde estaba (normalmente la estación tocada).
  // Solo al montar y desmontar: el título cambia de texto, no de id.
  useEffect(() => {
    const previo = document.activeElement as HTMLElement | null;
    document.getElementById(idTitulo)?.focus();
    return () => {
      if (previo && previo.isConnected) previo.focus();
    };
  }, [idTitulo]);

  useEffect(() => {
    if (!modal) return;
    const anterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = anterior;
    };
  }, [modal]);

  const atraparFoco = (ev: React.KeyboardEvent) => {
    if (!modal || ev.key !== "Tab" || !ref.current) return;
    const lista = [...ref.current.querySelectorAll<HTMLElement>(ENFOCABLES)];
    if (lista.length === 0) return;
    const primero = lista[0];
    const ultimo = lista[lista.length - 1];
    if (ev.shiftKey && document.activeElement === primero) {
      ev.preventDefault();
      ultimo.focus();
    } else if (!ev.shiftKey && document.activeElement === ultimo) {
      ev.preventDefault();
      primero.focus();
    }
  };

  return (
    <>
      {modal && <div className={styles.hojaFondo} onClick={onCerrar} aria-hidden="true" />}
      <div
        ref={ref}
        className={styles.hoja}
        role="dialog"
        aria-modal={modal || undefined}
        aria-labelledby={idTitulo}
        onKeyDown={atraparFoco}
      >
        <div className={styles.hojaCabecera}>
          <span className={styles.hojaAsa} aria-hidden="true" />
          <button type="button" className={styles.hojaCerrar} onClick={onCerrar} aria-label="Cerrar ficha">
            <IconoCerrar />
          </button>
        </div>
        {children}
      </div>
    </>
  );
}
