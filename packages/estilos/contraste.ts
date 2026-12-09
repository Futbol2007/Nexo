export function luminancia(hex: string): number {
  if (!/^#[\da-f]{6}$/i.test(hex)) {
    throw new Error("El color debe tener el formato #rrggbb");
  }

  const canales = [1, 3, 5].map((inicio) =>
    Number.parseInt(hex.slice(inicio, inicio + 2), 16) / 255,
  );
  const [rojo, verde, azul] = canales.map((canal) =>
    canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4,
  );

  return 0.2126 * rojo + 0.7152 * verde + 0.0722 * azul;
}

export function contraste(a: string, b: string): number {
  const luminanciaA = luminancia(a);
  const luminanciaB = luminancia(b);
  const mayor = Math.max(luminanciaA, luminanciaB);
  const menor = Math.min(luminanciaA, luminanciaB);

  return Math.round(((mayor + 0.05) / (menor + 0.05)) * 100) / 100;
}

export function cumpleAA(texto: string, fondo: string, grande = false): boolean {
  return contraste(texto, fondo) >= (grande ? 3 : 4.5);
}
