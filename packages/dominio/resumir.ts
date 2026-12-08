import type { Heroe } from "./tipos";

export function resumirEquipo(equipo: Heroe[]) {
  const acumulado = equipo.reduce(
    (total, heroe) => {
      if (!heroe) return total;

      total.coste += heroe.coste;
      total.estadisticas += heroe.fuerza + heroe.inteligencia + heroe.velocidad;
      total.roles.add(heroe.rol);

      return total;
    },
    { coste: 0, estadisticas: 0, roles: new Set<string>() },
  );

  return {
    coste: acumulado.coste,
    potencia: Math.round(acumulado.estadisticas / 3),
    roles: [...acumulado.roles],
  };
}
