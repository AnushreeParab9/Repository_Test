import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export const fetchatcStateThunk = createAsyncThunk(
    "atcState/fetchatcState",
    async (_, { rejectWithValue }) => {
        try {
            const res = await axios.get(
                `${import.meta.env.VITE_API_URL}/api/atc/get-state`,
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

const atcStateSlice = createSlice({
    name: "atcState",
    initialState: {
        stateList: null,
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchatcStateThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchatcStateThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.stateList = action.payload;
            })
            .addCase(fetchatcStateThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const selectatcState = (state) => state.atcStateList.stateList;
export const selectatcStateLoading = (state) => state.atcStateList.loading;
export const selectatcStateError = (state) => state.atcStateList.error;

export default atcStateSlice.reducer;
