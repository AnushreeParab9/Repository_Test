import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import axios from 'axios';

const initialState = {
    sectors: null,
    sectorList: null,
    loading: false,
    error: null,
};

export const fetchSectorsThunk = createAsyncThunk(
    'sector/fetchSector',
    async (_, { rejectWithValue }) => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/sectors`, {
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

export const fetchSectorsNoAuthThunk = createAsyncThunk(
    'sector/fetchSectorNoAuth',
    async (_, { rejectWithValue }) => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/get-sector-list`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            }
            );
            if (res.data.success) {
                return res.data.data?.filter(i => i?.isActive == 1);
            } else {
                return rejectWithValue("Unexpected response");
            }
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || "Some error occurred");
        }
    }
);

const sectorsSlice = createSlice({
    name: 'sectors',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchSectorsThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchSectorsNoAuthThunk.fulfilled, (state, action) => {
                state.sectorList = action.payload;
            })
            .addCase(fetchSectorsThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.sectors = action.payload;
            })
            .addCase(fetchSectorsThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    }
});

export const selectSectors = (state) => state.sectorsList.sectors;
export const selectSectorsList = (state) => state.sectorsList.sectorList;
export const selectSectorsLoading = (state) => state.sectorsList.loading;
export const selectSectorsError = (state) => state.sectorsList.error;

export default sectorsSlice.reducer;
