import toast from "react-hot-toast";
import { create } from "zustand";
import {
  loginApi,
  signupApi,
  type LoginPayload,
  type SignupPayload,
} from "../api/auth.api";
import { extractErrorMessage } from "../utils/extractErrorMessage";

interface AuthState {
  accessToken: string | null;
  isSigningUp: boolean;
  isLoggingIn: boolean;
  signupSuccessMessage: string | null;
  signupEmail: string | null;
  error: string | null;
  signup: (payload: SignupPayload) => Promise<boolean>;
  login: (payload: LoginPayload) => Promise<boolean>;
  clearError: () => void;
  resetSignupState: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  isSigningUp: false,
  isLoggingIn: false,
  signupSuccessMessage: null,
  signupEmail: null,
  error: null,

  signup: async (payload: SignupPayload) => {
    set({ isSigningUp: true, error: null, signupSuccessMessage: null });

    try {
      const data = await signupApi(payload);
      toast.success(data.message);
      set({
        isSigningUp: false,
        signupSuccessMessage: data.message,
        signupEmail: payload.email,
      });
      return true;
    } catch (err) {
      const errorMessage = extractErrorMessage(err);
      toast.error(errorMessage);
      set({
        isSigningUp: false,
        error: errorMessage,
      });
      return false;
    }
  },

  login: async (payload: LoginPayload) => {
    set({ isLoggingIn: true, error: null });

    try {
      const data = await loginApi(payload);
      toast.success("Logged in successfully");
      set({
        isLoggingIn: false,
        accessToken: data.accessToken,
      });
      return true;
    } catch (err) {
      const errorMessage = extractErrorMessage(err);
      toast.error(errorMessage);
      set({
        isLoggingIn: false,
        error: errorMessage,
      });
      return false;
    }
  },

  clearError: () => set({ error: null }),

  resetSignupState: () =>
    set({
      error: null,
      signupSuccessMessage: null,
      signupEmail: null,
    }),
}));
