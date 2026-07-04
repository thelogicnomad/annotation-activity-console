import { configureStore } from "@reduxjs/toolkit";
import tasksReducer from "@/modules/tasks/store/tasksSlice";

export const store = configureStore({
  reducer: {
    tasks: tasksReducer,
  },
  // Ensure middleware is configured if needed (defaults are fine)
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
