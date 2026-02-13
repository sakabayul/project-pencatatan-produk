import { useReducer } from "react";
import { productsReducer, initialState } from "./productsReducer";

export function useProductsPageState() {
  const [state, dispatch] = useReducer(productsReducer, initialState);

  return { state, dispatch };
}
