"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { HeroeCatalogo } from "../lib/catalogoTipos";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { serializarFiltros } from "../../../packages/dominio/filtros";

export function FiltrosCatalogo({
  heroes,
  presupuesto,
}: {
  heroes: HeroeCatalogo[];
  presupuesto?: number;
}) {
  const parametros = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [nombre, setNombre] = useState(parametros.get("nombre") ?? "");
  const [rol, setRol] = useState(parametros.get("rol") ?? "");
  const [orden, setOrden] = useState("nombre");
  const [dentroPresupuesto, setDentroPresupuesto] = useState(false);
  const roles = [...new Set(heroes.map((heroe) => heroe.rol))];
  const filtrados = useMemo(() => {
    const texto = nombre.trim().toLocaleLowerCase();
    const resultado = heroes.filter(
      (heroe) =>
        (heroe.nombre.toLocaleLowerCase().includes(texto) ||
          heroe.poder?.toLocaleLowerCase().includes(texto)) &&
        (!rol || heroe.rol === rol) &&
        (!dentroPresupuesto || presupuesto === undefined || heroe.coste <= presupuesto),
    );
    return resultado.sort((a, b) => {
      if (orden === "coste") return a.coste - b.coste;
      if (orden === "potencia") {
        const potenciaA = a.fuerza + a.inteligencia + a.velocidad;
        const potenciaB = b.fuerza + b.inteligencia + b.velocidad;
        return potenciaB - potenciaA;
      }
      return a.nombre.localeCompare(b.nombre, "es");
    });
  }, [heroes, nombre, rol, orden, dentroPresupuesto, presupuesto]);

  function actualizar(nombreNuevo: string, rolNuevo: string) {
    setNombre(nombreNuevo);
    setRol(rolNuevo);
    const consulta = serializarFiltros(nombreNuevo, rolNuevo);
    router.replace(consulta ? `${pathname}?${consulta}` : pathname, {
      scroll: false,
    });
  }

  return (
    <section className="seccion-catalogo" id="arsenal" aria-labelledby="titulo-agentes">
      <div className="encabezado-catalogo">
        <div>
          <p className="kicker">02 / El escuadrón</p>
          <h2 id="titulo-agentes">Arsenal de héroes</h2>
        </div>
        <p>{filtrados.length} / {heroes.length} agentes</p>
      </div>
      <div className="filtros-catalogo" role="search">
        <label className="campo-formulario">
          Buscar agente
          <input
            type="search"
            value={nombre}
            onChange={(evento) => actualizar(evento.target.value, rol)}
            placeholder="Buscar por nombre o poder..."
          />
        </label>
        <label className="campo-formulario">
          Ordenar por
          <select value={orden} onChange={(evento) => setOrden(evento.target.value)}>
            <option value="nombre">Nombre A–Z</option>
            <option value="coste">Menor coste</option>
            <option value="potencia">Mayor potencia</option>
          </select>
        </label>
      </div>
      <div className="filtros-opciones">
        <div className="filtros-roles" role="group" aria-label="Filtrar por rol">
          <button className={!rol ? "filtro-rol activo" : "filtro-rol"} type="button" aria-pressed={!rol} onClick={() => actualizar(nombre, "")}>Todos</button>
          {roles.map((nombreRol) => (
            <button className={rol === nombreRol ? "filtro-rol activo" : "filtro-rol"} type="button" aria-pressed={rol === nombreRol} onClick={() => actualizar(nombre, nombreRol)} key={nombreRol}>{nombreRol}</button>
          ))}
        </div>
        <label className="filtro-presupuesto">
          <input type="checkbox" checked={dentroPresupuesto} onChange={(evento) => setDentroPresupuesto(evento.target.checked)} />
          Dentro del presupuesto
        </label>
      </div>
      {filtrados.length ? (
        <div className="catalogo-grid">
          {filtrados.map((heroe) => (
            <TarjetaHeroe heroe={heroe} key={heroe.id} />
          ))}
        </div>
      ) : (
        <p className="sin-resultados">No encontramos agentes con esos filtros.</p>
      )}
    </section>
  );
}
