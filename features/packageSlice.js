import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import axios from 'axios';

const initialState = {
    packages: null,
    loading: false,
    error: null,
};

export const fetchPackageThunk = createAsyncThunk(
    'package/fetchPackages',
    async (_, { rejectWithValue }) => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/get-content-access-type`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            });
            if (res.status === 200) {
                return res.data;
            } else {
                return rejectWithValue("Unexpected response");
            }
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || "Some error occurred");
        }
    }
);

const packagesSlice = createSlice({
    name: 'package',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchPackageThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchPackageThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.packages = action.payload;
            })
            .addCase(fetchPackageThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    }
});

export const selectPackages = (state) => state.packagesList.sources;
export const selectPackagesLoading = (state) => state.packagesList.loading;
export const selectPackagesError = (state) => state.packagesList.error;

export default packagesSlice.reducer;
