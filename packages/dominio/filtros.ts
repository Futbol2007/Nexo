export function serializarFiltros(nombre: string, rol: string): string {
  const parametros = new URLSearchParams({ nombre, rol });
  return parametros.toString();
}
