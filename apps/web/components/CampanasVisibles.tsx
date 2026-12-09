"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSesion } from "../context/sesion";
import type { MisionCatalogo } from "../lib/catalogoTipos";
import { listarMisiones } from "../lib/servicios";

type Resultado = {
  token: string;
  intento: number;
  misiones: MisionCatalogo[];
  error: string;
};

export function CampanasVisibles({
  misionesPublicas,
  lugares,
}: {
  misionesPublicas: MisionCatalogo[];
  lugares: { id: number; nombre: string }[];
}) {
  const { sesion } = useSesion();
  const esCoordinador = sesion?.usuario.rol === "coordinador";
  const token = esCoordinador ? sesion.token : "";
  const [intento, setIntento] = useState(0);
  const [resultado, setResultado] = useState<Resultado | null>(null);

  useEffect(() => {
    if (!token) return;

    let vigente = true;
    const idsPublicos = new Set(misionesPublicas.map((mision) => mision.id));

    listarMisiones(token)
      .then((misiones) => {
        if (vigente) {
          setResultado({
            token,
            intento,
            misiones: misiones.filter((mision) => !idsPublicos.has(mision.id)),
            error: "",
          });
        }
      })
      .catch((causa: unknown) => {
        if (vigente) {
          setResultado({
            token,
            intento,
            misiones: [],
            error: causa instanceof Error ? causa.message : String(causa),
          });
        }
      });

    return () => {
      vigente = false;
    };
  }, [token, intento, misionesPublicas]);

  const resultadoActual =
    resultado?.token === token && resultado.intento === intento
      ? resultado
      : null;
  const cargando = esCoordinador && resultadoActual === null;
  const misiones = esCoordinador
    ? resultadoActual?.misiones ?? []
    : misionesPublicas;
  const error = esCoordinador ? resultadoActual?.error ?? "" : "";
  const nombresLugares = new Map(lugares.map((lugar) => [lugar.id, lugar.nombre]));

  if (cargando) return <p role="status">Cargando tus misiones…</p>;
  if (error) {
    return (
      <div role="alert">
        <p>{error}</p>
        <button type="button" onClick={() => setIntento((actual) => actual + 1)}>
          Reintentar
        </button>
      </div>
    );
  }

  if (esCoordinador && misiones.length === 0) {
    return <p>Aún no has publicado misiones.</p>;
  }

  return (
    <div className="misiones-grid">
      {misiones.map((mision, indice) => {
        return (
          <Link
            className={`mision-card mision-card-${(indice % 3) + 1}`}
            href={`/formacion/${mision.id}`}
            key={mision.id}
          >
            <div className="mision-card-imagen" aria-hidden="true">
              <span className="mision-riesgo">{mision.riesgo ?? "Riesgo no definido"}</span>
            </div>
            <div className="mision-card-cuerpo">
              <p className="mision-numero">OPERACIÓN {String(indice + 1).padStart(2, "0")}</p>
              <h3>{mision.nombre}</h3>
              <p className="mision-objetivo">
                {mision.descripcion ?? `Operación en ${nombresLugares.get(mision.lugarId) ?? "Ciudad Nexo"}. Prepara a tu equipo para cumplir el objetivo.`}
              </p>
              <div className="mision-card-metricas" aria-label="Requisitos de misión">
                <div><strong>2–4</strong><span>héroes</span></div>
                <div><strong>{mision.presupuesto}</strong><span>créditos máx.</span></div>
                <div><strong>{mision.objetivo}</strong><span>potencia mín.</span></div>
              </div>
              <div className="mision-card-roles">
                <span>Necesitas</span>
                <div>{mision.rolesRequeridos.map((rol) => <span className="mision-rol" key={rol}>{rol}</span>)}</div>
              </div>
              <span className="mision-card-enlace">
                Ver briefing y requisitos <span aria-hidden="true">↗</span>
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
