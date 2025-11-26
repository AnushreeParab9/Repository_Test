import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export const fetchATCRegionThunk = createAsyncThunk(
    "atcRegion/fetchATCRegion",
    async (_, { rejectWithValue }) => {
        try {
            const res = await axios.get(
                `${import.meta.env.VITE_API_URL}/api/atc/get-regions`,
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

const atcRegionSlice = createSlice({
    name: "atcRegion",
    initialState: {
        regionList: null,
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchATCRegionThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchATCRegionThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.regionList = action.payload;
            })
            .addCase(fetchATCRegionThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const selectATCRegion = (state) => state.atcRegionList.regionList;
export const selectATCRegionLoading = (state) => state.atcRegionList.loading;
export const selectATCRegionError = (state) => state.atcRegionList.error;

export default atcRegionSlice.reducer;
