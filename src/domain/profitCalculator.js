export const DEFAULT_PROFIT_INPUTS = {
  productCost: 2500,
  sellingPrice: 4500,
  adsCost: 500,
  deliveryCost: 600,
  returnRate: 8,
};

const toMoney = (value) => {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : 0;
};

const toRate = (value) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.min(Math.max(number, 0), 100);
};

export const normalizeProfitInputs = (inputs) => ({
  productCost: toMoney(inputs.productCost),
  sellingPrice: toMoney(inputs.sellingPrice),
  adsCost: toMoney(inputs.adsCost),
  deliveryCost: toMoney(inputs.deliveryCost),
  returnRate: toRate(inputs.returnRate),
});

export const calculateProfit = (rawInputs) => {
  const inputs = normalizeProfitInputs(rawInputs);
  const successRate = 1 - inputs.returnRate / 100;
  const totalCost = inputs.productCost + inputs.adsCost + inputs.deliveryCost;
  const expectedRevenue = inputs.sellingPrice * successRate;
  const profitPerOrder = expectedRevenue - totalCost;
  const netProfit = profitPerOrder;
  const breakEvenPoint = successRate > 0 ? totalCost / successRate : 0;
  const roas = inputs.adsCost > 0 ? expectedRevenue / inputs.adsCost : 0;

  return {
    inputs,
    totalCost,
    expectedRevenue,
    profitPerOrder,
    netProfit,
    breakEvenPoint,
    roas,
    insights: buildProfitInsights({ profitPerOrder, roas, inputs }),
  };
};

const buildProfitInsights = ({ profitPerOrder, roas, inputs }) => {
  const insights = [];

  if (profitPerOrder > 0) {
    insights.push({
      tone: "positive",
      title: "Your business is profitable",
      detail: "The current unit economics generate positive expected profit per order.",
    });
  }

  if (inputs.adsCost > 0 && roas < 2) {
    insights.push({
      tone: "warning",
      title: "Ads cost is too high",
      detail: "ROAS is below 2.00x, so acquisition spend may be limiting your margin.",
    });
  }

  if (profitPerOrder < 0) {
    insights.push({
      tone: "negative",
      title: "You are losing money per order",
      detail: "Your expected revenue does not cover product, delivery, and ads costs.",
    });
  }

  return insights.length
    ? insights
    : [
        {
          tone: "neutral",
          title: "You are at break-even",
          detail: "Small price, return rate, or ads-cost changes will decide the margin.",
        },
      ];
};
