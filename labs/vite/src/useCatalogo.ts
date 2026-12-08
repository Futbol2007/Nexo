import { useEffect, useState } from "react";
import { cargarJSON } from "../../../packages/dominio/cargar";
import type { Heroe } from "../../../packages/dominio/tipos";
import { z } from "zod";

const CatalogoSchema = z.object({
  heroes: z.array(
    z.object({
      id: z.number().int(),
      nombre: z.string().min(1),
      rol: z.string().min(1),
      coste: z.number().nonnegative(),
      fuerza: z.number(),
      inteligencia: z.number(),
      velocidad: z.number(),
      arte: z
        .object({
          retrato: z.string(),
          columna: z.number(),
          fila: z.number(),
          columnas: z.number(),
          filas: z.number(),
        })
        .optional(),
    }),
  ),
});

export function useCatalogo(url: string) {
  const [intento, setIntento] = useState(0);
  const [resultado, setResultado] = useState<{
    url: string;
    intento: number;
    heroes: Heroe[];
    error: string;
    cargando: boolean;
  }>({ url, intento, heroes: [], error: "", cargando: true });

  useEffect(() => {
    const controller = new AbortController();
    cargarJSON<unknown>(url, controller.signal)
      .then((datos) => {
        const resultado = CatalogoSchema.safeParse(datos);
        if (!resultado.success) throw new Error("Catálogo inválido");
        setResultado({
          url,
          intento,
          heroes: resultado.data.heroes,
          error: "",
          cargando: false,
        });
      })
      .catch((e) => {
        if (!controller.signal.aborted) {
          setResultado({
            url,
            intento,
            heroes: [],
            error: String(e),
            cargando: false,
          });
        }
      });
    return () => controller.abort();
  }, [url, intento]);

  const esSolicitudActual =
    resultado.url === url && resultado.intento === intento;
  return {
    heroes: esSolicitudActual ? resultado.heroes : [],
    error: esSolicitudActual ? resultado.error : "",
    cargando: !esSolicitudActual || resultado.cargando,
    reintentar: () => setIntento((n) => n + 1),
  };
}
