import { useEffect, useRef, useState } from "react";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import { cargarJSON } from "../../../packages/dominio/cargar";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { reclutar, sumarCreditos } from "../../../packages/dominio/reclutar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import type { Heroe } from "../../../packages/dominio/tipos";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { z } from "zod";

const CatalogoSchema = z.object({
  heroes: z.array(z.object({
    id: z.number().int(),
    nombre: z.string().min(1),
    rol: z.string().min(1),
    coste: z.number().nonnegative(),
    fuerza: z.number(),
    inteligencia: z.number(),
    velocidad: z.number(),
    arte: z.object({
      retrato: z.string(),
      columna: z.number(),
      fila: z.number(),
      columnas: z.number(),
      filas: z.number(),
    }).optional(),
  })),
});

export function App() {
  const [catalogo, setCatalogo] = useState<EstadoCarga<Heroe[]>>({ estado: "cargando" });
  const [intento, setIntento] = useState(0);
  const [equipo, setEquipo] = useState<Heroe[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [briefing, setBriefing] = useState<{ nombre: string; presupuesto: number } | null>(null);
  const controladorActual = useRef<AbortController | null>(null);
  const resumen = resumirEquipo(equipo);
  const cargarBriefing = async () => {
    const { etiquetaMision } = await import("../../../packages/dominio/etiqueta");
    setBriefing(etiquetaMision({ nombre: "", presupuesto: 0 }));
  };
  useEffect(() => {
    const controller = new AbortController();
    controladorActual.current = controller;
    setCatalogo({ estado: "cargando" });
    const fixtureInvalido = import.meta.env.DEV && new URLSearchParams(window.location.search).get("fixture") === "invalido";
    const url = fixtureInvalido ? "/fixtures/catalogo-invalido.json" : (import.meta.env.VITE_API_URL) + "/catalogo";
    Promise.all([cargarJSON<unknown>(url, controller.signal)])
      .then(([datos]) => {
        const resultado = CatalogoSchema.safeParse(datos);
        if (!resultado.success) {
          const detalle = resultado.error.issues.map(issue => `${issue.path.join(".")}: ${issue.message}`).join("; ");
          throw new Error(`Catálogo inválido: ${detalle}`);
        }
        setCatalogo({ estado: "listo", datos: resultado.data.heroes });
      })
      .catch(e => { if (!controller.signal.aborted) setCatalogo({ estado: "error", mensaje: String(e) }); });
    return () => {
      controller.abort();
      if (controladorActual.current === controller) controladorActual.current = null;
    };
  }, [intento]);
  const cancelarCarga = () => {
    controladorActual.current?.abort();
    setCatalogo({ estado: "error", mensaje: "Carga cancelada." });
  };
  return <main>
    <header><p>RETO 04 / MI LABORATORIO</p><h1>NEXO</h1><p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p></header>
    <button onClick={cargarBriefing}>Cargar ejemplo de misión</button>
    {briefing && <p role="status">Briefing: «{briefing?.nombre}» · {briefing?.presupuesto ?? 0} créditos</p>}
    {equipo.length > 0 && <section aria-label="Resumen del equipo">
      <p role="status">Equipo: {equipo.map(heroe => heroe.nombre).join(", ")}</p>
      <p>Coste: {sumarCreditos(...equipo.map(heroe => heroe.coste))} créditos · Potencia: {resumen.potencia} · Roles: {resumen.roles.join(", ")}</p>
    </section>}
    {catalogo.estado === "cargando" ? <div><p role="status">Buscando héroes…</p><button onClick={cancelarCarga}>Cancelar carga</button></div> : catalogo.estado === "error" ? <div role="alert"><p>{catalogo.mensaje}</p><button onClick={() => setIntento(n => n + 1)}>Reintentar</button></div> : <>
      <h2>{catalogo.datos.length} héroes disponibles</h2>
      <label>Buscar héroe <input value={busqueda} onChange={evento => setBusqueda(evento.target.value)} placeholder="Escribe un nombre" /></label>
      <div className="catalogo">{filtrarHeroes(catalogo.datos, busqueda).map(heroe => <div key={heroe.id}>
        {heroe.arte && <div className="retrato" role="img" aria-label={heroe.nombre} style={{ backgroundImage: "url(" + heroe.arte.retrato + ")", backgroundSize: heroe.arte.columnas * 100 + "% " + heroe.arte.filas * 100 + "%", backgroundPosition: heroe.arte.columna / (heroe.arte.columnas - 1) * 100 + "% " + heroe.arte.fila / (heroe.arte.filas - 1) * 100 + "%" }} />}
        <TarjetaHeroe heroe={heroe} onReclutar={recluta => setEquipo(actual => reclutar(actual, recluta))} />
      </div>)}</div>
    </>}
  </main>;
}
