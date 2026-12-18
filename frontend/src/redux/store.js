import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./slices/authSlice";
import loaderReducer from "./slices/loaderSlice";
const store = configureStore({
  reducer: {
    auth: authReducer,
    loader: loaderReducer,
  },
});

export default store;
