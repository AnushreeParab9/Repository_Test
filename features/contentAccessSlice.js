import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';

import axios from 'axios';

const initialState = {
    contentAccess: null,
    loading: false,
    error: null,
};

export const fetchContentAccessThunk = createAsyncThunk(
    'contentAccess/fetchContentAccess',
    async (_, { rejectWithValue }) => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/get-logged-in-user-details`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            });
            if (res.status == 200) {
                return res.data?.data;
            } else {
                return rejectWithValue("Unexpected response");
            }
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || "Some error occurred");
        }
    }
);

const contentAccesssSlice = createSlice({
    name: 'contentAccess',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchContentAccessThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchContentAccessThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.contentAccess = action.payload;
            })
            .addCase(fetchContentAccessThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    }
});

export const selectContentAccess = (state) => state.contentAccessList.contentAccess;
export const selectContentAccessLoading = (state) => state.contentAccessList.loading;
export const selectContentAccessError = (state) => state.contentAccessList.error;
export const selectFunctionalityAccess = (state) =>
    state.contentAccessList.contentAccess?.functionalityAccess || null;

// Recursively search functionality tree and match by path
const findPermissionByPath = (items, currentPath) => {
    if (!items || items.length === 0) return null;

    for (const item of items) {
        if (item.path === currentPath) {
            return item.permissions;
        }

        if (item.submenu?.length > 0) {
            const found = findPermissionByPath(item.submenu, currentPath);
            if (found) return found;
        }
    }

    return null;
};

export const selectPermissionsByCurrentPath = createSelector(
    [
        (state) => state.contentAccessList.contentAccess?.functionalityAccess || [],
        (_, currentPath) => currentPath
    ],
    (functionalityAccess, currentPath) => {
        return findPermissionByPath(functionalityAccess, currentPath);
    }
);


// Memoized selector
export const selectAccessByKey = createSelector(
    [selectFunctionalityAccess, (_, key) => key],
    (accessList, key) => accessList?.find((item) => item.key === key) || null
);

export default contentAccesssSlice.reducer;
