import { configureStore } from "@reduxjs/toolkit";
import productsReducer from "@/features/products/productsSlice";
import guardsReducer from "@/features/guards/guardsSlice";
import salesReducer from "@/features/sales/salesSlice";

export const store = configureStore({
  reducer: {
    products: productsReducer,
    guards: guardsReducer,
    sales: salesReducer,
  },
});
