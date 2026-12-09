"use client";

export default function ErrorCampana({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="pagina estado-pagina">
      <p className="kicker">Canal de operaciones</p>
      <h1>La señal se interrumpió.</h1>
      <p role="alert">{error.message || "No se pudo cargar el catálogo de NEXO."}</p>
      <button className="boton-primario" type="button" onClick={reset}>
        Reintentar conexión
      </button>
    </main>
  );
}
