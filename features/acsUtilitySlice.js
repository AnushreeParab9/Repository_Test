import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export const fetchACSUtilityThunk = createAsyncThunk(
    "acsUtility/fetchACSUtility",
    async (_, { rejectWithValue }) => {
        try {
            const res = await axios.get(
                `${import.meta.env.VITE_API_URL}/api/acs/get-utilities`,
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

const acsUtilitySlice = createSlice({
    name: "acsUtility",
    initialState: {
        utilityList: null,
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchACSUtilityThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchACSUtilityThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.utilityList = action.payload;
            })
            .addCase(fetchACSUtilityThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const selectACSUtility = (state) => state.acsUtilityList.utilityList;
export const selectACSUtilityLoading = (state) => state.acsUtilityList.loading;
export const selectACSUtilityError = (state) => state.acsUtilityList.error;

export default acsUtilitySlice.reducer;
