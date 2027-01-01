import axios from "axios";

// one shared axios instance so I'm not repeating baseURL/timeout config in every service file
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:8080",
  timeout: 8000,
  headers: {
    "Content-Type": "application/json",
  },
});

// attach the token to outgoing requests when the user's logged in
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("asm_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// flatten every error down to error.message instead of digging through error.response.data everywhere
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // A 401 on a request that carried a token means the session is no longer valid.
    if (error.response?.status === 401 && error.config?.headers?.Authorization) {
      localStorage.removeItem("asm_token");
      localStorage.removeItem("asm_user");
      window.dispatchEvent(new Event("asm:session-expired"));
    }

    const message =
      error.response?.data?.message || error.message || "Something went wrong. Please try again.";
    return Promise.reject(new Error(message));
  }
);

export default api;
