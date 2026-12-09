import { useEffect, useRef, type ReactNode } from "react";
import { IconoDocumento } from "./Iconos";
import styles from "./malla.module.css";
import SelectorOptativo from "./SelectorOptativo";
import { TEXTO_ESTADO, type Relacionado, type VistaRamo } from "./vista";

interface Props {
  ramo: VistaRamo;
  /** El plan todavía no publica prerrequisitos. */
  borrador: boolean;
  /** Cambia cuando la ficha debe tomar el foco (por ejemplo, al llegar desde un enlace de otra ficha). */
  enfoque: number;
  idTitulo: string;
  onAprobar: (codigo: string) => void;
  onDesaprobar: (codigo: string) => void;
  onEnCurso: (codigo: string) => void;
  onElegir: (codigo: string, valor: string | null, silencioso?: boolean) => void;
  onIrARamo: (codigo: string) => void;
}

/** La tarjeta de un ramo: estado, decisión (si es optativo), qué es, programa y relaciones. */
export default function FichaRamo({
  ramo: r,
  borrador,
  enfoque,
  idTitulo,
  onAprobar,
  onDesaprobar,
  onEnCurso,
  onElegir,
  onIrARamo,
}: Props) {
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const botonesRef = useRef<HTMLDivElement>(null);
  const trasAccion = useRef(false);

  useEffect(() => {
    if (enfoque > 0) tituloRef.current?.focus();
  }, [enfoque]);

  // El botón que se pulsó desaparece al cambiar el estado: el foco pasa al primer botón nuevo.
  useEffect(() => {
    if (!trasAccion.current) return;
    trasAccion.current = false;
    const destino = botonesRef.current?.querySelector("button") ?? tituloRef.current;
    destino?.focus();
  }, [r.estado]);

  const accion = (fn: (codigo: string) => void) => () => {
    trasAccion.current = true;
    fn(r.codigo);
  };

  const meta = [`Semestre ${r.semestre}`, r.codigo, r.creditos != null ? `${r.creditos} SCT` : null]
    .filter(Boolean)
    .join(" · ");

  let botones: ReactNode = null;
  if (r.estado === "disponible" || r.estado === "en-curso") {
    botones = (
      <>
        <button type="button" className={styles.botonPrimario} onClick={accion(onAprobar)}>
          Marcar aprobado
        </button>
        <button type="button" className={styles.botonSecundario} onClick={accion(onEnCurso)}>
          {r.estado === "en-curso" ? "Ya no lo estoy cursando" : "Lo estoy cursando"}
        </button>
      </>
    );
  } else if (r.estado === "aprobada") {
    botones = (
      <button type="button" className={styles.botonSecundario} onClick={accion(onDesaprobar)}>
        Quitar aprobado
      </button>
    );
  }

  return (
    <article className={styles.ficha} aria-labelledby={idTitulo}>
      <p className={styles.fichaMeta}>{meta}</p>
      <h2 id={idTitulo} ref={tituloRef} tabIndex={-1} className={styles.fichaTitulo}>
        {r.nombre}
      </h2>
      <span className={styles.chip} data-estado={r.estado}>
        {TEXTO_ESTADO[r.estado]}
      </span>

      {r.motivoBloqueo && <p className={styles.motivo}>{r.motivoBloqueo}</p>}

      {r.cupo && (
        <SelectorOptativo
          key={r.codigo}
          cupo={r.cupo}
          onElegir={(valor, silencioso) => onElegir(r.codigo, valor, silencioso)}
        />
      )}

      {botones && (
        <div ref={botonesRef} className={styles.botones}>
          {botones}
        </div>
      )}

      {r.resumen ? (
        <p className={styles.parrafo}>{r.resumen}</p>
      ) : (
        <p className={styles.sinDato}>
          {r.cupo && !r.cupo.eleccion
            ? "Cuando elijas un ramo, aquí verás de qué trata."
            : "Todavía no hay descripción de este ramo."}
        </p>
      )}

      {r.contenidos && r.contenidos.length > 0 && (
        <ul className={styles.etiquetas} aria-label="Contenidos">
          {r.contenidos.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      )}

      {r.ejemplo && r.resumen && (
        <p className={styles.ejemplo}>Descripción de ejemplo: se reemplazará por la del programa oficial.</p>
      )}

      <div className={styles.programa}>
        <IconoDocumento />
        <div className={styles.programaTextos}>
          {r.programa ? (
            <>
              <a href={r.programa.url} target="_blank" rel="noopener noreferrer">
                Programa de asignatura
                <span className="sr-only"> (se abre en otra pestaña)</span>
              </a>
              {(r.programa.fuente || r.programa.fecha) && (
                <span className={styles.programaNota}>
                  {[r.programa.fuente, r.programa.fecha].filter(Boolean).join(" · ")}
                </span>
              )}
            </>
          ) : (
            <>
              <span>Programa no publicado</span>
              <span className={styles.programaNota}>Se enlazará cuando esté disponible.</span>
            </>
          )}
        </div>
      </div>

      <dl className={styles.datos}>
        {r.area && (
          <>
            <dt>Área</dt>
            <dd>{r.area}</dd>
          </>
        )}
        <dt>Requiere</dt>
        <dd>
          <ListaRamos
            ramos={r.requiere}
            vacio={borrador ? "Sin prerrequisitos publicados" : "Nada: es de entrada"}
            onIr={onIrARamo}
          />
        </dd>
        <dt>Desbloquea</dt>
        <dd>
          <ListaRamos
            ramos={r.desbloquea}
            vacio={borrador ? "Sin prerrequisitos publicados" : "Ningún ramo"}
            onIr={onIrARamo}
          />
        </dd>
        {r.modalidades && r.modalidades.length > 0 && (
          <>
            <dt>Modalidades</dt>
            <dd>{r.modalidades.join(" · ")}</dd>
          </>
        )}
      </dl>
    </article>
  );
}

function ListaRamos({ ramos, vacio, onIr }: { ramos: Relacionado[]; vacio: string; onIr: (codigo: string) => void }) {
  if (ramos.length === 0) return <span className={styles.sinDato}>{vacio}</span>;
  return (
    <ul className={styles.listaRelacion}>
      {ramos.map((ramo) => (
        <li key={ramo.codigo}>
          <button type="button" className={styles.enlaceRamo} onClick={() => onIr(ramo.codigo)}>
            {ramo.nombre}
          </button>{" "}
          <span className={styles.relacionSemestre}>Sem. {ramo.semestre}</span>
          {ramo.estado === "aprobada" && (
            <span className={styles.marcaOk}>
              {" "}
              ✓<span className="sr-only"> aprobado</span>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
