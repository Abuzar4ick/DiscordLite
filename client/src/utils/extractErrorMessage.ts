import axios from "axios";

interface ApiErrorBody {
  error?: string;
}

export const extractErrorMessage = (err: unknown): string => {
  if (axios.isAxiosError<ApiErrorBody | string>(err)) {
    const data = err.response?.data;
    if (typeof data === "string" && data.trim()) {
      return data;
    }
    if (data && typeof data === "object" && typeof data.error === "string") {
      return data.error;
    }
    if (err.message) {
      return err.message;
    }
  }

  if (err instanceof Error && err.message) {
    return err.message;
  }

  return "Something went wrong. Please try again.";
};
