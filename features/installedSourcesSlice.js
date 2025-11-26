import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import axios from '../utils/axios';

const initialState = {
    sources: null,
    loading: false,
    error: null,
};

export const fetchInstalledCapacitySourcesThunk = createAsyncThunk(
    'installed-source/fetchInstalledCapacitySource',
    async (_, { rejectWithValue }) => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/install-capacity-sources`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            });
            if (res.status === 200) {
                // Fixed the isActive mapping logic
                return res.data?.data?.map(src => ({
                    ...src,
                    isActive: src.isActive ? 'Active' : 'Inactive'
                }));
            } else {
                return rejectWithValue("Unexpected response");
            }
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || "Some error occurred");
        }
    }
);

export const createInstalledCapacitySourceThunk = createAsyncThunk(
    'installed-source/createInstalledCapacitySource',
    async (payload, { dispatch, rejectWithValue }) => {
        try {
            const res = await axios.post(
                `${import.meta.env.VITE_API_URL}/api/install-capacity-sources`,
                payload,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                        "Content-Type": "application/json",
                    },
                }
            );
            if (res.status === 201 || res.status === 200) {
                await dispatch(fetchInstalledCapacitySourcesThunk()).unwrap();
                return res.data;
            } else {
                return rejectWithValue("Unexpected response");
            }
        } catch (error) {
            return rejectWithValue(error?.error || error.response?.data?.message || "Some error occurred");
        }
    }
);

export const editInstalledCapacitySourceThunk = createAsyncThunk(
    'installed-source/editInstalledCapacitySource',
    async (payload, { dispatch, rejectWithValue }) => {
        try {
            const res = await axios.post(
                `${import.meta.env.VITE_API_URL}/api/install-capacity-sources/${payload.id}`,
                { sourceName: payload.sourceName, isActive: payload.isActive },
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                        "Content-Type": "application/json",
                    },
                }
            );
            if (res.status === 201 || res.status === 200) {
                await dispatch(fetchInstalledCapacitySourcesThunk()).unwrap();
                return res.data;
            } else {
                return rejectWithValue("Unexpected response");
            }
        } catch (error) {
            return rejectWithValue(error?.error || error.response?.data?.message || "Some error occurred");
        }
    }
);

const installedCapacitySourcesSlice = createSlice({
    name: 'installed-source',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchInstalledCapacitySourcesThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchInstalledCapacitySourcesThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.sources = action.payload;
                state.error = null;
            })
            .addCase(fetchInstalledCapacitySourcesThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
    }
});

export const { clearSources } = installedCapacitySourcesSlice.actions;

export const selectInstalledCapacitySources = (state) => state.installedSources.sources;
export const selectInstalledCapacitySourcesLoading = (state) => state.installedSources.loading;
export const selectInstalledCapacitySourcesError = (state) => state.installedSources.error;

export default installedCapacitySourcesSlice.reducer;