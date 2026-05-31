import { APP_CONFIG } from "../config.js";

export const formatCurrency = (value) =>
  `${Math.round(Number(value || 0)).toLocaleString("en-DZ")} ${APP_CONFIG.currency}`;

export const formatPercent = (value) => `${Number(value || 0).toFixed(1)}%`;

export const formatStatus = (status) =>
  String(status || "pending")
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

export const escapeHtml = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
