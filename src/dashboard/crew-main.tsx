import React from "react";
import { createRoot } from "react-dom/client";
import "../index.css";
import "../marketing/brand.css";
import { DashLangProvider } from "./dash-i18n";
import CrewDashboard from "./CrewDashboard";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <DashLangProvider>
      <CrewDashboard />
    </DashLangProvider>
  </React.StrictMode>
);
