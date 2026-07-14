import React from "react";
import { createRoot } from "react-dom/client";
import "../index.css";
import "./brand.css";
import StyleTile from "./StyleTile";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <StyleTile />
  </React.StrictMode>
);
