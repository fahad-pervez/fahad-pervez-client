import { createSlice } from "@reduxjs/toolkit";
import { jwtDecode } from "jwt-decode";

interface AuthState {
  user: { id: string; role: string; token: string } | null;
  isAuthenticated: boolean;
}

interface JwtPayload {
  id: string;
  role: string;
  exp: number;
  iat: number;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action) => {
      try {
        const decoded = jwtDecode<JwtPayload>(action.payload.token);
        state.user = { id: decoded.id, role: decoded.role, token: action.payload.token };
        state.isAuthenticated = true;
      } catch (error) {
        console.error("Invalid token:", error);
        state.user = null;
        state.isAuthenticated = false;
      }
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
    },
  },
});

export const { logout, setUser } = authSlice.actions;
export default authSlice.reducer;