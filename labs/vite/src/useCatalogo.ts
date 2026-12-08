import { useEffect, useState } from "react";
import { cargarJSON } from "../../../packages/dominio/cargar";
import type { Heroe } from "../../../packages/dominio/tipos";
import { z } from "zod";

const CatalogoSchema = z.object({
  heroes: z.array(z.object({
    id: z.number().int(),
    nombre: z.string().min(1),
    rol: z.string().min(1),
    coste: z.number().nonnegative(),
    fuerza: z.number(),
    inteligencia: z.number(),
    velocidad: z.number(),
    arte: z.object({
      retrato: z.string(),
      columna: z.number(),
      fila: z.number(),
      columnas: z.number(),
      filas: z.number(),
    }).optional(),
  })),
});

export function useCatalogo(url: string) {
  const [heroes, setHeroes] = useState<Heroe[]>([]);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(true);
  const [intento, setIntento] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setCargando(true);
    setError("");
    setHeroes([]);
    cargarJSON<unknown>(url, controller.signal)
      .then(datos => {
        const resultado = CatalogoSchema.safeParse(datos);
        if (!resultado.success) throw new Error("Catálogo inválido");
        setHeroes(resultado.data.heroes);
      })
      .catch(e => { if (!controller.signal.aborted) setError(String(e)); })
      .finally(() => { if (!controller.signal.aborted) setCargando(false); });
    return () => controller.abort();
  }, [url, intento]);
  return { heroes, error, cargando, reintentar: () => setIntento(n => n + 1) };
}
