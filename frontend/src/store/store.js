import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import compareReducer from './slices/compareSlice';
import uiReducer from './slices/uiSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    compare: compareReducer,
    ui: uiReducer,
  },
});

export default store;
