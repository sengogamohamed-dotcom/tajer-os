import { ORDER_STATUSES } from "../config.js";

const toNumber = (value) => {
  const next = Number(value);
  return Number.isFinite(next) ? next : 0;
};

export const normalizeOrderInput = (formData) => ({
  clientName: String(formData.get("clientName") || "").trim(),
  phone: String(formData.get("phone") || "").trim(),
  wilaya: String(formData.get("wilaya") || "").trim(),
  status: ORDER_STATUSES.includes(formData.get("status")) ? formData.get("status") : "pending",
  price: toNumber(formData.get("price")),
});

export const validateOrder = (order) => {
  const errors = [];
  if (!order.clientName) errors.push("Client name is required.");
  if (!order.phone) errors.push("Phone is required.");
  if (!order.wilaya) errors.push("Wilaya is required.");
  if (order.price <= 0) errors.push("Price must be greater than zero.");
  return errors;
};

export const calculateOrderProfit = (order) => {
  if (order.status === "returned") return 0;
  if (order.status !== "delivered") return 0;
  return Number(order.price || 0);
};

export const filterOrders = (orders, { query = "", status = "all" }) => {
  const normalizedQuery = query.trim().toLowerCase();
  return orders.filter((order) => {
    const matchesStatus = status === "all" || order.status === status;
    const haystack = [order.clientName, order.phone, order.wilaya].join(" ").toLowerCase();
    return matchesStatus && (!normalizedQuery || haystack.includes(normalizedQuery));
  });
};
