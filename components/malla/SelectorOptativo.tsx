import { useId, useState } from "react";
import { PREFIJO_OTRO } from "@/lib/optativos";
import styles from "./malla.module.css";
import type { VistaCupo, VistaOpcion } from "./vista";

interface Props {
  cupo: VistaCupo;
  /** valor: id de la opción, "otro:Nombre" o null para quitar la elección. */
  onElegir: (valor: string | null, silencioso?: boolean) => void;
}

const notaDe = (o: VistaOpcion): string => {
  if (o.ocupadaEn) return `Ya lo elegiste en ${o.ocupadaEn}`;
  if (o.requisitos.length === 0) return "Sin requisitos extra";
  return `Requiere ${o.requisitos.map((r) => (r.aprobado ? `${r.nombre} ✓` : r.nombre)).join(", ")}`;
};

/**
 * Las opciones salen como ramales de la línea: un cupo es una sola parada,
 * y aquí se elige qué ramo la ocupa.
 */
export default function SelectorOptativo({ cupo, onElegir }: Props) {
  const id = useId();
  const { grupo } = cupo;
  const esOtro = !!cupo.valorActual?.startsWith(PREFIJO_OTRO);
  const [otroAbierto, setOtroAbierto] = useState(esOtro);
  const [textoOtro, setTextoOtro] = useState(cupo.textoOtro);
  const otroMarcado = otroAbierto || esOtro;

  return (
    <section className={styles.selector} aria-labelledby={`${id}-titulo`}>
      <div className={styles.selectorTitulo}>
        <h3 id={`${id}-titulo`}>Elige tu {grupo.singular}</h3>
        <span>{grupo.opciones.length} opciones</span>
      </div>

      {cupo.cupos.length > 1 && (
        <div className={styles.cupos}>
          <span className={styles.cuposPildoras} aria-hidden="true">
            {cupo.cupos.map((c) => (
              <span key={c.codigo} data-lleno={c.lleno} />
            ))}
          </span>
          <span>
            {cupo.elegidos} de {cupo.cupos.length} {grupo.plural} elegidos
          </span>
        </div>
      )}

      {cupo.fijo && (
        <p className={styles.motivo}>Ya aprobaste este optativo. Para cambiar el ramo, primero quita el aprobado.</p>
      )}

      <fieldset className={styles.opciones} disabled={cupo.fijo}>
        <legend className="sr-only">{grupo.nombre}</legend>
        {cupo.opciones.map((o) => (
          <label key={o.id} className={styles.opcion}>
            <input
              type="radio"
              className="sr-only"
              name={`${id}-opcion`}
              value={o.id}
              checked={!otroMarcado && cupo.valorActual === o.id}
              disabled={!!o.ocupadaEn}
              onChange={() => {
                setOtroAbierto(false);
                onElegir(o.id);
              }}
            />
            <span className={styles.opcionMarca} aria-hidden="true" />
            <span className={styles.opcionTextos}>
              <span className={styles.opcionNombre}>{o.nombre}</span>
              <span className={styles.opcionNota}>{notaDe(o)}</span>
            </span>
          </label>
        ))}

        <label className={styles.opcion}>
          <input
            type="radio"
            className="sr-only"
            name={`${id}-opcion`}
            value="otro"
            checked={otroMarcado}
            onChange={() => {
              setOtroAbierto(true);
              onElegir(textoOtro.trim() ? PREFIJO_OTRO + textoOtro.trim() : null, true);
            }}
          />
          <span className={styles.opcionMarca} aria-hidden="true" />
          <span className={styles.opcionTextos}>
            <span className={styles.opcionNombre}>Otro ramo</span>
            <span className={styles.opcionNota}>Si tu {grupo.singular} no está en la lista</span>
          </span>
        </label>

        {otroMarcado && (
          <label className={styles.campoOtro}>
            Nombre del ramo
            <input
              type="text"
              value={textoOtro}
              autoComplete="off"
              autoFocus={otroAbierto && !esOtro}
              onChange={(ev) => {
                setTextoOtro(ev.target.value);
                const nombre = ev.target.value.trim();
                onElegir(nombre ? PREFIJO_OTRO + nombre : null, true);
              }}
            />
          </label>
        )}
      </fieldset>

      {cupo.valorActual && !cupo.fijo && (
        <button
          type="button"
          className={styles.enlaceRamo}
          onClick={() => {
            setOtroAbierto(false);
            setTextoOtro("");
            onElegir(null);
          }}
        >
          Quitar elección
        </button>
      )}

      {cupo.ejemplo && (
        <p className={styles.ejemplo}>
          Opciones de ejemplo para probar el diseño. La lista oficial de {grupo.plural} se cargará después.
        </p>
      )}
    </section>
  );
}
