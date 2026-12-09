import { useEffect, useState } from "react";
import {
  mediaEstadisticas,
  resumirEquipo,
} from "../../../packages/dominio/resumir";
import { sumarCreditos } from "../../../packages/dominio/reclutar";
import type { Heroe } from "../../../packages/dominio/tipos";
import { Catalogo } from "./Catalogo";
import { PresupuestoSignals } from "./PresupuestoSignals";
import { EquipoProveedor, useEquipo } from "./EquipoContext";

export function App() {
  return (
    <EquipoProveedor>
      <ContenidoApp />
    </EquipoProveedor>
  );
}

function ContenidoApp() {
  const { ids, despachar } = useEquipo();
  const [heroes, setHeroes] = useState<Heroe[]>([]);
  const [mostrarCatalogo, setMostrarCatalogo] = useState(true);
  const [briefing, setBriefing] = useState<{
    nombre: string;
    presupuesto: number;
  } | null>(null);
  const [mediaWasm, setMediaWasm] = useState<
    (fuerza: number, inteligencia: number, velocidad: number) => number
  >(() => mediaEstadisticas);
  const [estadoWasm, setEstadoWasm] = useState("Cargando WebAssembly…");
  useEffect(() => {
    let activo = true;
    WebAssembly.instantiateStreaming(fetch("/potencia.wasm"))
      .then(({ instance }) => {
        const wasm = instance.exports.media as (
          fuerza: number,
          inteligencia: number,
          velocidad: number,
        ) => number;
        if (activo) {
          setMediaWasm(() => wasm);
          setEstadoWasm("WebAssembly activo");
        }
      })
      .catch(() => {
        if (activo) {
          setMediaWasm(() => mediaEstadisticas);
          setEstadoWasm("WebAssembly no disponible; usando JavaScript");
        }
      });
    return () => {
      activo = false;
    };
  }, []);
  const fixtureInvalido =
    import.meta.env.DEV &&
    new URLSearchParams(window.location.search).get("fixture") === "invalido";
  const catalogoUrl = fixtureInvalido
    ? "/fixtures/catalogo-invalido.json"
    : `${import.meta.env.VITE_API_URL}/catalogo`;
  const equipo = ids
    .map((id) => heroes.find((heroe) => heroe.id === id))
    .filter((heroe): heroe is Heroe => heroe !== undefined);
  const resumen = resumirEquipo(equipo, mediaWasm);

  const cargarBriefing = async () => {
    const { etiquetaMision } =
      await import("../../../packages/dominio/etiqueta");
    setBriefing(etiquetaMision({ nombre: "", presupuesto: 0 }));
  };

  return (
    <main>
      <header>
        <p>RETO 04 / MI LABORATORIO</p>
        <h1>NEXO</h1>
        <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>
      </header>
      <button onClick={cargarBriefing}>Cargar ejemplo de misión</button>
      <PresupuestoSignals />
      <p role="status">{estadoWasm}</p>
      {briefing && (
        <p role="status">
          Briefing: «{briefing?.nombre}» · {briefing?.presupuesto ?? 0} créditos
        </p>
      )}
      {equipo.length > 0 && (
        <section aria-label="Resumen del equipo">
          <p role="status">
            Equipo: {equipo.map((heroe) => heroe.nombre).join(", ")}
          </p>
          <p>
            Coste: {sumarCreditos(...equipo.map((heroe) => heroe.coste))}{" "}
            créditos · Potencia: {resumen.potencia} · Roles:{" "}
            {resumen.roles.join(", ")}
          </p>
          <button onClick={() => despachar({ tipo: "vaciar" })}>
            Vaciar equipo
          </button>
        </section>
      )}
      <button onClick={() => setMostrarCatalogo((mostrar) => !mostrar)}>
        {mostrarCatalogo ? "Ocultar catálogo" : "Mostrar catálogo"}
      </button>
      {mostrarCatalogo && (
        <Catalogo url={catalogoUrl} onHeroesLoaded={setHeroes} />
      )}
    </main>
  );
}
