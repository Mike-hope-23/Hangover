import React, { lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./styles.css";

// The admin is loaded only on /admin, so visitors never download it.
const Admin = lazy(() => import("./admin/Admin"));
const isAdmin = /^\/admin\/?$/.test(window.location.pathname);

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {isAdmin ? (
      <Suspense fallback={<p className="state">Φόρτωση…</p>}>
        <Admin />
      </Suspense>
    ) : (
      <App />
    )}
  </React.StrictMode>
);
