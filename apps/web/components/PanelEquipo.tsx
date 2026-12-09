"use client";

import type { ReactNode } from "react";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import { useEquipo } from "../context/equipo";
import type { HeroeCatalogo, MisionCatalogo } from "../lib/catalogoTipos";
import { EquipoForm } from "./EquipoForm";

type Props = {
  heroes: HeroeCatalogo[];
  mision: MisionCatalogo;
  misionId: number;
  briefing: ReactNode;
};

export function PanelEquipo({ heroes, mision, misionId, briefing }: Props) {
  const { ids, despachar } = useEquipo();
  const indiceHeroes = new Map(heroes.map((heroe) => [heroe.id, heroe]));
  const equipo = ids
    .map((id) => indiceHeroes.get(id))
    .filter((heroe): heroe is HeroeCatalogo => heroe !== undefined);
  const resumen = resumirEquipo(equipo);
  const rolesFaltantes = mision.rolesRequeridos.filter(
    (rol) => !resumen.roles.includes(rol),
  );
  const porcentajePresupuesto = mision.presupuesto
    ? Math.min(100, (resumen.coste / mision.presupuesto) * 100)
    : 0;
  const porcentajePotencia = mision.objetivo
    ? Math.min(100, (resumen.potencia / mision.objetivo) * 100)
    : 0;

  return (
    <aside className="panel-equipo" aria-labelledby="titulo-equipo">
      <div className="planificador-cabecera">
        <p className="kicker">Planificador de misión</p>
        <span className="estado-planificador">En preparación</span>
      </div>

      <section className="panel-requisitos" id="requisitos-mision">
        <h2 id="titulo-equipo">{mision.nombre}</h2>
        <p>{mision.descripcion ?? "Recluta tus unidades. Equilibra los roles. Prepara la operación."}</p>
        <a href="#briefing-remoto">Ver requisitos de esta misión ↗</a>
        <div className="resumen-requisitos">
          <strong>2–4 héroes <span>·</span> Máx. {mision.presupuesto} cr. <span>·</span> Mín. {mision.objetivo} pts</strong>
          <span>Roles: {mision.rolesRequeridos.join(" + ")}</span>
        </div>
        <div className="datos-mision">
          <div><span>Riesgo</span><strong>{mision.riesgo ?? "Moderado"}</strong></div>
          <div><span>Objetivo</span><strong>{mision.objetivo} pts</strong></div>
        </div>
        <details className="briefing-remoto" id="briefing-remoto">
          <summary>Briefing de la misión</summary>
          {briefing}
        </details>
      </section>

      <div className="formacion-panel-titulo">
        <h3>Tu formación <span>{equipo.length}/4</span></h3>
        <button type="button" className="boton-vaciar" onClick={() => despachar({ tipo: "vaciar" })} disabled={!equipo.length}>
          Vaciar
        </button>
      </div>

      <ol className="puestos-equipo" aria-label="Integrantes seleccionados">
        {[0, 1, 2, 3].map((puesto) => {
          const heroe = equipo[puesto];
          return (
            <li className={heroe ? "puesto-equipo ocupado" : "puesto-equipo"} key={puesto}>
              {heroe ? (
                <>
                  <span className="puesto-datos"><strong>{heroe.nombre}</strong><small>{heroe.rol} · {heroe.coste} créditos</small></span>
                  <button
                    className="boton-icono"
                    type="button"
                    onClick={() => despachar({ tipo: "retirar", id: heroe.id })}
                    aria-label={`Retirar a ${heroe.nombre}`}
                  >×</button>
                </>
              ) : (
                <><span className="puesto-mas" aria-hidden="true">+</span><span className="puesto-vacio">Recluta un agente</span></>
              )}
            </li>
          );
        })}
      </ol>

      <div className="metricas-equipo">
        <div className="metrica-equipo">
          <div><span>Presupuesto</span><strong>{resumen.coste} <small>/ {mision.presupuesto} cr.</small></strong></div>
          <span className="barra-equipo"><span className={resumen.coste > mision.presupuesto ? "excedida" : ""} style={{ width: `${porcentajePresupuesto}%` }} /></span>
        </div>
        <div className="metrica-equipo">
          <div><span>Potencia del equipo</span><strong>{resumen.potencia} <small>/ {mision.objetivo}</small></strong></div>
          <span className="barra-equipo"><span style={{ width: `${porcentajePotencia}%` }} /></span>
        </div>
      </div>

      <ul className="lista-requisitos-equipo" aria-label="Condiciones de formación">
        <li className={equipo.length >= 2 ? "cumplido" : "pendiente-requisito"}>
          <span aria-hidden="true">{equipo.length >= 2 ? "✓" : "○"}</span>{equipo.length} de 4 plazas · mínimo 2
        </li>
        <li className={resumen.coste <= mision.presupuesto ? "cumplido" : "pendiente-requisito"}>
          <span aria-hidden="true">{resumen.coste <= mision.presupuesto ? "✓" : "○"}</span>{Math.max(0, mision.presupuesto - resumen.coste)} créditos disponibles
        </li>
        <li className={resumen.potencia >= mision.objetivo ? "cumplido" : "pendiente-requisito"}>
          <span aria-hidden="true">{resumen.potencia >= mision.objetivo ? "✓" : "○"}</span>{resumen.potencia >= mision.objetivo ? "Potencia mínima cubierta" : `Faltan ${mision.objetivo - resumen.potencia} puntos de potencia`}
        </li>
        {mision.rolesRequeridos.map((rol) => {
          const cubierto = resumen.roles.includes(rol);
          return <li className={cubierto ? "cumplido" : "pendiente-requisito"} key={rol}><span aria-hidden="true">{cubierto ? "✓" : "○"}</span>{rol}</li>;
        })}
      </ul>

      <div className="despliegue-equipo">
        <p className="kicker">Preparando el despliegue</p>
        <p>Completa los requisitos o solicita una propuesta que conserve tantos héroes como sea posible.</p>
        <details className="guardar-equipo">
          <summary className="boton-primario">Buscar ajustes para mi equipo <span aria-hidden="true">↗</span></summary>
          <EquipoForm heroes={heroes} integrantesIniciales={ids} misionId={misionId} />
        </details>
        <small>Laboratorio interactivo · La formación permanece en esta sesión.</small>
      </div>
    </aside>
  );
}
