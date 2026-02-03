import { createSlice } from "@reduxjs/toolkit";
import { loadState, saveState } from "@/utils/localStorage";

const STORAGE_KEY = "products_data";

const initialState = loadState(STORAGE_KEY);

const productsSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    addProduct(state, action) {
      state.push(action.payload);
      saveState(STORAGE_KEY, state);
    },
    updateProduct(state, action) {
      const index = state.findIndex((p) => p.id === action.payload.id);
      if (index !== -1) state[index] = action.payload;
      saveState(STORAGE_KEY, state);
    },
    deleteProduct(state, action) {
      const filtered = state.filter((p) => p.id !== action.payload);
      saveState(STORAGE_KEY, filtered);
      return filtered;
    },
    reduceStock(state, action) {
      const { product_id, qty } = action.payload

      const product = state.find(p => p.id === product_id)
      if (!product) return

      // proteksi stok
      product.stok = Math.max(0, product.stok - qty)

      saveState(STORAGE_KEY, state)
    }
  },
});

export const { addProduct, updateProduct, deleteProduct, reduceStock } =
  productsSlice.actions;
export default productsSlice.reducer;
