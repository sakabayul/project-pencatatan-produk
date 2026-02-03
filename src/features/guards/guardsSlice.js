import { createSlice } from "@reduxjs/toolkit";
import { loadState, saveState } from "@/utils/localStorage";

const STORAGE_KEY = "guards_data";

const initialState = loadState(STORAGE_KEY);

const guardsSlice = createSlice({
  name: "guards",
  initialState,
  reducers: {
    addGuard(state, action) {
      state.push(action.payload);
      saveState(STORAGE_KEY, state);
    },
    updateGuard(state, action) {
      const index = state.findIndex((g) => g.id === action.payload.id);
      if (index !== -1) state[index] = action.payload;
      saveState(STORAGE_KEY, state);
    },
    deleteGuard(state, action) {
      const filtered = state.filter((g) => g.id !== action.payload);
      saveState(STORAGE_KEY, filtered);
      return filtered;
    },
  },
});

export const { addGuard, updateGuard, deleteGuard } = guardsSlice.actions;
export default guardsSlice.reducer;
