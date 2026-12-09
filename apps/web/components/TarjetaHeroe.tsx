"use client";

import type { CSSProperties } from "react";
import { useState } from "react";
import type { HeroeCatalogo } from "../lib/catalogoTipos";
import styles from "./TarjetaHeroe.module.css";
import { useEquipo } from "../context/equipo";
import { ExpedienteHeroe } from "./ExpedienteHeroe";

type Props = {
  heroe: HeroeCatalogo;
  seleccionada?: boolean;
};

// Tarjeta de un héroe del catálogo. Recibe los datos por props; no hace peticiones.
export function TarjetaHeroe({ heroe, seleccionada: seleccionadaProp }: Props) {
  const { ids, despachar } = useEquipo();
  const [mostrarExpediente, setMostrarExpediente] = useState(false);
  const seleccionada = seleccionadaProp ?? ids.includes(heroe.id);
  const arte = heroe.arte;
  const sprite = arte?.cuerpoCompleto ?? arte?.retrato;
  const estiloSprite: CSSProperties = arte && sprite
    ? {
        backgroundImage: `url("${sprite}")`,
        backgroundSize: `${arte.columnas * 100}% ${arte.filas * 100}%`,
        backgroundPosition: `${(arte.columna / (arte.columnas - 1)) * 100}% ${(arte.fila / (arte.filas - 1)) * 100}%`,
      }
    : {};

  return (
    <>
      <article
        className={`${styles.tarjeta} ${seleccionada ? styles.seleccionada : ""}`}
      >
        <div className={styles.escena}>
          {arte && sprite && (
            <div className={styles.retrato} style={estiloSprite} aria-hidden="true" />
          )}
          <span className={styles.insignia}>{heroe.rol}</span>
          <button className={styles.expediente} type="button" onClick={() => setMostrarExpediente(true)}>
            Ver expediente <span aria-hidden="true">↗</span>
          </button>
        </div>
        <div className={styles.cuerpo}>
          <div className={styles.datosNombre}>
            <p className={styles.rol}>{heroe.poder ?? heroe.rol}</p>
            <h2 className={styles.nombre}>
              <button className={styles.enlaceNombre} type="button" onClick={() => setMostrarExpediente(true)}>
                {heroe.nombre}
              </button>
            </h2>
            <span className={styles.coste}><strong>{heroe.coste}</strong><small>créditos</small></span>
          </div>
          <dl className={styles.estadisticas}>
            {([
              ["Fuerza", heroe.fuerza],
              ["Intelecto", heroe.inteligencia],
              ["Velocidad", heroe.velocidad],
            ] as const).map(([nombre, valor]) => (
              <div className={styles.estadistica} key={nombre}>
                <dt>{nombre}<strong>{valor}</strong></dt>
                <dd><span style={{ width: `${Math.min(100, Math.max(0, valor))}%` }} /></dd>
              </div>
            ))}
          </dl>
          <button
            className={styles.botonReclutar}
            type="button"
            disabled={seleccionada || (ids.length >= 4 && !seleccionada)}
            onClick={() => despachar({ tipo: "añadir", id: heroe.id })}
          >
            {seleccionada ? "✓ Reclutado" : "+ Reclutar agente"}
          </button>
        </div>
      </article>
      <ExpedienteHeroe
        heroe={mostrarExpediente ? heroe : null}
        seleccionado={seleccionada}
        puedeReclutar={ids.length < 4}
        onCerrar={() => setMostrarExpediente(false)}
        onReclutar={() => {
          despachar({ tipo: "añadir", id: heroe.id });
          setMostrarExpediente(false);
        }}
        onRetirar={() => {
          despachar({ tipo: "retirar", id: heroe.id });
          setMostrarExpediente(false);
        }}
      />
    </>
  );
}
