"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Aviso from "@/components/malla/Aviso";
import BarraSuperior from "@/components/malla/BarraSuperior";
import FichaRamo from "@/components/malla/FichaRamo";
import Hoja from "@/components/malla/Hoja";
import Leyenda from "@/components/malla/Leyenda";
import styles from "@/components/malla/malla.module.css";
import PanelInicio, { type ResumenInicio } from "@/components/malla/PanelInicio";
import Recorrido from "@/components/malla/Recorrido";
import RecorridoVertical from "@/components/malla/RecorridoVertical";
import TramoGeneral from "@/components/malla/TramoGeneral";
import {
  construirColumnas,
  construirRamo,
  indice,
  nombreVisible,
  semestreActual,
  type Contexto,
  type VistaColumna,
} from "@/components/malla/vista";
import {
  cargarProgreso,
  contarAvance,
  estadoDe,
  getDependientes,
  getDependientesDirectos,
  guardarProgreso,
  normalizarProgreso,
  PROGRESO_VACIO,
  todasLasAsignaturas,
  todosLosSemestres,
  type Malla,
  type Progreso,
} from "@/lib/malla";
import {
  CATALOGO_VACIO,
  eleccionDe,
  FICHAS_VACIAS,
  mallaConElecciones,
  normalizarElecciones,
  type CatalogoOptativos,
  type Fichas,
} from "@/lib/optativos";
import { CLAVE_PLAN, esPlanId, PLAN_POR_DEFECTO, PLANES, romano, type PlanId } from "@/lib/planes";
import { comportamientoScroll, useMediaQuery } from "@/lib/useMediaQuery";

// --- Datos -------------------------------------------------------------------

interface Datos {
  plan: PlanId;
  malla: Malla;
  catalogo: CatalogoOptativos;
  fichas: Fichas;
}

const cache = new Map<string, Promise<unknown>>();

const cargarJson = <T,>(url: string): Promise<T> => {
  let promesa = cache.get(url);
  if (!promesa) {
    promesa = fetch(url).then((r) => {
      if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
      return r.json();
    });
    promesa.catch(() => cache.delete(url));
    cache.set(url, promesa);
  }
  return promesa as Promise<T>;
};

/** Elecciones válidas → malla con sus prerrequisitos → aprobadas y en curso coherentes. */
const normalizar = (datos: Datos, progreso: Progreso): Progreso => {
  const elecciones = normalizarElecciones(datos.catalogo, datos.plan, progreso.elecciones);
  const malla = mallaConElecciones(datos.malla, datos.catalogo, datos.plan, elecciones);
  return normalizarProgreso(malla, { ...progreso, elecciones });
};

const ramos = (n: number) => (n === 1 ? "1 ramo" : `${n} ramos`);

const lista = (nombres: string[]): string =>
  nombres.length <= 1 ? nombres.join("") : `${nombres.slice(0, -1).join(", ")} y ${nombres[nombres.length - 1]}`;

interface EstadoAviso {
  id: number;
  plan: PlanId;
  texto: string;
  duracion: number;
  deshacer?: Progreso;
}

const ID_TITULO_FICHA = "ficha-titulo";

// --- Página --------------------------------------------------------------------

export default function MallaPageClient() {
  const [planId, setPlanId] = useState<PlanId | null>(null);
  const [datos, setDatos] = useState<Datos | null>(null);
  const [progreso, setProgreso] = useState<Progreso>(PROGRESO_VACIO);
  const [error, setError] = useState<string | null>(null);
  const [seleccion, setSeleccion] = useState<string | null>(null);
  const [enfoque, setEnfoque] = useState(0);
  const [modoMarcar, setModoMarcar] = useState(false);
  const [aviso, setAviso] = useState<EstadoAviso | null>(null);
  const [anuncio, setAnuncio] = useState("");
  const [abiertos, setAbiertos] = useState<Set<number>>(() => new Set());

  const esMovil = useMediaQuery("(max-width: 767px)");
  const conHoja = useMediaQuery("(max-width: 1023px)");
  const recorridoRef = useRef<HTMLDivElement>(null);
  const cargadoRef = useRef<PlanId | null>(null);
  const idAviso = useRef(0);

  // El plan elegido se lee después de montar: en el servidor no hay localStorage.
  useEffect(() => {
    let guardado: string | null = null;
    try {
      guardado = window.localStorage.getItem(CLAVE_PLAN);
    } catch {
      // sin almacenamiento
    }
    setPlanId(esPlanId(guardado) ? guardado : PLAN_POR_DEFECTO);
  }, []);

  useEffect(() => {
    if (!planId) return;
    try {
      window.localStorage.setItem(CLAVE_PLAN, planId);
    } catch {
      // sin almacenamiento
    }
    let vigente = true;
    const plan = PLANES[planId];
    setError(null);
    Promise.all([
      cargarJson<Malla>(plan.archivo),
      cargarJson<CatalogoOptativos>("/data/optativos.json").catch(() => CATALOGO_VACIO),
      cargarJson<Fichas>("/data/fichas.json").catch(() => FICHAS_VACIAS),
    ])
      .then(([malla, catalogo, fichas]) => {
        if (!vigente) return;
        const nuevos: Datos = { plan: planId, malla, catalogo, fichas };
        setDatos(nuevos);
        setProgreso(normalizar(nuevos, cargarProgreso(plan.claveProgreso) ?? PROGRESO_VACIO));
        setSeleccion(null);
        setAviso(null);
      })
      .catch(() => {
        if (vigente) setError("No se pudo cargar la malla. Revisa tu conexión y vuelve a cargar la página.");
      });
    return () => {
      vigente = false;
    };
  }, [planId]);

  useEffect(() => {
    if (datos) guardarProgreso(PLANES[datos.plan].claveProgreso, progreso);
  }, [datos, progreso]);

  // --- Derivados ---------------------------------------------------------------

  const mallaEfectiva = useMemo(
    () => (datos ? mallaConElecciones(datos.malla, datos.catalogo, datos.plan, progreso.elecciones) : null),
    [datos, progreso.elecciones]
  );

  const ctx = useMemo<Contexto | null>(
    () =>
      datos && mallaEfectiva
        ? {
            plan: PLANES[datos.plan],
            malla: mallaEfectiva,
            catalogo: datos.catalogo,
            fichas: datos.fichas,
            progreso,
            aprobadas: new Set(progreso.aprobadas),
            enCurso: new Set(progreso.enCurso),
          }
        : null,
    [datos, mallaEfectiva, progreso]
  );

  const columnas = useMemo(() => (ctx ? construirColumnas(ctx, seleccion) : []), [ctx, seleccion]);
  const ramo = useMemo(() => (ctx && seleccion ? construirRamo(ctx, seleccion) : null), [ctx, seleccion]);

  const cifras = useMemo(() => {
    if (!ctx) return null;
    const todas = todasLasAsignaturas(ctx.malla);
    const { aprobados, total } = contarAvance(todas, ctx.aprobadas, ctx.plan.alternativas);
    const enCurso = todas.filter((a) => ctx.enCurso.has(a.codigo));
    const conCreditos = enCurso.every((a) => a.creditos != null);
    return {
      aprobados,
      total,
      enCurso: enCurso.length,
      creditosEnCurso: conCreditos ? enCurso.reduce((s, a) => s + (a.creditos ?? 0), 0) : null,
    };
  }, [ctx]);

  const actual = useMemo(() => (ctx ? semestreActual(ctx) : 1), [ctx]);

  const resumenInicio = useMemo<ResumenInicio | null>(() => {
    if (!ctx) return null;
    const semestres = columnas.filter((c): c is Extract<VistaColumna, { tipo: "semestre" }> => c.tipo === "semestre");
    const estaciones = semestres.flatMap((s) => s.estaciones);
    const hito = columnas.find((c) => c.tipo === "hito" && c.aprobados < c.total);
    return {
      semestreActual: semestres.find((s) => s.actual)?.romano ?? "I",
      disponibles: estaciones.filter((e) => e.estado === "disponible").length,
      proximoHito:
        hito && hito.tipo === "hito" ? { nombre: hito.nombre, grado: hito.grado, faltan: hito.total - hito.aprobados } : null,
      optativosPorElegir: estaciones
        .filter((e) => e.metaAccion)
        .map((e) => ({ codigo: e.codigo, nombre: e.nombre })),
    };
  }, [ctx, columnas]);

  // --- Navegación ----------------------------------------------------------------

  const irAColumna = useCallback(
    (selector: string, numero?: number) => {
      if (esMovil) {
        if (numero != null) setAbiertos((prev) => new Set(prev).add(numero));
        requestAnimationFrame(() => {
          const destino = numero != null ? document.getElementById(`v-sem-${numero}`) : document.querySelector(selector);
          destino?.scrollIntoView({ block: "start", behavior: comportamientoScroll() });
        });
        return;
      }
      const cont = recorridoRef.current;
      const el = cont?.querySelector<HTMLElement>(selector);
      if (cont && el) cont.scrollTo({ left: el.offsetLeft - 16, behavior: comportamientoScroll() });
    },
    [esMovil]
  );

  const irASemestre = useCallback((n: number) => irAColumna(`[data-semestre="${n}"]`, n), [irAColumna]);

  // Recién cargado un plan: abrir y mostrar el semestre en que va la persona.
  useEffect(() => {
    if (!ctx || !datos || cargadoRef.current === datos.plan) return;
    cargadoRef.current = datos.plan;
    setAbiertos(new Set([actual]));
    if (!esMovil) requestAnimationFrame(() => irAColumna(`[data-semestre="${actual}"]`));
  }, [ctx, datos, actual, esMovil, irAColumna]);

  /** Abre la ficha de otro ramo desde un enlace y lo muestra en el mapa. */
  const irARamo = useCallback(
    (codigo: string) => {
      setSeleccion(codigo);
      setEnfoque((n) => n + 1);
      if (!mallaEfectiva) return;
      const sem = indice(mallaEfectiva).get(codigo)?.semestre;
      if (esMovil) {
        if (sem != null) setAbiertos((prev) => new Set(prev).add(sem));
        return;
      }
      requestAnimationFrame(() =>
        document
          .querySelector(`[data-codigo="${codigo}"]`)
          ?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: comportamientoScroll() })
      );
    },
    [esMovil, mallaEfectiva]
  );

  // --- Cambios de progreso ---------------------------------------------------------

  const avisar = useCallback(
    (texto: string, opciones: { deshacer?: Progreso; duracion?: number } = {}) => {
      if (!datos) return;
      idAviso.current += 1;
      setAviso({ id: idAviso.current, plan: datos.plan, texto, duracion: opciones.duracion ?? 6000, deshacer: opciones.deshacer });
      setAnuncio(texto);
    },
    [datos]
  );

  const cerrarAviso = useCallback(() => setAviso(null), []);

  const deshacer = () => {
    if (!aviso?.deshacer || !datos || aviso.plan !== datos.plan) return;
    setProgreso(normalizar(datos, aviso.deshacer));
    setAviso(null);
    setAnuncio("Cambio deshecho.");
  };

  const nombreDe = (codigo: string): string => {
    if (!ctx) return codigo;
    const asig = indice(ctx.malla).get(codigo)?.asig;
    return asig ? nombreVisible(ctx, asig) : codigo;
  };

  const aprobar = (codigo: string) => {
    if (!datos || !ctx) return;
    const nuevo = normalizar(datos, {
      ...progreso,
      aprobadas: [...progreso.aprobadas, codigo],
      enCurso: progreso.enCurso.filter((c) => c !== codigo),
    });
    const aprobadas = new Set(nuevo.aprobadas);
    const enCurso = new Set(nuevo.enCurso);
    const desbloqueados = getDependientesDirectos(codigo, ctx.malla).filter((c) => {
      const asig = indice(ctx.malla).get(c)?.asig;
      return asig && estadoDe(asig, aprobadas, enCurso) === "disponible";
    });
    setProgreso(nuevo);
    setAnuncio(
      `${nombreDe(codigo)}: aprobado.` +
        (desbloqueados.length ? ` Se desbloquea${desbloqueados.length > 1 ? "n" : ""} ${lista(desbloqueados.map(nombreDe))}.` : "")
    );
  };

  const desaprobar = (codigo: string) => {
    if (!datos || !ctx) return;
    const dependientes = new Set(getDependientes(codigo, ctx.malla));
    const afectados = [...dependientes].filter((c) => ctx.aprobadas.has(c) || ctx.enCurso.has(c));
    const anterior = progreso;
    setProgreso(
      normalizar(datos, {
        ...progreso,
        aprobadas: progreso.aprobadas.filter((c) => c !== codigo && !dependientes.has(c)),
        enCurso: progreso.enCurso.filter((c) => !dependientes.has(c)),
      })
    );
    avisar(
      afectados.length
        ? `Quitaste ${nombreDe(codigo)} y ${ramos(afectados.length)} que dependía${afectados.length > 1 ? "n" : ""} de él.`
        : `Quitaste ${nombreDe(codigo)}.`,
      { deshacer: anterior }
    );
  };

  const alternarEnCurso = (codigo: string) => {
    if (!datos) return;
    const estaba = progreso.enCurso.includes(codigo);
    setProgreso(
      normalizar(datos, {
        ...progreso,
        enCurso: estaba ? progreso.enCurso.filter((c) => c !== codigo) : [...progreso.enCurso, codigo],
      })
    );
    setAnuncio(`${nombreDe(codigo)}: ${estaba ? "ya no está en curso" : "en curso"}.`);
  };

  const accionSemestre = (numero: number, accion: "aprobar" | "quitar") => {
    if (!datos || !ctx) return;
    const sem = todosLosSemestres(ctx.malla).find((s) => s.semestre === numero);
    if (!sem) return;
    const codigos = sem.asignaturas.map((a) => a.codigo);
    const etiqueta = romano(numero);

    if (accion === "aprobar") {
      // De cada grupo de alternativas (memoria o artículo) se aprueba solo una.
      const porAprobar = codigos.filter((c) => {
        const grupo = ctx.plan.alternativas.find((g) => g.includes(c));
        if (!grupo) return true;
        if (grupo.some((g) => ctx.aprobadas.has(g))) return ctx.aprobadas.has(c);
        return grupo.find((g) => codigos.includes(g)) === c;
      });
      setProgreso(
        normalizar(datos, {
          ...progreso,
          aprobadas: [...new Set([...progreso.aprobadas, ...porAprobar])],
          enCurso: progreso.enCurso.filter((c) => !porAprobar.includes(c)),
        })
      );
      setAnuncio(`Semestre ${etiqueta} aprobado.`);
      return;
    }

    const quitar = new Set(codigos.flatMap((c) => [c, ...getDependientes(c, ctx.malla)]));
    const afectados = [...quitar].filter((c) => !codigos.includes(c) && (ctx.aprobadas.has(c) || ctx.enCurso.has(c)));
    const anterior = progreso;
    setProgreso(
      normalizar(datos, {
        ...progreso,
        aprobadas: progreso.aprobadas.filter((c) => !quitar.has(c)),
        enCurso: progreso.enCurso.filter((c) => !quitar.has(c)),
      })
    );
    avisar(
      `Quitaste el semestre ${etiqueta}` + (afectados.length ? ` y ${ramos(afectados.length)} que dependían de él.` : "."),
      { deshacer: anterior }
    );
  };

  const elegir = (codigo: string, valor: string | null, silencioso = false) => {
    if (!datos) return;
    const elecciones = { ...progreso.elecciones };
    if (valor) elecciones[codigo] = valor;
    else delete elecciones[codigo];
    const nuevo = normalizar(datos, { ...progreso, elecciones });
    const perdidos = progreso.enCurso.filter((c) => !nuevo.enCurso.includes(c));
    const anterior = progreso;
    setProgreso(nuevo);
    if (perdidos.length) {
      avisar(`${lista(perdidos.map(nombreDe))} dejó de estar en curso: el ramo elegido tiene requisitos pendientes.`, {
        deshacer: anterior,
      });
    } else if (!silencioso) {
      const cupo = indice(datos.malla).get(codigo)?.asig.nombre ?? codigo;
      const elegido = eleccionDe(datos.catalogo, datos.plan, codigo, nuevo.elecciones)?.nombre;
      setAnuncio(elegido ? `${cupo}: elegiste ${elegido}.` : `${cupo}: sin elegir.`);
    }
  };

  const reiniciar = () => {
    if (!datos) return;
    if (progreso.aprobadas.length === 0 && progreso.enCurso.length === 0 && Object.keys(progreso.elecciones).length === 0)
      return;
    const anterior = progreso;
    setProgreso(PROGRESO_VACIO);
    setSeleccion(null);
    avisar(`Borraste tu avance del ${PLANES[datos.plan].nombre.toLowerCase()}.`, { deshacer: anterior, duracion: 10000 });
  };

  const seleccionar = (codigo: string) => {
    if (modoMarcar && ctx) {
      const asig = indice(ctx.malla).get(codigo)?.asig;
      const estado = asig ? estadoDe(asig, ctx.aprobadas, ctx.enCurso) : null;
      if (estado === "aprobada") return desaprobar(codigo);
      if (estado === "disponible" || estado === "en-curso") return aprobar(codigo);
      // Bloqueado: se abre la ficha para mostrar qué falta.
    }
    setSeleccion((prev) => (prev === codigo ? null : codigo));
  };

  const cambiarPlan = (id: PlanId) => {
    if (id === planId) return;
    setPlanId(id);
    setSeleccion(null);
    setAviso(null);
  };

  useEffect(() => {
    if (!seleccion) return;
    const alPulsar = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") setSeleccion(null);
    };
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, [seleccion]);

  // --- Render --------------------------------------------------------------------

  if (error) {
    return (
      <div className={styles.app}>
        <p className={styles.cargando} role="alert">
          {error}
        </p>
      </div>
    );
  }

  if (!datos || !ctx || !cifras || !resumenInicio) {
    return (
      <div className={styles.app}>
        <p className={styles.cargando}>Cargando la malla…</p>
      </div>
    );
  }

  const plan = PLANES[datos.plan];
  const ficha = ramo && (
    <FichaRamo
      ramo={ramo}
      borrador={plan.borrador}
      enfoque={enfoque}
      idTitulo={ID_TITULO_FICHA}
      onAprobar={aprobar}
      onDesaprobar={desaprobar}
      onEnCurso={alternarEnCurso}
      onElegir={elegir}
      onIrARamo={irARamo}
    />
  );
  const notas = [
    plan.borrador &&
      "Plan 2027 en borrador: la universidad aún no publica créditos ni prerrequisitos, así que todos los ramos aparecen disponibles.",
    datos.catalogo.ejemplo && "Los optativos y las descripciones son ejemplos mientras llegan los datos oficiales.",
  ].filter(Boolean);
  const romanoActual = resumenInicio.semestreActual;

  return (
    <div className={styles.app}>
      <BarraSuperior
        planId={datos.plan}
        aprobados={cifras.aprobados}
        total={cifras.total}
        enCurso={cifras.enCurso}
        creditosEnCurso={cifras.creditosEnCurso}
        modoMarcar={modoMarcar}
        onPlan={cambiarPlan}
        onModoMarcar={(activo) => {
          setModoMarcar(activo);
          setAnuncio(activo ? "Modo marcar activado: un toque aprueba o quita el ramo." : "Modo marcar desactivado.");
        }}
        onReiniciar={reiniciar}
      />
      {notas.length > 0 && <p className={styles.notaPlan}>{notas.join(" ")}</p>}

      {esMovil ? (
        <>
          <TramoGeneral columnas={columnas} compacto />
          <Leyenda modoMarcar={modoMarcar} plegable />
        </>
      ) : (
        <TramoGeneral
          columnas={columnas}
          onIr={(col) =>
            col.tipo === "semestre" ? irASemestre(col.numero) : irAColumna(`[data-hito="${col.clave}"]`)
          }
        />
      )}

      <main className={`${styles.cuerpo} ${conHoja ? styles.cuerpoSinPanel : ""}`}>
        <div className={styles.mapa}>
          {esMovil ? (
            <RecorridoVertical
              columnas={columnas}
              abiertos={abiertos}
              onAlternar={(n) =>
                setAbiertos((prev) => {
                  const sig = new Set(prev);
                  if (sig.has(n)) sig.delete(n);
                  else sig.add(n);
                  return sig;
                })
              }
              onSeleccionar={seleccionar}
              onAccionSemestre={accionSemestre}
            />
          ) : (
            <>
              <Recorrido
                ref={recorridoRef}
                columnas={columnas}
                onSeleccionar={seleccionar}
                onAccionSemestre={accionSemestre}
              />
              <Leyenda modoMarcar={modoMarcar} />
            </>
          )}
        </div>

        {!conHoja && (
          <aside className={styles.panel} aria-label={ramo ? "Ficha del ramo" : "Resumen"}>
            {ficha ?? <PanelInicio resumen={resumenInicio} onIrARamo={irARamo} />}
          </aside>
        )}
      </main>

      {conHoja && ficha && (
        <Hoja modal={esMovil} idTitulo={ID_TITULO_FICHA} onCerrar={() => setSeleccion(null)}>
          {ficha}
        </Hoja>
      )}

      {esMovil && (
        <div className={styles.barraInferior}>
          <span>
            <b>{cifras.enCurso}</b> en curso
            {cifras.creditosEnCurso != null && cifras.enCurso > 0 && <> · {cifras.creditosEnCurso} SCT</>}
          </span>
          <button type="button" className={styles.botonPrimario} onClick={() => irASemestre(actual)}>
            Ir al semestre {romanoActual}
          </button>
        </div>
      )}

      {aviso && (
        <Aviso
          key={aviso.id}
          texto={aviso.texto}
          duracion={aviso.duracion}
          onDeshacer={aviso.deshacer ? deshacer : undefined}
          onCerrar={cerrarAviso}
        />
      )}

      <div className="sr-only" aria-live="polite">
        {anuncio}
      </div>
    </div>
  );
}
