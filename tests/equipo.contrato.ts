export function probarReducer(
  reducer: (
    estado: number[],
    accion: { tipo: string; id?: number },
  ) => number[],
): boolean {
  try {
    const pasaCaso = (
      estado: number[],
      accion: { tipo: string; id?: number },
      esperado: number[],
    ) => {
      const antes = [...estado];
      const resultado = reducer(estado, accion);

      return (
        Array.isArray(resultado) &&
        JSON.stringify(resultado) === JSON.stringify(esperado) &&
        JSON.stringify(estado) === JSON.stringify(antes)
      );
    };

    return (
      pasaCaso([], { tipo: "añadir", id: 1 }, [1]) &&
      pasaCaso([1], { tipo: "añadir", id: 2 }, [1, 2]) &&
      pasaCaso([1, 2], { tipo: "añadir", id: 2 }, [1, 2]) &&
      pasaCaso([1, 2, 3, 4], { tipo: "añadir", id: 5 }, [1, 2, 3, 4]) &&
      pasaCaso([1, 2, 3], { tipo: "retirar", id: 2 }, [1, 3]) &&
      pasaCaso([1, 2, 3], { tipo: "vaciar" }, [])
    );
  } catch {
    return false;
  }
}
