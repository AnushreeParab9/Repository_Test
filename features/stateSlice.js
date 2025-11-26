// src/features/statesSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { fetchStates } from "../utils/commonData";

// Async thunk
// export const fetchStates = createAsyncThunk(
//     "states/fetchStates",
//     async (countryId = "101", { rejectWithValue }) => {
//         try {
//             const response = await fetchStates(countryId);
//             if (!response) throw new Error("Failed to fetch states");
//             return response;
//         } catch (error) {
//             return rejectWithValue(error.message || "Something went wrong");
//         }
//     }
// );
export const fetchStatesWithDiscomThunk = createAsyncThunk(
    "states/fetchStatesWithDiscom",
    async (countryId = "101", { rejectWithValue }) => {
        try {
            const response = await fetchStates(countryId, { isForGraph: 1 });
            if (!response) throw new Error("Failed to fetch states");
            const uniqueByValue = Array.from(
                new Map(
                    response
                        .map(item => [item.value, item])
                ).values()
            );
            return uniqueByValue;
        } catch (error) {
            return rejectWithValue(error.message || "Something went wrong");
        }
    }
);

const statesSlice = createSlice({
    name: "states",
    initialState: {
        statesList: null,
        loading: false,
        error: null,
    },
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchStatesWithDiscomThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchStatesWithDiscomThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.statesList = action.payload;
            })
            .addCase(fetchStatesWithDiscomThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const selectStates = (state) => state.states.statesList;
export const selectStatesLoading = (state) => state.states.loading;
export const selectStatesError = (state) => state.states.error;

export default statesSlice.reducer;
