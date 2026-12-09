import type { Heroe } from "./tipos";

export function mediaEstadisticas(
  fuerza: number,
  inteligencia: number,
  velocidad: number,
): number {
  return (fuerza + inteligencia + velocidad) / 3;
}

export function resumirEquipo(equipo: Heroe[], media = mediaEstadisticas) {
  const acumulado = equipo.reduce(
    (total, heroe) => {
      if (!heroe) return total;

      total.coste += heroe.coste;
      total.estadisticas += media(
        heroe.fuerza,
        heroe.inteligencia,
        heroe.velocidad,
      );
      total.roles.add(heroe.rol);

      return total;
    },
    { coste: 0, estadisticas: 0, roles: new Set<string>() },
  );

  return {
    coste: acumulado.coste,
    potencia: Math.round(acumulado.estadisticas),
    roles: [...acumulado.roles],
  };
}
