import { ORDER_STATUSES } from "../config.js";
import { formatCurrency, formatPercent, formatStatus, escapeHtml } from "./formatters.js";

export const kpiCard = ({ label, value, note, tone = "" }) => `
  <article class="card kpi-card">
    <div class="kpi-label">
      <span>${label}</span>
      <span>${tone}</span>
    </div>
    <div class="kpi-value">${value}</div>
    <div class="kpi-trend">${note}</div>
  </article>
`;

export const ordersToolbar = ({ query, status }) => `
  <div class="table-toolbar">
    <input id="orders-search" type="search" value="${escapeHtml(query)}" placeholder="Search by client, phone, or wilaya" autocomplete="off" />
    <select id="orders-status-filter">
      <option value="all"${status === "all" ? " selected" : ""}>All statuses</option>
      ${ORDER_STATUSES.map(
        (item) => `<option value="${item}"${status === item ? " selected" : ""}>${formatStatus(item)}</option>`,
      ).join("")}
    </select>
  </div>
`;

export const profitCalculator = ({ calculator, result }) => `
  <article class="card calculator-card" id="profit-calculator">
    <div class="card-header">
      <div>
        <h3 class="card-title">Profit calculator</h3>
        <p class="card-note">Live unit economics for one product or offer.</p>
      </div>
      <span class="status ${result.profitPerOrder > 0 ? "delivered" : result.profitPerOrder < 0 ? "returned" : ""}">
        ${result.profitPerOrder > 0 ? "Profitable" : result.profitPerOrder < 0 ? "Loss" : "Break-even"}
      </span>
    </div>
    <div class="calculator-layout">
      <form class="panel form-grid" id="profit-form">
        ${calculatorField("productCost", "Product cost", calculator.productCost)}
        ${calculatorField("sellingPrice", "Selling price", calculator.sellingPrice)}
        ${calculatorField("adsCost", "Ads cost", calculator.adsCost)}
        ${calculatorField("deliveryCost", "Delivery cost", calculator.deliveryCost)}
        <div class="field full">
          <label for="returnRate">Return rate %</label>
          <input id="returnRate" name="returnRate" type="number" min="0" max="100" step="1" value="${escapeHtml(calculator.returnRate)}" data-profit-input />
        </div>
      </form>
      <div class="panel calculator-results">
        <div id="profit-results">${profitResultCards(result)}</div>
        <div id="profit-insights">${profitInsightCards(result.insights)}</div>
        <button class="button primary" type="button" id="save-profit-calculation">Save calculation</button>
      </div>
    </div>
  </article>
`;

const calculatorField = (name, label, value) => `
  <div class="field">
    <label for="${name}">${label}</label>
    <input id="${name}" name="${name}" type="number" min="0" step="1" value="${escapeHtml(value)}" data-profit-input />
  </div>
`;

export const profitResultCards = (result) => `
  <div class="result-grid">
    ${resultCard("Net profit", formatCurrency(result.netProfit), "Expected profit after return rate")}
    ${resultCard("Profit per order", formatCurrency(result.profitPerOrder), "Unit margin for each order attempt")}
    ${resultCard("Break-even point", formatCurrency(result.breakEvenPoint), "Minimum selling price at this return rate")}
    ${resultCard("ROAS", `${result.roas.toFixed(2)}x`, "Expected revenue divided by ads cost")}
  </div>
`;

const resultCard = (label, value, note) => `
  <div class="result-card">
    <span>${label}</span>
    <strong>${value}</strong>
    <small>${note}</small>
  </div>
`;

export const profitInsightCards = (insights) => `
  <div class="profit-insight-grid">
    ${insights
      .map(
        (insight) => `
          <div class="profit-insight ${insight.tone}">
            <strong>${insight.title}</strong>
            <span>${insight.detail}</span>
          </div>
        `,
      )
      .join("")}
  </div>
`;

export const profitHistory = (items) => {
  if (!items.length) {
    return `
      <div class="empty compact">
        <div>
          <strong>No saved calculations</strong>
          Save your first profit calculation to track offer history.
        </div>
      </div>
    `;
  }

  return `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Saved</th>
            <th>Net profit</th>
            <th>Break-even</th>
            <th>ROAS</th>
          </tr>
        </thead>
        <tbody>
          ${items
            .map(
              (item) => `
                <tr>
                  <td>${new Date(item.createdAt).toLocaleDateString("en-DZ")}</td>
                  <td>${formatCurrency(item.netProfit)}</td>
                  <td>${formatCurrency(item.breakEvenPoint)}</td>
                  <td>${item.roas.toFixed(2)}x</td>
                </tr>
              `,
            )
            .join("")}
        </tbody>
      </table>
    </div>
  `;
};

export const orderModal = ({ isOpen }) => `
  <div class="modal-backdrop ${isOpen ? "open" : ""}" id="order-modal" aria-hidden="${isOpen ? "false" : "true"}">
    <section class="modal" role="dialog" aria-modal="true" aria-labelledby="order-modal-title">
      <div class="card-header">
        <div>
          <h3 class="card-title" id="order-modal-title">Add order</h3>
          <p class="card-note">Create an order in your secure Supabase workspace.</p>
        </div>
        <button class="button" type="button" data-close-modal>Close</button>
      </div>
      ${orderForm()}
    </section>
  </div>
`;

export const orderForm = () => `
  <form id="order-form" class="panel form-grid">
    <div class="field">
      <label for="clientName">Client name</label>
      <input id="clientName" name="clientName" placeholder="Client name" autocomplete="off" required />
    </div>
    <div class="field">
      <label for="phone">Phone</label>
      <input id="phone" name="phone" placeholder="05 00 00 00 00" autocomplete="off" required />
    </div>
    <div class="field full">
      <label for="wilaya">Wilaya</label>
      <input id="wilaya" name="wilaya" placeholder="Alger, Oran, Setif..." autocomplete="off" required />
    </div>
    <div class="field">
      <label for="price">Price</label>
      <input id="price" name="price" type="number" min="0" step="1" placeholder="0" required />
    </div>
    <div class="field">
      <label for="status">Status</label>
      <select id="status" name="status">
        ${ORDER_STATUSES.map((status) => `<option value="${status}">${formatStatus(status)}</option>`).join("")}
      </select>
    </div>
    <div class="modal-footer field full">
      <button class="button" type="button" data-close-modal>Cancel</button>
      <button class="button primary" type="submit">Add order</button>
    </div>
  </form>
`;

export const ordersTable = (orders) => {
  if (!orders.length) {
    return `
      <div class="empty">
        <div>
          <strong>No orders yet</strong>
          Add your first order to start managing fulfillment status.
        </div>
      </div>
    `;
  }

  return `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Customer</th>
            <th>Phone</th>
            <th>Wilaya</th>
            <th>Price</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          ${orders
            .map((order) => {
              return `
                <tr>
                  <td>${escapeHtml(order.clientName)}</td>
                  <td>${escapeHtml(order.phone)}</td>
                  <td>${escapeHtml(order.wilaya)}</td>
                  <td>${formatCurrency(order.price)}</td>
                  <td>
                    <select class="inline-select" data-status-order="${order.id}">
                      ${ORDER_STATUSES.map(
                        (status) =>
                          `<option value="${status}"${status === order.status ? " selected" : ""}>${formatStatus(status)}</option>`,
                      ).join("")}
                    </select>
                  </td>
                  <td>
                    <div class="row-actions">
                      <span class="status ${order.status}">${formatStatus(order.status)}</span>
                      <button class="button" type="button" data-delete-order="${order.id}">Delete</button>
                    </div>
                  </td>
                </tr>
              `;
            })
            .join("")}
        </tbody>
      </table>
    </div>
  `;
};

export const insightList = (insights) => `
  <ul class="insight-list">
    ${insights
      .map(
        (insight) => `
          <li class="insight">
            <strong>${insight.title}</strong>
      <span>${insight.detail}</span>
          </li>
        `,
      )
      .join("")}
  </ul>
`;

export const dashboardKpis = (metrics) =>
  [
    kpiCard({
      label: "Net profit",
      value: formatCurrency(metrics.totalProfit),
      note: "Delivered orders minus product, delivery, and ads costs",
      tone: metrics.totalProfit >= 0 ? "+" : "-",
    }),
    kpiCard({
      label: "Orders",
      value: metrics.orderCount.toLocaleString("en-DZ"),
      note: `${metrics.deliveredCount} delivered, ${metrics.returnedCount} returned`,
      tone: "#",
    }),
    kpiCard({
      label: "Return rate",
      value: formatPercent(metrics.returnRate),
      note: "Returned orders divided by active orders",
      tone: "%",
    }),
    kpiCard({
      label: "Ads cost",
      value: formatCurrency(metrics.adsCost),
      note: "Total acquisition spend tracked on orders",
      tone: "AD",
    }),
  ].join("");
