"use client";

import { useEffect, useState } from "react";
import { EnlaceHeroe } from "./EnlaceHeroe";
import { crearCacheCatalogo } from "../lib/cacheCatalogo";
import { obtenerHeroes } from "../lib/servicios";

type HeroeCatalogo = { id: number; nombre: string; rol?: string };
type PaginaCatalogo = { count: number; results: HeroeCatalogo[] };

let peticionesCatalogo = 0;
let duracionUltimaPeticion = 0;

const cacheCatalogo = crearCacheCatalogo<unknown>(async () => {
  peticionesCatalogo += 1;
  const inicio = performance.now();
  try {
    return await obtenerHeroes(1);
  } finally {
    duracionUltimaPeticion = performance.now() - inicio;
    console.info(
      `[catálogo] petición ${peticionesCatalogo}: ${duracionUltimaPeticion.toFixed(1)} ms`,
    );
  }
});

function validarPagina(valor: unknown): PaginaCatalogo {
  if (typeof valor !== "object" || valor === null || !("results" in valor)) {
    throw new Error("La API devolvió una página de catálogo inválida.");
  }
  const resultados = valor.results;
  if (
    !Array.isArray(resultados) ||
    !resultados.every(
      (heroe): heroe is HeroeCatalogo =>
        typeof heroe === "object" &&
        heroe !== null &&
        "id" in heroe &&
        typeof heroe.id === "number" &&
        "nombre" in heroe &&
        typeof heroe.nombre === "string" &&
        (!("rol" in heroe) || typeof heroe.rol === "string"),
    )
  ) {
    throw new Error("La API devolvió héroes con formato inválido.");
  }
  return {
    count:
      "count" in valor && typeof valor.count === "number"
        ? valor.count
        : resultados.length,
    results: resultados,
  };
}

export function CatalogoPublico() {
  const [pagina, setPagina] = useState<PaginaCatalogo | null>(null);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);
  const [medicion, setMedicion] = useState({ peticiones: 0, milisegundos: 0 });

  async function cargar() {
    setCargando(true);
    setError("");
    try {
      const datos = validarPagina(await cacheCatalogo.obtener());
      setPagina(datos);
    } catch (causa) {
      setError(causa instanceof Error ? causa.message : String(causa));
    } finally {
      setMedicion({
        peticiones: peticionesCatalogo,
        milisegundos: duracionUltimaPeticion,
      });
      setCargando(false);
    }
  }

  useEffect(() => {
    let vigente = true;
    cacheCatalogo
      .obtener()
      .then((respuesta) => {
        if (vigente) {
          setPagina(validarPagina(respuesta));
          setError("");
        }
      })
      .catch((causa: unknown) => {
        if (vigente) {
          setError(causa instanceof Error ? causa.message : String(causa));
        }
      })
      .finally(() => {
        if (vigente) {
          setMedicion({
            peticiones: peticionesCatalogo,
            milisegundos: duracionUltimaPeticion,
          });
          setCargando(false);
        }
      });
    return () => {
      vigente = false;
    };
  }, []);

  function actualizar() {
    cacheCatalogo.invalidar();
    void cargar();
  }

  return (
    <section aria-labelledby="titulo-lista-catalogo">
      <div className="acciones-operacion">
        <h2 id="titulo-lista-catalogo">Héroes disponibles</h2>
        <button type="button" onClick={actualizar} disabled={cargando}>
          Actualizar
        </button>
      </div>
      <p>
        Peticiones: {medicion.peticiones} · Última petición:{" "}
        {medicion.milisegundos.toFixed(1)} ms
      </p>
      {cargando && <p role="status">Cargando catálogo…</p>}
      {error && (
        <div role="alert">
          <p>{error}</p>
          <button type="button" onClick={() => void cargar()}>
            Reintentar
          </button>
        </div>
      )}
      {!cargando && !error && pagina && (
        <>
          <p>{pagina.count} héroes en el catálogo</p>
          {pagina.results.length ? (
            <ul>
              {pagina.results.map((heroe) => (
                <li key={heroe.id}>
                  <EnlaceHeroe heroe={heroe} />
                  {heroe.rol && ` · ${heroe.rol}`}
                </li>
              ))}
            </ul>
          ) : (
            <p>Sin héroes.</p>
          )}
        </>
      )}
    </section>
  );
}
