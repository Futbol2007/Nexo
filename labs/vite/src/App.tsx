import { useEffect, useState } from "react";
import {
  mediaEstadisticas,
  resumirEquipo,
} from "../../../packages/dominio/resumir";
import { sumarCreditos } from "../../../packages/dominio/reclutar";
import { normalizarIds } from "../../../packages/dominio/normalizarIds";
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
  const [seleccionImportada, setSeleccionImportada] = useState(
    '[2,"2",0,-3,1.5,true,2,9]',
  );
  const [resultadoImportacion, setResultadoImportacion] = useState("");
  const [errorImportacion, setErrorImportacion] = useState("");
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

  const importarSeleccion = () => {
    setErrorImportacion("");
    setResultadoImportacion("");
    try {
      const valor: unknown = JSON.parse(seleccionImportada);
      if (!Array.isArray(valor)) {
        setErrorImportacion("La selección importada debe ser un array JSON.");
        return;
      }

      const idsNormalizados = normalizarIds(valor);
      despachar({ tipo: "vaciar" });
      idsNormalizados.slice(0, 4).forEach((id) => {
        despachar({ tipo: "añadir", id });
      });
      setResultadoImportacion(
        `Importados: ${JSON.stringify(idsNormalizados.slice(0, 4))}. ` +
          `${valor.length - idsNormalizados.length} valores inválidos o repetidos descartados` +
          `${idsNormalizados.length > 4 ? "; se aplicó el máximo de 4" : ""}.`,
      );
    } catch {
      setErrorImportacion("El texto no contiene JSON válido.");
    }
  };

  return (
    <main>
      <header>
        <p className="kicker">RETO 04 / MI LABORATORIO</p>
        <h1>NEXO</h1>
        <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>
      </header>
      <button className="boton-primario" onClick={cargarBriefing}>
        Cargar ejemplo de misión
      </button>
      <PresupuestoSignals />
      <section
        className="superficie"
        aria-labelledby="titulo-importar-seleccion"
      >
        <h2 id="titulo-importar-seleccion">Importar selección</h2>
        <p>
          Normaliza una lista JSON importada. Los errores del formulario de
          equipo se muestran y validan aparte.
        </p>
        <label>
          IDs en formato JSON
          <textarea
            rows={2}
            value={seleccionImportada}
            onChange={(evento) => setSeleccionImportada(evento.target.value)}
          />
        </label>
        <button
          className="boton-primario"
          type="button"
          onClick={importarSeleccion}
        >
          Importar selección
        </button>
        {errorImportacion && <p role="alert">{errorImportacion}</p>}
        {resultadoImportacion && <p role="status">{resultadoImportacion}</p>}
      </section>
      <p role="status">{estadoWasm}</p>
      {briefing && (
        <p role="status">
          Briefing: «{briefing?.nombre}» · {briefing?.presupuesto ?? 0} créditos
        </p>
      )}
      {equipo.length > 0 && (
        <section className="superficie" aria-label="Resumen del equipo">
          <p role="status">
            Equipo: {equipo.map((heroe) => heroe.nombre).join(", ")}
          </p>
          <p>
            Coste: {sumarCreditos(...equipo.map((heroe) => heroe.coste))}{" "}
            créditos · Potencia: {resumen.potencia} · Roles:{" "}
            {resumen.roles.join(", ")}
          </p>
          <button
            className="boton-primario"
            onClick={() => despachar({ tipo: "vaciar" })}
          >
            Vaciar equipo
          </button>
        </section>
      )}
      <button
        className="boton-primario"
        onClick={() => setMostrarCatalogo((mostrar) => !mostrar)}
      >
        {mostrarCatalogo ? "Ocultar catálogo" : "Mostrar catálogo"}
      </button>
      {mostrarCatalogo && (
        <Catalogo url={catalogoUrl} onHeroesLoaded={setHeroes} />
      )}
    </main>
  );
}
