"use client";

import { useState } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm } from "react-hook-form";
import { crearEquipo, listarAsignaciones } from "../lib/operaciones";
import { equipoSchema } from "../lib/formulario";
import { asignarEquipo } from "../lib/consultas";
import { interpretarEquipo, type Equipo } from "../lib/respuestaEquipo";
import { useSesion } from "../context/sesion";
import type { Heroe } from "../../../packages/dominio/tipos";

const formularioSchema = z
  .object({
    nombre: equipoSchema.shape.nombre,
    integrantes: z
      .array(
        z.object({
          id: z.coerce
            .number()
            .int()
            .positive("El ID debe ser un entero positivo."),
        }),
      )
      .min(2, "El equipo debe tener al menos 2 héroes.")
      .max(4, "El equipo admite máximo 4 héroes."),
  })
  .transform(({ nombre, integrantes }) => ({
    nombre,
    integrantes: integrantes.map(({ id }) => id),
  }))
  .pipe(equipoSchema);

type ValoresFormulario = z.input<typeof formularioSchema>;
type DatosEquipo = z.output<typeof formularioSchema>;

export function EquipoForm({
  heroes = [],
  integrantesIniciales = [],
  misionId,
}: {
  heroes?: Heroe[];
  integrantesIniciales?: number[];
  misionId?: number;
}) {
  const { sesion, limpiarSesion } = useSesion();
  const [errorServidor, setErrorServidor] = useState("");
  const [guardado, setGuardado] = useState("");
  const [equipoCreado, setEquipoCreado] = useState<Equipo | null>(null);
  const [asignacion, setAsignacion] = useState("");
  const [asignaciones, setAsignaciones] = useState<unknown[]>([]);
  const idsIniciales =
    integrantesIniciales.length >= 2
      ? integrantesIniciales.slice(0, 4)
      : heroes.length >= 2
        ? heroes.slice(0, 4).map(({ id }) => id)
        : [heroes[0]?.id ?? 0, heroes[1]?.id ?? 0];
  const valoresIniciales = idsIniciales.map((id) => ({ id }));

  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ValoresFormulario, undefined, DatosEquipo>({
    resolver: zodResolver(formularioSchema),
    defaultValues: { nombre: "", integrantes: valoresIniciales },
  });
  const { fields, append, remove } = useFieldArray({
    control,
    name: "integrantes",
    keyName: "claveCampo",
  });

  async function enviar(datos: DatosEquipo) {
    setErrorServidor("");
    setGuardado("");
    setEquipoCreado(null);
    setAsignacion("");

    // Valida el objeto que se enviará a la API con el mismo esquema público.
    const resultado = equipoSchema.safeParse(datos);
    if (!resultado.success) {
      for (const incidencia of resultado.error.issues) {
        if (incidencia.path[0] === "nombre") {
          setError("nombre", { type: "manual", message: incidencia.message });
        } else if (incidencia.path[0] === "integrantes") {
          setError("root.integrantes", {
            type: "manual",
            message: incidencia.message,
          });
        }
      }
      return;
    }

    if (!sesion) {
      setErrorServidor("Inicia sesión para guardar el equipo.");
      return;
    }

    try {
      const respuesta = await crearEquipo(sesion.token, resultado.data);
      const equipo = interpretarEquipo(respuesta);
      if (!equipo.ok) {
        setErrorServidor(`Formato de respuesta: ${equipo.error}.`);
        return;
      }
      setEquipoCreado(equipo.equipo);
      setGuardado(JSON.stringify(equipo.equipo));
    } catch (causa) {
      const status =
        typeof causa === "object" && causa !== null && "status" in causa
          ? causa.status
          : undefined;
      if (status === 401) limpiarSesion();
      const mensaje = causa instanceof Error ? causa.message : String(causa);
      setErrorServidor(
        typeof status === "number"
          ? `Error HTTP ${status}: ${mensaje}`
          : `Error de red: ${mensaje}`,
      );
    }
  }

  async function asignarMision() {
    if (!sesion || !equipoCreado || misionId === undefined) return;
    setErrorServidor("");
    setAsignacion("");
    try {
      const respuesta = await asignarEquipo(sesion.token, {
        equipoId: equipoCreado.id,
        misionId,
      });
      setAsignacion(JSON.stringify(respuesta));
      const listaActualizada = await listarAsignaciones(sesion.token);
      setAsignaciones(listaActualizada);
    } catch (causa) {
      const mensaje = causa instanceof Error ? causa.message : String(causa);
      setErrorServidor(`Error GraphQL al asignar: ${mensaje}`);
    }
  }

  return (
    <section aria-labelledby="titulo-guardar-equipo">
      <h2 id="titulo-guardar-equipo">Guardar equipo</h2>
      {!sesion && (
        <p>
          <a href="/ingresar">Inicia sesión</a> para guardar el equipo.
        </p>
      )}
      <form onSubmit={handleSubmit(enviar)} noValidate>
        <label className="campo-formulario" htmlFor="nombre-equipo">
          Nombre del equipo
          <input
            id="nombre-equipo"
            autoComplete="off"
            aria-invalid={Boolean(errors.nombre)}
            aria-describedby={errors.nombre ? "error-nombre-equipo" : undefined}
            {...register("nombre")}
          />
        </label>
        {errors.nombre?.message && (
          <p id="error-nombre-equipo" role="alert">
            {errors.nombre.message}
          </p>
        )}

        <fieldset>
          <legend>Integrantes (2 a 4 héroes)</legend>
          {fields.map((campo, indice) => (
            <div className="campo-formulario" key={campo.claveCampo}>
              <label htmlFor={`integrante-${indice}`}>
                ID del héroe {indice + 1}
              </label>
              {heroes.length > 0 ? (
                <select
                  id={`integrante-${indice}`}
                  aria-invalid={Boolean(errors.integrantes?.[indice]?.id)}
                  {...register(`integrantes.${indice}.id`, {
                    valueAsNumber: true,
                  })}
                >
                  <option value={0}>Selecciona un héroe</option>
                  {heroes.map((heroe) => (
                    <option key={heroe.id} value={heroe.id}>
                      {heroe.nombre} · #{heroe.id}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id={`integrante-${indice}`}
                  type="number"
                  min="1"
                  step="1"
                  aria-invalid={Boolean(errors.integrantes?.[indice]?.id)}
                  {...register(`integrantes.${indice}.id`, {
                    valueAsNumber: true,
                  })}
                />
              )}
              {errors.integrantes?.[indice]?.id?.message && (
                <p role="alert">{errors.integrantes[indice]?.id?.message}</p>
              )}
              <button
                type="button"
                onClick={() => remove(indice)}
                disabled={fields.length <= 2 || isSubmitting}
                aria-label={`Quitar integrante ${indice + 1}`}
              >
                Quitar
              </button>
            </div>
          ))}
          {errors.integrantes?.message && (
            <p role="alert">{errors.integrantes.message}</p>
          )}
          {errors.root?.integrantes?.message && (
            <p role="alert">{errors.root.integrantes.message}</p>
          )}
          <button
            type="button"
            onClick={() => append({ id: 0 })}
            disabled={fields.length >= 4 || isSubmitting}
          >
            Añadir integrante
          </button>
        </fieldset>

        <button type="submit" disabled={!sesion || isSubmitting}>
          {isSubmitting ? "Guardando…" : "Guardar equipo"}
        </button>
      </form>
      {isSubmitting && <p role="status">Enviando equipo…</p>}
      {errorServidor && <p role="alert">{errorServidor}</p>}
      {guardado && <p role="status">Equipo guardado: {guardado}</p>}
      {equipoCreado && misionId !== undefined && (
        <div>
          <button type="button" onClick={() => void asignarMision()}>
            Asignar a misión {misionId}
          </button>
          {asignacion && (
            <div role="status">
              <p>Asignación confirmada: {asignacion}</p>
              <p>Asignaciones actualizadas: {JSON.stringify(asignaciones)}</p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
