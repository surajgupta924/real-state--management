import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const fetchNotifications = createAsyncThunk('notification/fetch', async () => {
  const { data } = await api.get('/notifications');
  return data.data;
});

const notificationSlice = createSlice({
  name: 'notification',
  initialState: { items: [], unreadCount: 0, loading: false },
  extraReducers: (builder) => {
    builder.addCase(fetchNotifications.fulfilled, (state, action) => {
      state.items = action.payload.notifications;
      state.unreadCount = action.payload.unreadCount;
    });
  },
});

export default notificationSlice.reducer;
