import { z } from "zod";

export const heroeCatalogoSchema = z
  .object({
    id: z.number().int().positive(),
    nombre: z.string(),
    slug: z.string().optional(),
    rol: z.string(),
    faccionId: z.number().optional(),
    poder: z.string().optional(),
    fuerza: z.number(),
    inteligencia: z.number(),
    velocidad: z.number(),
    coste: z.number(),
    descripcion: z.string().optional(),
    arte: z
      .object({
        retrato: z.string(),
        cuerpoCompleto: z.string().optional(),
        columna: z.number(),
        fila: z.number(),
        columnas: z.number(),
        filas: z.number(),
      })
      .optional(),
  })
  .passthrough();

export const misionCatalogoSchema = z
  .object({
    id: z.number().int().positive(),
    nombre: z.string(),
    lugarId: z.number(),
    riesgo: z.string().optional(),
    presupuesto: z.number(),
    objetivo: z.number(),
    rolesRequeridos: z.array(z.string()),
    descripcion: z.string().optional(),
  })
  .passthrough();

export const catalogoSchema = z.object({
  heroes: z.array(heroeCatalogoSchema),
  misiones: z.array(misionCatalogoSchema),
  lugares: z.array(z.object({ id: z.number(), nombre: z.string() })),
});

export type HeroeCatalogo = z.infer<typeof heroeCatalogoSchema>;
export type MisionCatalogo = z.infer<typeof misionCatalogoSchema>;
export type CatalogoNexo = z.infer<typeof catalogoSchema>;
