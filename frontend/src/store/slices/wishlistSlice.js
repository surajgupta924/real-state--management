import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const fetchWishlist = createAsyncThunk('wishlist/fetch', async () => {
  const { data } = await api.get('/wishlist');
  return data.data.wishlist;
});

export const toggleWishlistItem = createAsyncThunk('wishlist/toggle', async (propertyId) => {
  const { data } = await api.post('/wishlist/toggle', { propertyId });
  return data.data;
});

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: { items: [], loading: false },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.fulfilled, (state, action) => { state.items = action.payload?.properties || []; })
      .addCase(toggleWishlistItem.fulfilled, (state, action) => {
        state.items = action.payload.wishlist?.properties || [];
      });
  },
});

export default wishlistSlice.reducer;
