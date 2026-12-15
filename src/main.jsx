import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@mantine/core/styles.css";
import "./i18n";
import { DirectionProvider } from "@mantine/core";
import { locale, direction } from "./lib/locale";

import App from "./App";
import { AdminAuthProvider } from "./context/AdminAuthContext";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AdminAuthProvider>
      <DirectionProvider initialDirection={direction} detectDirection={false}><BrowserRouter basename={"/" + locale}>
        <App />
      </BrowserRouter></DirectionProvider>
    </AdminAuthProvider>
  </React.StrictMode>
);
