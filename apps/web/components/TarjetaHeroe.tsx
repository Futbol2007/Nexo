"use client";

import type { Heroe } from "../../../packages/dominio/tipos";
import styles from "./TarjetaHeroe.module.css";
import { useEquipo } from "../context/equipo";

type Props = {
  heroe: Heroe;
  seleccionada?: boolean;
};

// Tarjeta de un héroe del catálogo. Recibe los datos por props; no hace peticiones.
export function TarjetaHeroe({ heroe, seleccionada: seleccionadaProp }: Props) {
  const { ids, despachar } = useEquipo();
  const seleccionada = seleccionadaProp ?? ids.includes(heroe.id);

  return (
    <article
      className={`${styles.tarjeta} ${seleccionada ? styles.seleccionada : ""}`}
    >
      <div className={styles.cuerpo}>
        <p className={styles.rol}>{heroe.rol}</p>
        <h2 className={styles.nombre}>{heroe.nombre}</h2>
        <p>
          {heroe.coste} créditos · Fuerza {heroe.fuerza} · Inteligencia{" "}
          {heroe.inteligencia} · Velocidad {heroe.velocidad}
        </p>
        <button
          className="boton-primario"
          type="button"
          disabled={seleccionada || (ids.length >= 4 && !seleccionada)}
          onClick={() => despachar({ tipo: "añadir", id: heroe.id })}
        >
          {seleccionada ? "Reclutado" : "Reclutar"}
        </button>
      </div>
    </article>
  );
}
