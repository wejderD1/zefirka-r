import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";

import {
  faArrowLeft,
  faArrowRight,
  faArrowDown,
  faBars,
  faCaretDown,
} from "@fortawesome/free-solid-svg-icons";
import { library } from "@fortawesome/fontawesome-svg-core";

import App from "./App";
import store from "./store";

import "./index.scss";
import "react-toastify/dist/ReactToastify.css";

const root = ReactDOM.createRoot(document.getElementById("root"));
library.add(faArrowLeft, faArrowRight, faArrowDown, faBars, faCaretDown);

root.render(
  <Provider store={store}>
    <App />
  </Provider>
);

// Register Service Worker for installable Mobile PWA (Android & iOS)
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    const swUrl = `${process.env.PUBLIC_URL || ""}/sw.js`;
    navigator.serviceWorker.register(swUrl).catch((err) => {
      console.warn("SW registration skipped:", err.message);
    });
  });
}
