export const buildInsights = (metrics) => {
  if (metrics.orderCount === 0) {
    return [
      {
        title: "Connect real order flow",
        detail: "Your secure Supabase workspace is ready. Add orders to start building operational history.",
      },
      {
        title: "Track unit economics early",
        detail: "Capture product, delivery, and ads costs for each order so profit stays visible from day one.",
      },
    ];
  }

  const insights = [];
  if (metrics.returnRate >= 20) {
    insights.push({
      title: "Return rate needs attention",
      detail: "Review product pages, confirmation calls, and delivery partners before increasing ad spend.",
    });
  }

  if (metrics.adsCost > 0 && metrics.totalProfit / metrics.adsCost < 1.5) {
    insights.push({
      title: "Ads efficiency is thin",
      detail: "Profit is not far enough above ads cost. Consider pausing weak products or improving offer pricing.",
    });
  }

  if (metrics.averageProfit > 0) {
    insights.push({
      title: "Profitable delivered orders",
      detail: `Average delivered-order profit is ${Math.round(metrics.averageProfit).toLocaleString()} DZD.`,
    });
  }

  return insights.length
    ? insights
    : [
        {
          title: "Clean operating baseline",
          detail: "Orders are being tracked with enough cost detail to support real analytics later.",
        },
      ];
};
