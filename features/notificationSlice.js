import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

import axios from '../utils/axios';
import { postRequest } from '../utils/http';

const initialState = {
    notifications: null,
    loading: false,
    error: null,
    pagination: null
};

export const fetchNotificationThunk = createAsyncThunk(
    'notification/fetchNotifications',
    async (payload, { rejectWithValue }) => {
        try {
            const res = await postRequest(`get-crawl-alarm-list`, payload);
            if (res.status === 200) {
                return res.data
            } else {
                return rejectWithValue("Unexpected response");
            }
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || "Some error occurred");
        }
    }
);

const notificationsSlice = createSlice({
    name: 'notification',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchNotificationThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchNotificationThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.notifications = action.payload?.data?.map(val => ({ ...val, date: val?.created_at?.split("T")[0]?.split("-")?.reverse()?.join("-") }));
                state.pagination = action.payload?.pagination;
            })

            .addCase(fetchNotificationThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    }
});

export const selectNotificatios = (state) => state.notificationsList.sources;
export const selectNotificatiosLoading = (state) => state.notificationsList.loading;
export const selectNotificatiosError = (state) => state.notificationsList.error;

export default notificationsSlice.reducer;
