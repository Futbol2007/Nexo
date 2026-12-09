"use client";

import { useEffect, useState } from "react";
import { consultarMision, type Mision } from "../lib/consultas";

export function MissionBriefing({ id }: { id: number }) {
  const [mision, setMision] = useState<Mision | null>(null);
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let vigente = true;
    consultarMision(id)
      .then((datos) => {
        if (vigente) setMision(datos);
      })
      .catch((causa: unknown) => {
        if (vigente)
          setError(causa instanceof Error ? causa.message : String(causa));
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });
    return () => {
      vigente = false;
    };
  }, [id, intento]);

  if (cargando) return <p role="status">Cargando misión…</p>;
  if (error)
    return (
      <div role="alert">
        <p>{error}</p>
        <button
          type="button"
          onClick={() => {
            setCargando(true);
            setError("");
            setIntento((n) => n + 1);
          }}
        >
          Reintentar
        </button>
      </div>
    );
  if (!mision) return <p role="status">No se encontró la misión.</p>;

  return (
    <section aria-labelledby="titulo-briefing">
      <h2 id="titulo-briefing">{mision.nombre}</h2>
      <p>Lugar: {mision.lugar.nombre}</p>
      <h3>Héroes requeridos</h3>
      {mision.heroes.length ? (
        <ul>
          {mision.heroes.map((heroe) => (
            <li key={heroe.id}>
              {heroe.nombre} · {heroe.rol}
            </li>
          ))}
        </ul>
      ) : (
        <p>La misión no requiere héroes específicos.</p>
      )}
    </section>
  );
}
