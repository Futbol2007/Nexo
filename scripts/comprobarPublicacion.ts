export async function comprobarPublicacion(
  frontend: string,
  api: string,
): Promise<{ lista: boolean; frontend: number | null; api: number | null }> {
  const frontendBase = frontend.replace(/\/+$/, "");
  const apiBase = api.replace(/\/+$/, "");

  async function consultarStatus(url: string): Promise<number | null> {
    try {
      const respuesta = await fetch(url, { method: "GET" });
      return respuesta.status;
    } catch {
      return null;
    }
  }

  const [statusFrontend, statusApi] = await Promise.all([
    consultarStatus(`${frontendBase}/catalogo`),
    consultarStatus(`${apiBase}/salud`),
  ]);

  return {
    lista: statusFrontend === 200 && statusApi === 200,
    frontend: statusFrontend,
    api: statusApi,
  };
}
