import Link from "next/link";
import { notFound } from "next/navigation";
import { FiltrosCatalogo } from "../../../components/FiltrosCatalogo";
import { MissionBriefing } from "../../../components/MissionBriefing";
import { PanelEquipo } from "../../../components/PanelEquipo";
import { PlazasEscuadron } from "../../../components/PlazasEscuadron";
import { API_NEXO } from "../../../lib/config";
import { catalogoSchema } from "../../../lib/catalogoTipos";
import { cargarCatalogoServidor } from "../../../lib/catalogoServidor";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function Formacion({ params }: Props) {
  const { id } = await params;
  const misionId = Number(id);
  if (!Number.isInteger(misionId) || misionId < 1) notFound();

  const catalogo = catalogoSchema.parse(
    await cargarCatalogoServidor(API_NEXO),
  );
  const mision = catalogo.misiones.find((item) => item.id === misionId);
  if (!mision) notFound();

  return (
    <main className="pagina pagina-formacion tema-formacion">
      <header className="sala-portada">
        <Link className="enlace-regreso" href="/">
          <span aria-hidden="true">←</span> Volver a la campaña
        </Link>
        <div className="sala-intro">
          <div>
            <p className="kicker">Preparación del escuadrón</p>
            <h1>{mision.nombre}</h1>
            <p>{mision.descripcion ?? "Recluta tus unidades. Equilibra los roles. Prepara la operación."}</p>
          </div>
          <a className="sala-enlace-objetivo" href="#requisitos-mision">
            Objetivo y condiciones <span aria-hidden="true">↗</span>
          </a>
        </div>
      </header>

      <PlazasEscuadron heroes={catalogo.heroes} riesgo={mision.riesgo ?? "Moderado"} />

      <div className="formacion-layout">
        <FiltrosCatalogo heroes={catalogo.heroes} presupuesto={mision.presupuesto} />
        <PanelEquipo
          heroes={catalogo.heroes}
          mision={mision}
          misionId={misionId}
          briefing={<MissionBriefing id={misionId} />}
        />
      </div>
    </main>
  );
}
