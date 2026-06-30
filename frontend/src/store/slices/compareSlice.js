import { createSlice } from '@reduxjs/toolkit';

const compareSlice = createSlice({
  name: 'compare',
  initialState: { properties: [] },
  reducers: {
    addToCompare: (state, action) => {
      if (state.properties.length >= 4) return;
      if (!state.properties.find((p) => p._id === action.payload._id)) {
        state.properties.push(action.payload);
      }
    },
    removeFromCompare: (state, action) => {
      state.properties = state.properties.filter((p) => p._id !== action.payload);
    },
    clearCompare: (state) => {
      state.properties = [];
    },
  },
});

export const { addToCompare, removeFromCompare, clearCompare } = compareSlice.actions;
export default compareSlice.reducer;
