# Registro de uso de IA

Este registro conserva los prompts, fragmentos revisados, decisiones humanas y
pruebas ejecutadas. No se compartieron credenciales ni datos personales.

## 1. Reclutar sin mutar el equipo

- **Prompt:** «Implementa reclutar(equipo, heroe): máximo cuatro integrantes,
  sin IDs repetidos y sin mutar el equipo».
- **Fragmento recibido:**

  ```ts
  if (equipo.length >= 4 || equipo.some((miembro) => miembro.id === heroe.id))
    return equipo;
  return [...equipo, heroe];
  ```

- **Revisión humana:** acepté la lógica porque comprueba límite e ID antes de
  crear un array nuevo. Al rechazar conserva la misma referencia; al reclutar,
  `[...]` evita modificar el estado anterior.
- **Prueba:** el contrato de `tests/equipo.contrato.ts` se ejecuta contra el
  reducer; `tests/reclutar.test.ts` comprueba identidad, contenido y que el
  array original no cambie.

## 2. Caché del catálogo

- **Prompt:** «Deduplica la petición pendiente y conserva el valor exitoso;
  invalidar debe evitar que una respuesta antigua reemplace la nueva».
- **Fragmento recibido:**

  ```ts
  if (pendiente) return pendiente;
  const versionCarga = version;
  // Solo guardar el resultado si la versión sigue vigente.
  if (versionCarga === version) valor = resultado;
  ```

- **Revisión humana:** acepté el patrón, añadiendo además limpieza del estado
  pendiente al fallar y comprobando que la promesa que termina siga siendo la
  promesa vigente. Así un error permite reintentar y una carga antigua no pisa
  la nueva caché.
- **Prueba:** `tests/cacheCatalogo.test.ts` verifica deduplicación, invalidación,
  reintento y resolución fuera de orden tras invalidar.

## 3. Normalizar IDs importados (sugerencia rechazada)

- **Prompt:** «Normaliza una selección externa: aceptar solo enteros positivos,
  eliminar duplicados en orden y no mutar la entrada».
- **Fragmento propuesto por la IA:**

  ```ts
  valor.map(Number).filter(Boolean);
  ```

- **Revisión humana:** rechacé la propuesta. `map(Number)` transforma strings y
  booleanos en números (por ejemplo, `"2"` y `true`); `filter(Boolean)` no
  descarta negativos ni decimales, y tampoco elimina duplicados. Además, llamar
  `.map` antes de comprobar que el valor sea un array puede lanzar.
- **Corrección:** comprobar `Array.isArray`, conservar solamente valores cuyo
  tipo ya sea `number`, que cumplan `Number.isInteger` y sean positivos, y
  acumularlos en un `Set`. El Set conserva el orden de inserción y no modifica
  el array recibido.
- **Prueba:** `packages/dominio/normalizarIds.test.ts` comprueba el ejemplo
  `[2,"2",0,-3,1.5,true,2,9] → [2,9]`, entrada no-array, valores inválidos,
  duplicados y ausencia de mutación.
