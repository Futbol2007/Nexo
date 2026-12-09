# Evidencias de NEXO

Índice de código y verificaciones para los pasos 1–29. Rutas y símbolos se
contrastaron con el árbol de trabajo. Las pruebas automatizadas se citan solo
cuando existe un archivo de prueba; `typecheck` o `build` prueban compilación e
integración, no sustituyen una prueba de comportamiento. La función
`revisarEntrega` comprueba la estructura del índice, no que un archivo exista ni
que una prueba citada haya pasado.

Referencia de código: commit base `ec441e7` (merge PR #27) y los cambios locales
de este paso 29. No he creado un commit nuevo.

| Paso | Ruta | Símbolo | Prueba / verificación |
| ---: | --- | --- | --- |
| 1 | `package.json` | `scripts`, dependencias y lockfile | `npm ci --dry-run --ignore-scripts` terminó con código 0; una instalación limpia en Windows quedó bloqueada por `EPERM` en un binario abierto. |
| 2 | `labs/vite/src/App.tsx`, `labs/vite/src/TarjetaHeroe.tsx` | `App`, `TarjetaHeroe` | `npm run build` (typecheck + Vite build, código 0). |
| 3 | `packages/dominio/tipos.ts`, `packages/dominio/estado.ts` | `Heroe`, `EstadoCarga`, `esObjeto` | `npm run typecheck` (código 0). |
| 4 | `packages/dominio/filtrar.ts` | `filtrarHeroes` | `npm run typecheck` y `npm run build` (código 0); falta una prueba unitaria dedicada a esta función. |
| 5 | `packages/dominio/resumir.ts` | `resumirEquipo`, `mediaEstadisticas` | `npm run build` (código 0); la fórmula suma medias por héroe y redondea al final. |
| 6 | `packages/dominio/reclutar.ts` | `reclutar`, `sumarCreditos` | `tests/reclutar.test.ts` (casos de no mutación, duplicado y máximo). |
| 7 | `packages/dominio/etiqueta.ts` | `etiquetaMision` | `npm run typecheck` y `npm run build` (código 0); falta una prueba unitaria dedicada. |
| 8 | `packages/dominio/cargar.ts` | `cargarJSON` | `npm run typecheck` (código 0); falta una prueba unitaria específica de `cargarJSON`. |
| 9 | `labs/vite/src/useCatalogo.ts` | `useCatalogo` | `npm run build` (código 0); la limpieza aborta la petición en el efecto. |
| 10 | `packages/dominio/equipoReducer.ts` | `equipoReducer` | `tests/equipo.test.ts` ejecuta `probarReducer` de `tests/equipo.contrato.ts`. |
| 11 | `packages/dominio/filtros.ts` | `serializarFiltros` | `packages/dominio/filtros.test.ts`. |
| 12 | `labs/vite/src/EstadoCatalogo.tsx` | `EstadoCatalogo` | `npm run build` (código 0); falta una prueba de componente dedicada. |
| 13 | `package.json`, `eslint.config.js`, `labs/vite/vite.config.ts` | scripts npm y configuración | `npm run build` (typecheck y build Vite, código 0). |
| 14 | `tests/equipo.contrato.ts` | `probarReducer` | `tests/equipo.test.ts` verifica el reducer correcto y el contrato incluye variantes defectuosas. |
| 15 | `apps/web/components/EnlaceHeroe.tsx` | `rutaHeroe`, `EnlaceHeroe` | `npm run build --prefix apps/web` (Next build, código 0); falta prueba unitaria dedicada. |
| 16 | `apps/web/lib/catalogoServidor.ts` | `cargarCatalogoServidor` | `npm run build --prefix apps/web` (Next build, código 0); falta prueba unitaria dedicada. |
| 17 | `apps/web/lib/servicios.ts` | `obtenerHeroes`, `obtenerHeroe`, `crearEquipo` | `npx tsc --noEmit -p apps/web/tsconfig.json` (código 0); falta un test dedicado a estos tres métodos. |
| 18 | `apps/web/lib/operaciones.ts` | doce operaciones REST | `tests/operaciones.test.ts` (método, URL, token, cuerpo y errores). |
| 19 | `apps/web/lib/autenticacion.ts` | `registrarUsuario`, `iniciarSesion`, `obtenerUsuarioActual`, `cerrarSesion` | `tests/autenticacion.test.ts`. |
| 20 | `apps/web/lib/formulario.ts`, `apps/web/components/EquipoForm.tsx` | `equipoSchema`, `leerFormulario`, `EquipoForm` | `tests/formulario.test.ts` (recorte, conversión, límites e IDs repetidos). |
| 21 | `apps/web/lib/respuestaEquipo.ts` | `esEquipo`, `interpretarEquipo` | `tests/respuestaEquipo.test.ts` (aceptación y tipos inválidos). |
| 22 | `apps/web/lib/consultas.ts` | `consultarMision`, `asignarEquipo` | `tests/consultas.test.ts` (variables, autorización y errors GraphQL). |
| 23 | `labs/signals/presupuesto.ts` | `crearPresupuesto` | `labs/signals/presupuesto.test.ts` (saldo derivado, independencia y array nuevo). |
| 24 | `wasm/potencia.wat`, `labs/vite/public/potencia.wasm` | export `media` | `tests/potencia.test.ts` compara WASM y fallback JavaScript. |
| 25 | `apps/web/lib/cacheCatalogo.ts` | `crearCacheCatalogo` | `tests/cacheCatalogo.test.ts` (deduplicación, invalidación, fallo y respuesta antigua). |
| 26 | `packages/dominio/normalizarIds.ts`, `docs/ia.md` | `normalizarIds` | `packages/dominio/normalizarIds.test.ts`; el registro documenta tres revisiones de IA y una sugerencia rechazada. |
| 27 | `.github/workflows/ci.yml` | `jobs.verificar` | GitHub Actions reportó fallos en `push` y `pull_request`; el primer step fallido y sus logs siguen pendientes de revisar. No hay ejecución verde acreditada. |
| 28 | `scripts/comprobarPublicacion.ts` | `comprobarPublicacion` | Tres simulaciones Node: 200/200, 200/503 y fallo de red en frontend con API 200. |
| 29 | `packages/dominio/revisarEntrega.ts`, `tests/revisarEntrega.test.ts` | `revisarEntrega` | `tests/revisarEntrega.test.ts` verifica faltantes, duplicados, blancos, límites y este índice. |

## Módulo 4 · Componentes UI modernos

`primitivos.css` reúne los valores de marca en bruto; `semanticos.css` los asigna
a usos como fondo, superficie, borde, texto, acento, foco y peligro. Los
componentes consumen los nombres semánticos, no colores individuales. Así,
`.tema-formacion` puede cambiar únicamente `--color-acento`,
`--color-acento-hover` y `--color-foco` a los primitivos dorados, reutilizando
los mismos estilos de controles sin duplicar reglas ni modificar componentes.
Las propiedades personalizadas heredan en la cascada, por lo que el tema se
limita al subárbol que recibe `.tema-formacion`.

## Estado de lectura desde cero

El README indica `npm install` y `npm run dev`. No pude completar una instalación
limpia desde cero en este Windows: `npm ci` devolvió `EPERM` al borrar
`node_modules/@rolldown/binding-win32-x64-msvc/rolldown-binding.win32-x64-msvc.node`.
No atribuyo ese fallo al workflow Ubuntu sin revisar sus logs. Feedback de una
persona que siga el README y una mejora posterior a ese feedback quedan
pendientes; no invento una revisión que no se ha realizado.

## Defensa de cinco minutos

1. (0:00–0:45) Propósito: catálogo NEXO y flujo de formar equipos.
2. (0:45–1:45) Dominio compartido, validación runtime y límites de entradas.
3. (1:45–2:45) React, carga asíncrona, autenticación, REST y GraphQL.
4. (2:45–3:45) Cache, signals y WebAssembly: decisiones, fallback y costo de carga.
5. (3:45–4:30) Pruebas, CI y estado real del pipeline (incluidos fallos).
6. (4:30–5:00) Demo corta, limitaciones y siguiente mejora verificable.

Antes de presentar, completa el feedback del README, resuelve el workflow rojo y
guarda los enlaces de las ejecuciones reales. Este índice no acredita el
despliegue HTTPS, un PR revisado ni la prueba de humo en Vercel.
