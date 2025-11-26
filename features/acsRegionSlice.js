import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export const fetchACSRegionThunk = createAsyncThunk(
    "acsRegion/fetchACSRegion",
    async (_, { rejectWithValue }) => {
        try {
            const res = await axios.get(
                `${import.meta.env.VITE_API_URL}/api/acs/get-regions`,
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

const acsRegionSlice = createSlice({
    name: "acsRegion",
    initialState: {
        regionList: null,
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchACSRegionThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchACSRegionThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.regionList = action.payload;
            })
            .addCase(fetchACSRegionThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const selectACSRegion = (state) => state.acsRegionList.regionList;
export const selectACSRegionLoading = (state) => state.acsRegionList.loading;
export const selectACSRegionError = (state) => state.acsRegionList.error;

export default acsRegionSlice.reducer;
