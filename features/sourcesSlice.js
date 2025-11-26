import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import axios from '../utils/axios';

const initialState = {
    sources: [],
    loading: false,
    error: null,
};

export const fetchSourcesThunk = createAsyncThunk(
    'source/fetchSource',
    async (_, { rejectWithValue }) => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/get-sources`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            });
            if (res.status === 200) {
                // Fixed the isActive mapping logic
                return res.data?.data?.map(src => ({
                    ...src,
                    isActive: src.isActive == 1 ? 'Active' : 'Inactive'
                }));
            } else {
                return rejectWithValue("Unexpected response");
            }
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || "Some error occurred");
        }
    }
);

export const createSourceThunk = createAsyncThunk(
    'source/createSource',
    async (payload, { dispatch, rejectWithValue }) => {
        try {
            const res = await axios.post(
                `${import.meta.env.VITE_API_URL}/api/create-sources`,
                payload,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                        "Content-Type": "application/json",
                    },
                }
            );
            if (res.status === 201 || res.status === 200) {
                await dispatch(fetchSourcesThunk()).unwrap();
                return res.data;
            } else {
                return rejectWithValue("Unexpected response");
            }
        } catch (error) {
            return rejectWithValue(error?.error || error.response?.data?.message || "Some error occurred");
        }
    }
);

export const editSourceThunk = createAsyncThunk(
    'source/editSource',
    async (payload, { dispatch, rejectWithValue }) => {
        try {
            const res = await axios.post(
                `${import.meta.env.VITE_API_URL}/api/edit-source`,
                payload,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                        "Content-Type": "application/json",
                    },
                }
            );
            if (res.status === 201 || res.status === 200) {
                await dispatch(fetchSourcesThunk()).unwrap();
                return res.data;
            } else {
                return rejectWithValue("Unexpected response");
            }
        } catch (error) {
            return rejectWithValue(error?.error || error.response?.data?.message || "Some error occurred");
        }
    }
);

const sourcesSlice = createSlice({
    name: 'sources',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchSourcesThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchSourcesThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.sources = action.payload;
                state.error = null;
            })
            .addCase(fetchSourcesThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
    }
});

export const { clearSources } = sourcesSlice.actions;

export const selectSources = (state) => state.sourcesList.sources;
export const selectSourcesLoading = (state) => state.sourcesList.loading;
export const selectSourcesError = (state) => state.sourcesList.error;

export default sourcesSlice.reducer;