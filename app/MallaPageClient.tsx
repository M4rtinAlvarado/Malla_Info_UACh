'use client';
import React, { useState, useEffect, useMemo } from "react";
import MallaGrid from "../components/MallaGrid";
import {
  type Asignatura,
  type Malla,
  cargarProgreso,
  getDependientes,
  guardarProgreso,
  normalizarProgreso,
  todasLasAsignaturas,
} from "../lib/malla";

// Clave de localStorage. Cuando haya varios planes, usar una clave por plan.
const CLAVE_PROGRESO = "malla-info-uach:progreso:plan-anterior";

export default function MallaPageClient() {
  const [malla, setMalla] = useState<Malla | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [aprobadas, setAprobadas] = useState<string[]>([]);
  const [enCurso, setEnCurso] = useState<string[]>([]);
  // Evita sobrescribir lo guardado con el estado vacío inicial antes de leerlo.
  const [progresoCargado, setProgresoCargado] = useState(false);

  useEffect(() => {
    fetch("/data/malla.json")
      .then((res) => {
        if (!res.ok) throw new Error("No se pudo cargar la malla curricular");
        return res.json();
      })
      .then((data: Malla) => {
        setMalla(data);
        const guardado = cargarProgreso(CLAVE_PROGRESO);
        if (guardado) {
          const progreso = normalizarProgreso(data, guardado);
          setAprobadas(progreso.aprobadas);
          setEnCurso(progreso.enCurso);
        }
        setProgresoCargado(true);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!progresoCargado) return;
    guardarProgreso(CLAVE_PROGRESO, { aprobadas, enCurso });
  }, [aprobadas, enCurso, progresoCargado]);

  // Quita de aprobadas y de en curso los códigos dados y todo lo que dependa de ellos.
  const desmarcarEnCascada = (codigos: string[]) => {
    if (!malla) return;
    const quitar = new Set<string>();
    for (const codigo of codigos) {
      quitar.add(codigo);
      getDependientes(codigo, malla).forEach((dep) => quitar.add(dep));
    }
    setAprobadas(aprobadas.filter((c) => !quitar.has(c)));
    setEnCurso(enCurso.filter((c) => !quitar.has(c)));
  };

  // Una asignatura está desbloqueada si todos sus prerrequisitos están aprobados
  const isDesbloqueada = (asig: Asignatura) =>
    asig.prerrequisitos.every((pr) => aprobadas.includes(pr));

  // Click: aprobar, desaprobar (en cascada) o quitar de "en curso"
  const handleAsignaturaClick = (asig: Asignatura) => {
    if (aprobadas.includes(asig.codigo)) {
      desmarcarEnCascada([asig.codigo]);
      return;
    }
    if (enCurso.includes(asig.codigo)) {
      setEnCurso(enCurso.filter((c) => c !== asig.codigo));
      return;
    }
    if (isDesbloqueada(asig)) {
      setAprobadas([...aprobadas, asig.codigo]);
    }
  };

  // Botón del semestre: aprueba todas las desbloqueadas o, si ya lo estaban, las desmarca
  const handleTacharSemestre = (asignaturas: Asignatura[]) => {
    const codigos = asignaturas.filter(isDesbloqueada).map((a) => a.codigo);
    const todasAprobadas = codigos.every((codigo) => aprobadas.includes(codigo));
    if (todasAprobadas) {
      desmarcarEnCascada(codigos);
    } else {
      setAprobadas([...aprobadas, ...codigos.filter((codigo) => !aprobadas.includes(codigo))]);
      // Lo que se aprueba deja de estar "en curso"
      setEnCurso(enCurso.filter((c) => !codigos.includes(c)));
    }
  };

  // Click derecho / pulsación larga: marcar o desmarcar "en curso"
  const handleAsignaturaCursoClick = (asig: Asignatura) => {
    if (aprobadas.includes(asig.codigo)) return;
    if (enCurso.includes(asig.codigo)) {
      setEnCurso(enCurso.filter((c) => c !== asig.codigo));
    } else {
      setEnCurso([...enCurso, asig.codigo]);
    }
  };

  const creditosEnCurso = useMemo(
    () =>
      malla
        ? todasLasAsignaturas(malla)
            .filter((asig) => enCurso.includes(asig.codigo))
            .reduce((acc, asig) => acc + (asig.creditos || 0), 0)
        : 0,
    [malla, enCurso]
  );

  if (loading) return <div>Cargando malla curricular...</div>;
  if (error) return <div style={{ color: "red" }}>Error: {error}</div>;
  if (!malla) return null;

  return (
    <div style={{ padding: 0 }}>
      <MallaGrid
        malla={malla}
        onAsignaturaClick={handleAsignaturaClick}
        aprobadas={aprobadas}
        isDesbloqueada={isDesbloqueada}
        onTacharSemestre={handleTacharSemestre}
        enCurso={enCurso}
        onAsignaturaCursoClick={handleAsignaturaCursoClick}
        creditosEnCurso={creditosEnCurso}
      />
    </div>
  );
}
