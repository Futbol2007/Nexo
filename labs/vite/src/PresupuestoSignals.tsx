import { useSignals } from "@preact/signals-react/runtime";
import { useState } from "react";
import { crearPresupuesto } from "../../signals/presupuesto";

export function PresupuestoSignals() {
  useSignals();
  const [presupuesto] = useState(() => crearPresupuesto(300));
  const [nuevoCoste, setNuevoCoste] = useState("25");

  return (
    <section
      className="superficie"
      aria-labelledby="titulo-presupuesto-signals"
    >
      <h2 id="titulo-presupuesto-signals">Presupuesto con Signals</h2>
      <p role="status">Disponible: {presupuesto.disponible.value} créditos</p>
      <label>
        Coste a añadir
        <input
          type="number"
          min="0"
          value={nuevoCoste}
          onChange={(evento) => setNuevoCoste(evento.target.value)}
        />
      </label>
      <button
        className="boton-primario"
        type="button"
        onClick={() => {
          const coste = Number(nuevoCoste);
          if (Number.isFinite(coste) && coste >= 0) presupuesto.añadir(coste);
        }}
      >
        Reclutar (añadir coste)
      </button>
      {presupuesto.costes.value.length > 0 ? (
        <ul>
          {presupuesto.costes.value.map((coste, indice) => (
            <li key={`${indice}-${coste}`}>
              {coste} créditos{" "}
              <button
                className="boton-primario"
                type="button"
                onClick={() => presupuesto.retirar(indice)}
                aria-label={`Retirar coste ${coste}`}
              >
                Retirar
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p>No hay costes en este presupuesto.</p>
      )}
    </section>
  );
}
