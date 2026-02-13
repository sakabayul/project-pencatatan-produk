import { useReducer } from "react";
import { guardsReducer, initialState } from "./guardsReducer";

export function useGuardsPageState() {
  const [state, dispatch] = useReducer(guardsReducer, initialState);

  return { state, dispatch };
}
