import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const fetchProperties = createAsyncThunk('property/fetchAll', async (params) => {
  const { data } = await api.get('/properties', { params });
  return data.data;
});

export const fetchFeatured = createAsyncThunk('property/fetchFeatured', async () => {
  const { data } = await api.get('/properties/featured');
  return data.data.properties;
});

export const fetchPropertyById = createAsyncThunk('property/fetchById', async (id) => {
  const { data } = await api.get(`/properties/${id}`);
  return data.data;
});

const propertySlice = createSlice({
  name: 'property',
  initialState: {
    properties: [],
    featured: [],
    current: null,
    similar: [],
    pagination: {},
    loading: false,
    error: null,
  },
  reducers: { clearCurrent: (state) => { state.current = null; state.similar = []; } },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProperties.pending, (state) => { state.loading = true; })
      .addCase(fetchProperties.fulfilled, (state, action) => {
        state.loading = false;
        state.properties = action.payload.properties;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchProperties.rejected, (state, action) => { state.loading = false; state.error = action.error.message; })
      .addCase(fetchFeatured.fulfilled, (state, action) => { state.featured = action.payload; })
      .addCase(fetchPropertyById.pending, (state) => { state.loading = true; })
      .addCase(fetchPropertyById.fulfilled, (state, action) => {
        state.loading = false;
        state.current = action.payload.property;
        state.similar = action.payload.similar;
      });
  },
});

export const { clearCurrent } = propertySlice.actions;
export default propertySlice.reducer;
