"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import type { HeroeCatalogo } from "../lib/catalogoTipos";
import styles from "./ExpedienteHeroe.module.css";

type Props = {
  heroe: HeroeCatalogo | null;
  seleccionado: boolean;
  puedeReclutar: boolean;
  onCerrar: () => void;
  onReclutar: () => void;
  onRetirar: () => void;
};

export function ExpedienteHeroe({ heroe, seleccionado, puedeReclutar, onCerrar, onReclutar, onRetirar }: Props) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const arte = heroe?.arte;
  const sprite = arte?.cuerpoCompleto ?? arte?.retrato;
  const estiloRetrato: CSSProperties = arte && sprite
    ? {
        backgroundImage: `url("${sprite}")`,
        backgroundSize: `${arte.columnas * 100}% ${arte.filas * 100}%`,
        backgroundPosition: `${(arte.columna / (arte.columnas - 1)) * 100}% ${(arte.fila / (arte.filas - 1)) * 100}%`,
      }
    : {};

  useEffect(() => {
    const elemento = dialogo.current;
    if (!elemento) return;
    if (heroe && !elemento.open) elemento.showModal();
    if (!heroe && elemento.open) elemento.close();
  }, [heroe]);

  if (!heroe) return null;

  return (
    <dialog
      ref={dialogo}
      className={styles.dialogo}
      aria-labelledby="titulo-expediente-heroe"
      onClose={onCerrar}
    >
      <header className={styles.cabecera}>
        <p className={styles.kicker}>Expediente / {heroe.rol}</p>
        <button className={styles.cerrar} type="button" onClick={() => dialogo.current?.close()}>
          Cerrar <span aria-hidden="true">×</span>
        </button>
      </header>
      <div className={styles.contenido}>
        <div className={styles.escena} aria-hidden="true">
          <div className={styles.retrato} style={estiloRetrato} />
          <span className={styles.codigo}>NEXO / {String(heroe.id).padStart(2, "0")}</span>
        </div>
        <section className={styles.datos}>
          <h2 id="titulo-expediente-heroe">{heroe.nombre}</h2>
          <p className={styles.descripcion}>
            {heroe.descripcion ?? `${heroe.nombre} protege los corredores de Ciudad Nexo. Su especialidad es ${heroe.poder ?? heroe.rol.toLocaleLowerCase()} y coordina operaciones de rescate con su equipo.`}
          </p>
          <div className={styles.poder}>
            <span>Poder</span>
            <strong>{heroe.poder ?? heroe.rol}</strong>
            <span className={styles.coste}>{heroe.coste} créditos</span>
          </div>
          <dl className={styles.estadisticas}>
            {([
              ["Fuerza", heroe.fuerza],
              ["Inteligencia", heroe.inteligencia],
              ["Velocidad", heroe.velocidad],
            ] as const).map(([nombre, valor]) => (
              <div className={styles.estadistica} key={nombre}>
                <dt>{nombre}<span>{valor} / 100</span></dt>
                <dd><span style={{ width: `${Math.min(100, Math.max(0, valor))}%` }} /></dd>
              </div>
            ))}
          </dl>
          <button
            className={styles.accion}
            type="button"
            onClick={seleccionado ? onRetirar : onReclutar}
            disabled={!seleccionado && !puedeReclutar}
          >
            {seleccionado ? "Retirar" : "+ Reclutar agente"}
          </button>
        </section>
      </div>
    </dialog>
  );
}
