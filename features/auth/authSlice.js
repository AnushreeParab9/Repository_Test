import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  user: null,
  token: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    login: (state, action) => {
      // Set the user and token in the state and local storage
      state.user = action.payload.user;
      state.token = action.payload.token;

      window.localStorage.setItem(
        'user',
        JSON.stringify(action.payload.user)
      );
      window.localStorage.setItem(
        'token',
        action.payload.token
      );
    },
    setToken: (state, action) => {
      // Set the user and token in the state and local storage
      state.token = action.payload.token;

      window.localStorage.setItem(
        'token',
        action.payload.token
      );
    },
    logout: (state) => initialState,
    updateUser: (state, action) => {
      state.user = action.payload.user;
      window.localStorage.setItem(
        'user',
        JSON.stringify(action.payload.user)
      );
    },
  },
});

export const { login, setToken, logout, updateUser } = authSlice.actions;
export default authSlice.reducer;
