/** @typedef {{ id: number, nombre: string, rol: string }} HeroeCandidato */
/** @typedef {{ rolesRequeridos?: string[] }} MisionCandidatos */

/**
 * @param {HeroeCandidato[]} heroes
 * @param {MisionCandidatos} mision
 * @returns {HeroeCandidato[]}
 */
export function seleccionarCandidatos(heroes, mision) {
  const rolesRequeridos = mision.rolesRequeridos ?? [];

  if (rolesRequeridos.length === 0) {
    return [...heroes];
  }

  const roles = new Set(rolesRequeridos);
  return heroes.filter((heroe) => roles.has(heroe.rol));
}
