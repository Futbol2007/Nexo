import { CrearMisionForm } from "../../components/CrearMisionForm";

export default function Coordinacion() {
  return (
    <main className="pagina pagina-coordinacion">
      <header className="cabecera-vista">
        <p className="kicker">Vista de coordinación / Central NEXO</p>
        <h1>La ciudad necesita nuevas misiones.</h1>
        <p>Publica objetivos para que los equipos de campo preparen su próxima operación.</p>
      </header>
      <div className="coordinacion-layout">
        <CrearMisionForm />
        <aside className="nota-coordinacion superficie">
          <p className="kicker">Permisos de publicación</p>
          <h2>Una misión, un equipo preparado.</h2>
          <p>La API verifica el rol de la cuenta en cada envío. Las cuentas operadoras reciben acceso denegado; solo una coordinadora puede publicar.</p>
          <ul>
            <li>Presupuesto entre 1 y 1000 créditos.</li>
            <li>Potencia objetivo entre 1 y 400.</li>
            <li>Roles seleccionados sin repetir.</li>
          </ul>
        </aside>
      </div>
    </main>
  );
}
