import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export const fetchEfficiencyRegionThunk = createAsyncThunk(
    "efficiencyRegion/fetchEfficiencyRegion",
    async (_, { rejectWithValue }) => {
        try {
            const res = await axios.get(
                `${import.meta.env.VITE_API_URL}/api/efficiency/get-regions`,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                        "Content-Type": "application/json",
                    },
                }
            );
            if (res.status === 201 || res.status === 200) {
                return res.data?.regions;
            } else {
                return rejectWithValue("Unexpected response");
            }
        } catch (error) {
            return rejectWithValue(error?.message || "Something went wrong");
        }
    }
);

const efficiencyRegionSlice = createSlice({
    name: "efficiencyRegion",
    initialState: {
        regionList: null,
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchEfficiencyRegionThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchEfficiencyRegionThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.regionList = action.payload;
            })
            .addCase(fetchEfficiencyRegionThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const selectEfficiencyRegion = (state) => state.efficiencyRegionList.regionList;
export const selectEfficiencyRegionLoading = (state) => state.efficiencyRegionList.loading;
export const selectEfficiencyRegionError = (state) => state.efficiencyRegionList.error;

export default efficiencyRegionSlice.reducer;
