import { createSlice } from "@reduxjs/toolkit";
import { loadState, saveState } from "@/utils/localStorage";

const STORAGE_KEY = "sales_data";

const initialState = loadState(STORAGE_KEY);

const salesSlice = createSlice({
  name: "sales",
  initialState,
  reducers: {
    addSale(state, action) {
      state.push(action.payload);
      saveState(STORAGE_KEY, state);
    },
    updateSale(state, action) {
      const index = state.findIndex((s) => s.id === action.payload.id);
      if (index !== -1) state[index] = action.payload;
      saveState(STORAGE_KEY, state);
    },
    deleteSale(state, action) {
      const filtered = state.filter((s) => s.id !== action.payload);
      saveState(STORAGE_KEY, filtered);
      return filtered;
    },
  },
});

export const { addSale, updateSale, deleteSale } = salesSlice.actions;
export default salesSlice.reducer;
