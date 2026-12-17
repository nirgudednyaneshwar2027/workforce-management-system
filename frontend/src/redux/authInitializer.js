
import axios from "axios";
import store from "./store";
import {
  loginSuccess,
  logout,
} from "./slices/authSlice";

const authInitializer = async () => {
  try {
    const response = await axios.post(
      "http://localhost:3000/api/auth/refresh",
      {},
      {
        withCredentials: true,
      }
    );

    store.dispatch(
      loginSuccess({
        user: response.data.user,
        accessToken: response.data.accessToken,
      })
    );

  } catch (error) {
    store.dispatch(logout());
  }
};

export default authInitializer;
