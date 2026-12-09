import { OperacionesPanel } from "../../components/OperacionesPanel";

export default function MisEquipos() {
  return (
    <main className="pagina">
      <p className="kicker">Operaciones guardadas</p>
      <h1>Equipos y asignaciones</h1>
      <p>
        Lista, consulta, crea, reemplaza, actualiza y elimina recursos con la
        API docente.
      </p>
      <OperacionesPanel />
    </main>
  );
}
