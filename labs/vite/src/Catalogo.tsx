import { useEffect, useState } from "react";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import type { Heroe } from "../../../packages/dominio/tipos";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { useCatalogo } from "./useCatalogo";

export function Catalogo({
  url,
  onHeroesLoaded,
}: {
  url: string;
  onHeroesLoaded: (heroes: Heroe[]) => void;
}) {
  const { heroes, error, cargando, reintentar } = useCatalogo(url);
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    if (!cargando && !error) onHeroesLoaded(heroes);
  }, [cargando, error, heroes, onHeroesLoaded]);

  if (cargando) return <p role="status">Buscando héroes…</p>;
  if (error)
    return (
      <div role="alert">
        <p>{error}</p>
        <button className="boton-primario" onClick={reintentar}>
          Reintentar
        </button>
      </div>
    );

  return (
    <>
      <h2>{heroes.length} héroes disponibles</h2>
      <label>
        Buscar héroe{" "}
        <input
          value={busqueda}
          onChange={(evento) => setBusqueda(evento.target.value)}
          placeholder="Escribe un nombre"
        />
      </label>
      <div className="catalogo">
        {filtrarHeroes(heroes, busqueda).map((heroe) => (
          <div key={heroe.id}>
            {heroe.arte && (
              <div
                className="retrato"
                role="img"
                aria-label={heroe.nombre}
                style={{
                  backgroundImage: `url(${heroe.arte.retrato})`,
                  backgroundSize: `${heroe.arte.columnas * 100}% ${heroe.arte.filas * 100}%`,
                  backgroundPosition: `${(heroe.arte.columna / (heroe.arte.columnas - 1)) * 100}% ${(heroe.arte.fila / (heroe.arte.filas - 1)) * 100}%`,
                }}
              />
            )}
            <TarjetaHeroe heroe={heroe} />
          </div>
        ))}
      </div>
    </>
  );
}
