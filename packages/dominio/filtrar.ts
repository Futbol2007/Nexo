import type { Heroe } from "./tipos";

export const filtrarHeroes = (heroes: Heroe[], texto: string): Heroe[] => {
  const consulta = texto.trim().toLocaleLowerCase();
  return heroes.filter((heroe) =>
    heroe.nombre.toLocaleLowerCase().includes(consulta),
  );
};
