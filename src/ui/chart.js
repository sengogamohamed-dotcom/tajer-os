import { buildStatusSummary } from "../domain/metrics.js";
import { formatStatus } from "./formatters.js";

export const drawStatusChart = (canvas, orders) => {
  const ctx = canvas.getContext("2d");
  const pixelRatio = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, Math.floor(rect.width * pixelRatio));
  canvas.height = Math.max(1, Math.floor(rect.height * pixelRatio));
  ctx.scale(pixelRatio, pixelRatio);
  ctx.clearRect(0, 0, rect.width, rect.height);

  const summary = buildStatusSummary(orders);
  if (!summary.length) {
    ctx.fillStyle = "#9aa4b5";
    ctx.font = "14px Inter, sans-serif";
    ctx.fillText("Analytics will appear after you add real orders.", 18, 42);
    return;
  }

  const max = Math.max(...summary.map((item) => item.count));
  const barHeight = 34;
  const gap = 16;
  const left = 112;

  summary.forEach((item, index) => {
    const y = 24 + index * (barHeight + gap);
    const width = ((rect.width - left - 28) * item.count) / max;

    ctx.fillStyle = "#9aa4b5";
    ctx.font = "13px Inter, sans-serif";
    ctx.fillText(formatStatus(item.status), 18, y + 22);

    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fillRect(left, y, rect.width - left - 20, barHeight);

    ctx.fillStyle = item.status === "returned" ? "#fb7185" : item.status === "delivered" ? "#22c55e" : "#38bdf8";
    ctx.fillRect(left, y, width, barHeight);

    ctx.fillStyle = "#f5f7fb";
    ctx.font = "700 13px Inter, sans-serif";
    ctx.fillText(String(item.count), left + width + 8, y + 22);
  });
};
