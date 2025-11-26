import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export const fetchATCUtilityThunk = createAsyncThunk(
    "atcUtility/fetchATCUtility",
    async (_, { rejectWithValue }) => {
        try {
            const res = await axios.get(
                `${import.meta.env.VITE_API_URL}/api/atc/get-utilities`,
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

const atcUtilitySlice = createSlice({
    name: "atcUtility",
    initialState: {
        utilityList: null,
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchATCUtilityThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchATCUtilityThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.utilityList = action.payload;
            })
            .addCase(fetchATCUtilityThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const selectATCUtility = (state) => state.atcUtilityList.utilityList;
export const selectATCUtilityLoading = (state) => state.atcUtilityList.loading;
export const selectATCUtilityError = (state) => state.atcUtilityList.error;

export default atcUtilitySlice.reducer;
