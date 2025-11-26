import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export const fetchEfficiencyStateThunk = createAsyncThunk(
    "efficiencyState/fetchEfficiencyState",
    async (_, { rejectWithValue }) => {
        try {
            const res = await axios.get(
                `${import.meta.env.VITE_API_URL}/api/efficiency/get-state`,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`,
                        "Content-Type": "application/json",
                    },
                }
            );
            if (res.status === 201 || res.status === 200) {
                return res.data?.data;
            } else {
                return rejectWithValue("Unexpected response");
            }
        } catch (error) {
            return rejectWithValue(error?.message || "Something went wrong");
        }
    }
);

const efficiencyStateSlice = createSlice({
    name: "efficiencyState",
    initialState: {
        stateList: null,
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchEfficiencyStateThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchEfficiencyStateThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.stateList = action.payload;
            })
            .addCase(fetchEfficiencyStateThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const selectEfficiencyState = (state) => state.efficiencyStateList.stateList;
export const selectEfficiencyStateLoading = (state) => state.efficiencyStateList.loading;
export const selectEfficiencyStateError = (state) => state.efficiencyStateList.error;

export default efficiencyStateSlice.reducer;
