
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  loadingCount: 0,
};

const loaderSlice = createSlice({
  name: "loader",
  initialState,

  reducers: {
    showLoader: (state) => {
      state.loadingCount += 1;
    },

    hideLoader: (state) => {
      if (state.loadingCount > 0) {
        state.loadingCount -= 1;
      }
    },

    resetLoader: (state) => {
      state.loadingCount = 0;
    },
  },
});

export const { showLoader, hideLoader, resetLoader } =
  loaderSlice.actions;

export default loaderSlice.reducer;
