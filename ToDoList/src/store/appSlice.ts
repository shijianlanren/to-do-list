import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface AppState {
  isLoggedIn: boolean;
}

const initialState: AppState = {
  isLoggedIn: false,
};

const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    login(state) {
      state.isLoggedIn = true;
    },
    logout(state) {
      state.isLoggedIn = false;
    },
  },
});

export const { login, logout } = appSlice.actions;
export default appSlice.reducer;
