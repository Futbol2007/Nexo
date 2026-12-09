export default function CargandoCampana() {
  return (
    <main className="pagina" aria-busy="true" aria-live="polite">
      <p className="kicker">Canal de operaciones</p>
      <h1>Conectando con Ciudad Nexo…</h1>
      <p role="status">Preparando misiones y agentes.</p>
      <div className="misiones-grid" aria-hidden="true">
        {[1, 2, 3].map((item) => (
          <div className="superficie" key={item}>
            <span className="skeleton-linea" />
            <span className="skeleton-linea" />
            <span className="skeleton-linea skeleton-linea-corta" />
          </div>
        ))}
      </div>
    </main>
  );
}
