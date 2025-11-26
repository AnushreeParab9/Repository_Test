import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export const fetchEfficiencyUtilityThunk = createAsyncThunk(
    "efficiencyUtility/fetchEfficiencyUtility",
    async (_, { rejectWithValue }) => {
        try {
            const res = await axios.get(
                `${import.meta.env.VITE_API_URL}/api/efficiency/get-utilities`,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                        "Content-Type": "application/json",
                    },
                }
            );
            if (res.status === 201 || res.status === 200) {
                return res.data?.utilities;
            } else {
                return rejectWithValue("Unexpected response");
            }
        } catch (error) {
            return rejectWithValue(error?.message || "Something went wrong");
        }
    }
);

const efficiencysUtilitySlice = createSlice({
    name: "efficiencyUtility",
    initialState: {
        utilityList: null,
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchEfficiencyUtilityThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchEfficiencyUtilityThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.utilityList = action.payload;
            })
            .addCase(fetchEfficiencyUtilityThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const selectEfficiencyUtility = (state) => state.efficiencyUtilityList.utilityList;
export const selectEfficiencyUtilityLoading = (state) => state.efficiencyUtilityList.loading;
export const selectEfficiencyUtilityError = (state) => state.efficiencyUtilityList.error;

export default efficiencysUtilitySlice.reducer;
