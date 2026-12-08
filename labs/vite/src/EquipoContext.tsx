import {
  createContext,
  useContext,
  useReducer,
  type Dispatch,
  type ReactNode,
} from "react";
import {
  equipoReducer,
  type AccionEquipo,
} from "../../../packages/dominio/equipoReducer";

type ValorEquipo = {
  ids: number[];
  despachar: Dispatch<AccionEquipo>;
};

const EquipoContext = createContext<ValorEquipo | null>(null);

export function EquipoProveedor({ children }: { children: ReactNode }) {
  const [ids, despachar] = useReducer(equipoReducer, []);
  return (
    <EquipoContext.Provider value={{ ids, despachar }}>
      {children}
    </EquipoContext.Provider>
  );
}

export function useEquipo() {
  const valor = useContext(EquipoContext);
  if (!valor) throw new Error("useEquipo se usa dentro de <EquipoProveedor>.");
  return valor;
}
