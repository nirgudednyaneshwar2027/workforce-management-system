
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";

import App from "./App";
import store from "./redux/store";
import authInitializer from "./redux/authInitializer";

import "bootstrap/dist/css/bootstrap.min.css";
import GlobalLoader from "./components/commen/GlobalLoader";
import ToastProvider from "./components/notifications/ToastProvider";
const initializeApp = async () => {
  await authInitializer();

  ReactDOM.createRoot(
    document.getElementById("root")
  ).render(
    <React.StrictMode>
      <Provider store={store}>
        <BrowserRouter>
        <GlobalLoader />
        <ToastProvider />
          <App />
        </BrowserRouter>
      </Provider>
    </React.StrictMode>
  );
};

initializeApp();
