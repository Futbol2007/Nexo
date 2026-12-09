import { signal, computed } from "@preact/signals-core";
export function crearPresupuesto(limite: number) {
  const costes = signal<number[]>([]);
  const disponible = computed(
    () => limite - costes.value.reduce((total, coste) => total + coste, 0),
  );

  return {
    costes,
    disponible,
    añadir(coste: number) {
      costes.value = [...costes.value, coste];
    },
    retirar(indice: number) {
      costes.value = costes.value.filter((_, posicion) => posicion !== indice);
    },
  };
}
