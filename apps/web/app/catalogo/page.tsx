import { FiltrosCatalogo } from "../../components/FiltrosCatalogo";
import { API_NEXO } from "../../lib/config";
import { catalogoSchema } from "../../lib/catalogoTipos";
import { cargarCatalogoServidor } from "../../lib/catalogoServidor";

export default async function Catalogo() {
  const catalogo = catalogoSchema.parse(
    await cargarCatalogoServidor(API_NEXO),
  );

  return (
    <main className="pagina pagina-catalogo">
      <header className="cabecera-vista">
        <p className="kicker">Archivo central / Agentes</p>
        <h1>Elige con quién luchar.</h1>
        <p>Dieciocho agentes. Tres especialidades. Infinitas formas de proteger Ciudad Nexo.</p>
      </header>
      <FiltrosCatalogo heroes={catalogo.heroes} />
    </main>
  );
}
