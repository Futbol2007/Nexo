"use client";

import type { HeroeCatalogo } from "../lib/catalogoTipos";
import { useEquipo } from "../context/equipo";
import { useState } from "react";
import { ExpedienteHeroe } from "./ExpedienteHeroe";

export function PlazasEscuadron({
  heroes,
  riesgo,
}: {
  heroes: HeroeCatalogo[];
  riesgo: string;
}) {
  const { ids, despachar } = useEquipo();
  const [heroeActivo, setHeroeActivo] = useState<HeroeCatalogo | null>(null);
  const indiceHeroes = new Map(heroes.map((heroe) => [heroe.id, heroe]));

  return (
    <section className="cuartel-escuadron" aria-label="Plazas del escuadrón">
      <div className="cuartel-cabecera">
        <span>Cuartel de operaciones</span>
        <span>{ids.length}/4 unidades · {riesgo}</span>
      </div>
      <ol className="plazas-escuadron">
        {[0, 1, 2, 3].map((plaza) => {
          const id = ids[plaza];
          const heroe = id === undefined ? undefined : indiceHeroes.get(id);

          return (
            <li className="plaza-escuadron" key={plaza}>
              {heroe ? (
                <button
                  className="plaza-control plaza-ocupada"
                  type="button"
                  onClick={() => setHeroeActivo(heroe)}
                  aria-label={`Abrir expediente de ${heroe.nombre}, plaza ${plaza + 1}`}
                >
                  <span className="plaza-icono" aria-hidden="true">↗</span>
                  <strong>{heroe.nombre}</strong>
                  <small>{heroe.rol}</small>
                </button>
              ) : (
                <a className="plaza-control" href="#arsenal">
                  <span className="plaza-icono" aria-hidden="true">+</span>
                  <strong>Reclutar unidad</strong>
                  <small>Plaza {plaza + 1}</small>
                </a>
              )}
              <span className="plaza-pedestal" aria-hidden="true" />
            </li>
          );
        })}
      </ol>
      <ExpedienteHeroe
        heroe={heroeActivo}
        seleccionado={Boolean(heroeActivo && ids.includes(heroeActivo.id))}
        puedeReclutar={ids.length < 4}
        onCerrar={() => setHeroeActivo(null)}
        onReclutar={() => {
          if (!heroeActivo) return;
          despachar({ tipo: "añadir", id: heroeActivo.id });
          setHeroeActivo(null);
        }}
        onRetirar={() => {
          if (!heroeActivo) return;
          despachar({ tipo: "retirar", id: heroeActivo.id });
          setHeroeActivo(null);
        }}
      />
    </section>
  );
}
