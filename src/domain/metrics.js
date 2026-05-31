import { calculateOrderProfit } from "./orders.js";

const sum = (items, selector) => items.reduce((total, item) => total + selector(item), 0);

export const buildMetrics = (orders) => {
  const delivered = orders.filter((order) => order.status === "delivered");
  const returned = orders.filter((order) => order.status === "returned");
  const totalProfit = sum(orders, calculateOrderProfit);
  const adsCost = 0;
  const revenue = sum(delivered, (order) => Number(order.price || 0));
  const returnRate = orders.length ? (returned.length / orders.length) * 100 : 0;
  const averageProfit = delivered.length ? totalProfit / delivered.length : 0;

  return {
    totalProfit,
    adsCost,
    revenue,
    averageProfit,
    orderCount: orders.length,
    deliveredCount: delivered.length,
    returnedCount: returned.length,
    returnRate,
  };
};

export const buildStatusSummary = (orders) => {
  const statusCounts = new Map();
  for (const order of orders) {
    statusCounts.set(order.status, (statusCounts.get(order.status) || 0) + 1);
  }
  return Array.from(statusCounts.entries()).map(([status, count]) => ({ status, count }));
};
