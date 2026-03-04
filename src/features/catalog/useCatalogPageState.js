import { useReducer } from "react";
import { catalogReducer, initialState } from "./catalogReducer";

export function useCatalogPageState() {
  const [state, dispatch] = useReducer(catalogReducer, initialState);

  return { state, dispatch };
}
