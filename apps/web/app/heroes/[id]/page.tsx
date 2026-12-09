import Link from "next/link";
import { notFound } from "next/navigation";
import { TarjetaHeroe } from "../../../components/TarjetaHeroe";
import { obtenerHeroe } from "../../../lib/servicios";
import { heroeCatalogoSchema } from "../../../lib/catalogoTipos";

type Props = {
  params: Promise<{ id: string }>;
};

// Expediente de un héroe. La ruta debe funcionar al abrirla o recargarla directamente.
export default async function ExpedienteHeroe({ params }: Props) {
  const { id } = await params;
  const idHeroe = Number(id);
  if (!Number.isInteger(idHeroe) || idHeroe < 1) notFound();

  let heroe;
  try {
    heroe = heroeCatalogoSchema.parse(await obtenerHeroe(idHeroe));
  } catch (causa) {
    const status =
      typeof causa === "object" && causa !== null && "status" in causa
        ? causa.status
        : undefined;
    if (status === 404) notFound();
    throw causa;
  }

  return (
    <main className="pagina pagina-heroe">
      <Link className="enlace-regreso" href="/catalogo">← Volver al archivo de agentes</Link>
      <header className="cabecera-vista">
        <p className="kicker">Expediente de agente / #{String(heroe.id).padStart(2, "0")}</p>
        <h1>{heroe.nombre}</h1>
        <p>{heroe.descripcion ?? `Agente de ${heroe.rol}, especialista en ${heroe.poder ?? "operaciones de campo"}.`}</p>
      </header>
      <div className="detalle-heroe-layout">
        <TarjetaHeroe heroe={heroe} />
        <section className="detalle-estadisticas superficie" aria-labelledby="titulo-estadisticas">
          <p className="kicker">Lectura de capacidades</p>
          <h2 id="titulo-estadisticas">Perfil operativo</h2>
          <dl>
            {Object.entries({
              Fuerza: heroe.fuerza,
              Inteligencia: heroe.inteligencia,
              Velocidad: heroe.velocidad,
            }).map(([nombre, valor]) => (
              <div className="barra-estadistica" key={nombre}>
                <dt>{nombre}</dt>
                <dd><span style={{ width: `${valor}%` }} /><strong>{valor}</strong></dd>
              </div>
            ))}
          </dl>
          <div className="detalle-poder"><span>Poder</span><strong>{heroe.poder ?? "Especialista"}</strong></div>
          <div className="detalle-poder"><span>Facción</span><strong>{heroe.faccionId ? `Unidad ${heroe.faccionId}` : "NEXO"}</strong></div>
        </section>
      </div>
    </main>
  );
}
