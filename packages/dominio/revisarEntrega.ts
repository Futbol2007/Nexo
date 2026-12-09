export type Evidencia = {
  paso: number;
  ruta: string;
  simbolo: string;
  prueba: string;
};

const ULTIMO_PASO = 29;

export function revisarEntrega(evidencias: Evidencia[]): {
  lista: boolean;
  faltantes: number[];
} {
  const porPaso = new Map<number, Evidencia[]>();

  for (const evidencia of evidencias) {
    if (
      !Number.isInteger(evidencia.paso) ||
      evidencia.paso < 1 ||
      evidencia.paso > ULTIMO_PASO
    ) {
      continue;
    }

    const delPaso = porPaso.get(evidencia.paso) ?? [];
    delPaso.push(evidencia);
    porPaso.set(evidencia.paso, delPaso);
  }

  const faltantes = Array.from({ length: ULTIMO_PASO }, (_, indice) => indice + 1)
    .filter((paso) => {
      const pruebasPaso = porPaso.get(paso);
      if (!pruebasPaso || pruebasPaso.length !== 1) return true;

      const [evidencia] = pruebasPaso;
      return ![evidencia.ruta, evidencia.simbolo, evidencia.prueba].every(
        (campo) => typeof campo === "string" && campo.trim().length > 0,
      );
    });

  return { lista: faltantes.length === 0, faltantes };
}
