export type Equipo = {
  id: number;
  usuarioId: number;
  nombre: string;
  integrantes: number[];
  coste: number;
  potencia: number;
  roles: string[];
};

function esEnteroPositivo(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isInteger(valor) && valor > 0;
}

function esNumeroFinitoNoNegativo(valor: unknown): valor is number {
  return typeof valor === "number" && Number.isFinite(valor) && valor >= 0;
}

export function esEquipo(valor: unknown): valor is Equipo {
  if (typeof valor !== "object" || valor === null || Array.isArray(valor)) {
    return false;
  }

  if (!(
    "id" in valor &&
    "usuarioId" in valor &&
    "nombre" in valor &&
    "integrantes" in valor &&
    "coste" in valor &&
    "potencia" in valor &&
    "roles" in valor
  )) {
    return false;
  }

  return (
    esEnteroPositivo(valor.id) &&
    esEnteroPositivo(valor.usuarioId) &&
    typeof valor.nombre === "string" &&
    Array.isArray(valor.integrantes) &&
    valor.integrantes.every(esEnteroPositivo) &&
    esNumeroFinitoNoNegativo(valor.coste) &&
    esNumeroFinitoNoNegativo(valor.potencia) &&
    Array.isArray(valor.roles) &&
    valor.roles.every((rol: unknown) => typeof rol === "string")
  );
}

export function interpretarEquipo(
  valor: unknown,
): { ok: true; equipo: Equipo } | { ok: false; error: string } {
  return esEquipo(valor)
    ? { ok: true, equipo: valor }
    : { ok: false, error: "Respuesta inválida" };
}
