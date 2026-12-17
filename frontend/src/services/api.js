
import axios from "axios";
import store  from "../redux/store";
import {
  loginSuccess,
  logout,
} from "../redux/slices/authSlice";

const axiosInstance = axios.create({
  baseURL: "http://localhost:3000/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Refresh queue variables
let isRefreshing = false;
let failedQueue = [];

// Process waiting requests
const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

// 1. REQUEST INTERCEPTOR
axiosInstance.interceptors.request.use(
  (config) => {
    const state = store.getState();
    const accessToken = state.auth?.accessToken;

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// 2. RESPONSE INTERCEPTOR
axiosInstance.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes("/auth/refresh") &&
      !originalRequest.url?.includes("/auth/login") &&
      !originalRequest.url?.includes("/auth/logout")
    ) {
      // Mark request as already retried
      originalRequest._retry = true;

      // If refresh is already running, wait for it
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;

          return axiosInstance(originalRequest);
        });
      }

      // Start refresh process
      isRefreshing = true;

      try {
        const response = await axiosInstance.post("/auth/refresh");

        const newAccessToken = response.data.accessToken;

        if (!newAccessToken) {
          throw new Error("New access token not received");
        }

        // Update Redux
        store.dispatch(
          loginSuccess({
            user: store.getState().auth.user,
            accessToken: newAccessToken,
          })
        );

        // Resolve waiting requests
        processQueue(null, newAccessToken);

        // Retry original request
        originalRequest.headers.Authorization =
          `Bearer ${newAccessToken}`;

        return axiosInstance(originalRequest);

      } catch (refreshError) {
        // Reject waiting requests
        processQueue(refreshError, null);

        // Clear authentication
        store.dispatch(logout());

        return Promise.reject(refreshError);

      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
