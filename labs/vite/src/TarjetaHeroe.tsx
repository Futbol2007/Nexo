import type { Heroe } from "../../../packages/dominio/tipos";
import { useEquipo } from "./EquipoContext";

export function TarjetaHeroe({ heroe }: { heroe: Heroe }) {
  const { ids, despachar } = useEquipo();
  const reclutado = ids.includes(heroe.id);
  return (
    <article>
      <h2>{heroe.nombre}</h2>
      <p>
        {heroe.rol} · {heroe.coste} créditos
      </p>
      <button
        disabled={reclutado || ids.length >= 4}
        onClick={() => despachar({ tipo: "añadir", id: heroe.id })}
      >
        {reclutado ? "Reclutado" : "Reclutar"}
      </button>
    </article>
  );
}
