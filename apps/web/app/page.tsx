import Link from "next/link";
import { API_NEXO } from "../lib/config";
import { cargarCatalogoServidor } from "../lib/catalogoServidor";
import { catalogoSchema } from "../lib/catalogoTipos";

export default async function Campana() {
  const respuesta = await cargarCatalogoServidor(API_NEXO);
  const catalogo = catalogoSchema.parse(respuesta);
  const lugares = new Map(
    catalogo.lugares.map((lugar) => [lugar.id, lugar.nombre]),
  );

  return (
    <main className="campana">
      <section className="portada" aria-labelledby="titulo-portada">
        <div className="portada-contenido">
          <p className="kicker">Ciudad Nexo / Sector 07</p>
          <h1 id="titulo-portada">
            El mañana necesita <span>un equipo.</span>
          </h1>
          <p className="portada-bajada">
            Elige a quienes harán la diferencia.<br />
            Forma tu escuadrón. Protege la ciudad.
          </p>
          <Link className="boton-primario portada-cta" href="#misiones">
            Elegir una misión <span aria-hidden="true">↗</span>
          </Link>
          <p className="portada-protocolo">
            <span>01</span> / Protocolo amanecer
          </p>
        </div>

        <div
          className="portada-arte"
          role="img"
          aria-label="Tres agentes de Ciudad Nexo se preparan para proteger la ciudad"
        >
          <div className="arte-orbita arte-orbita-uno" />
          <div className="arte-orbita arte-orbita-dos" />
          <div className="portada-agentes" aria-hidden="true">
            <span className="agente agente-uno" />
            <span className="agente agente-dos" />
            <span className="agente agente-tres" />
          </div>
          <p className="portada-cifras">
            {catalogo.heroes.length} agentes <span>·</span> {catalogo.misiones.length} misiones
          </p>
        </div>
      </section>

      <section className="cinta-universo" aria-label="El universo NEXO">
        <div>
          <span className="cinta-etiqueta">Un universo original</span>
          <strong>Distintos poderes. Un mismo propósito.</strong>
        </div>
        <span className="cinta-etiqueta cinta-reto">Reto 04 / Frontend</span>
      </section>

      <section className="seccion-misiones" id="misiones" aria-labelledby="titulo-misiones">
        <div className="seccion-intro">
          <div className="seccion-titulos">
            <div>
              <p className="kicker">01 / El objetivo</p>
              <h2 id="titulo-misiones">La ciudad no espera.</h2>
            </div>
            <p>Conoce el objetivo y sus condiciones. Abre una misión antes de reunir a tu equipo.</p>
          </div>
        </div>

        <div className="misiones-grid">
          {catalogo.misiones.map((mision, indice) => (
            <Link
              className={`mision-card mision-card-${(indice % 3) + 1}`}
              href={`/formacion/${mision.id}`}
              key={mision.id}
            >
              <div className="mision-card-imagen" aria-hidden="true">
                <span className="mision-riesgo">{mision.riesgo ?? "Riesgo no definido"}</span>
              </div>
              <div className="mision-card-cuerpo">
                <p className="mision-numero">OPERACIÓN {String(indice + 1).padStart(2, "0")}</p>
                <h3>{mision.nombre}</h3>
                <p className="mision-objetivo">{mision.descripcion ?? `Operación en ${lugares.get(mision.lugarId) ?? "Ciudad Nexo"}. Prepara a tu equipo para cumplir el objetivo.`}</p>
                <div className="mision-card-metricas" aria-label="Requisitos de misión">
                  <div><strong>2–4</strong><span>héroes</span></div>
                  <div><strong>{mision.presupuesto}</strong><span>créditos máx.</span></div>
                  <div><strong>{mision.objetivo}</strong><span>potencia mín.</span></div>
                </div>
                <div className="mision-card-roles">
                  <span>Necesitas</span>
                  <div>{mision.rolesRequeridos.map((rol) => <span className="mision-rol" key={rol}>{rol}</span>)}</div>
                </div>
                <span className="mision-card-enlace">
                  Ver briefing y requisitos <span aria-hidden="true">↗</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="llamada-agentes" aria-label="Explorar agentes">
        <div>
          <p className="kicker">El equipo empieza contigo</p>
          <h2>Encuentra tu forma de proteger.</h2>
        </div>
        <Link className="boton-secundario" href="/catalogo">
          Explorar los {catalogo.heroes.length} agentes <span aria-hidden="true">↗</span>
        </Link>
      </section>
    </main>
  );
}
