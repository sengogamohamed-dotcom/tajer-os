import {
  dashboardKpis,
  insightList,
  orderModal,
  ordersTable,
  ordersToolbar,
  profitCalculator,
  profitHistory,
} from "./components.js";
import { escapeHtml, formatCurrency } from "./formatters.js";

export const renderLayout = ({ orders, metrics, insights, uiState, profitResult, profitHistoryItems, user }) => `
  <aside class="sidebar">
    <div class="brand">
      <div class="brand-mark">T</div>
      <div>
        <h1>Tajer OS</h1>
        <p>Commerce operations</p>
      </div>
    </div>
    <nav class="nav" aria-label="Main">
      ${navButton("dashboard", "01", "Dashboard", uiState.activeView)}
      ${navButton("orders", "02", "Orders", uiState.activeView)}
      ${navButton("profit", "03", "Profit Lab", uiState.activeView)}
      ${navButton("analytics", "04", "Analytics", uiState.activeView)}
    </nav>
  </aside>
  <main class="main">
    <header class="topbar">
      <div>
        <p class="eyebrow">Production SaaS workspace</p>
        <h2 class="page-title">Profit clarity for Algerian e-commerce sellers.</h2>
        <p class="page-subtitle">
          Manage orders, calculate profit, and read business signals from one focused operations dashboard.
        </p>
      </div>
      <div class="actions">
        <span class="user-badge">${escapeHtml(user.email)}</span>
        <button class="button" type="button" id="export-json">Export JSON</button>
        <button class="button primary" type="button" id="open-order-modal">New order</button>
        <button class="button" type="button" id="sign-out">Sign out</button>
      </div>
    </header>

    ${uiState.error ? `<div class="message error-message">${escapeHtml(uiState.error)}</div>` : ""}
    ${uiState.isLoading ? loadingBar() : ""}

    <section class="grid kpi-grid" aria-label="KPIs">
      ${dashboardKpis(metrics)}
    </section>

    ${renderActiveView({ orders, metrics, insights, uiState, profitResult, profitHistoryItems })}
    ${orderModal({ isOpen: uiState.isModalOpen })}
  </main>
`;

const navButton = (view, index, label, activeView) => `
  <button class="nav-button ${activeView === view ? "active" : ""}" type="button" data-view="${view}">
    <span class="nav-icon">${index}</span> ${label}
  </button>
`;

const loadingBar = () => `
  <div class="loading-bar" aria-label="Loading">
    <span></span>
  </div>
`;

const ordersPanel = (orders, uiState, className = "orders-card") => `
  <article class="card ${className}">
    <div class="card-header">
      <div>
        <h3 class="card-title">Orders</h3>
        <p class="card-note">Search, filter, update fulfillment status, and delete orders.</p>
      </div>
    </div>
    ${ordersToolbar(uiState)}
    ${ordersTable(orders)}
  </article>
`;

const analyticsPanel = (metrics) => `
  <article class="card">
    <div class="card-header">
      <div>
        <h3 class="card-title">Analytics</h3>
        <p class="card-note">Status distribution and operating summary.</p>
      </div>
      <strong>${formatCurrency(metrics.revenue)}</strong>
    </div>
    <div class="panel">
      <canvas id="status-chart" class="chart" aria-label="Order status chart"></canvas>
    </div>
  </article>
`;

const insightsPanel = (insights) => `
  <article class="card">
    <div class="card-header">
      <div>
        <h3 class="card-title">Smart insights</h3>
        <p class="card-note">Rule-based stage-one insights from real metrics.</p>
      </div>
    </div>
    <div class="panel">${insightList(insights)}</div>
  </article>
`;

const profitHistoryPanel = (profitHistoryItems) => `
  <article class="card">
    <div class="card-header">
      <div>
        <h3 class="card-title">Saved profit calculations</h3>
        <p class="card-note">Stored in Supabase per authenticated user.</p>
      </div>
    </div>
    ${profitHistory(profitHistoryItems)}
  </article>
`;

const renderActiveView = ({ orders, metrics, insights, uiState, profitResult, profitHistoryItems }) => {
  if (uiState.activeView === "orders") {
    return `<section class="grid content-grid view-enter">${ordersPanel(orders, uiState)}</section>`;
  }

  if (uiState.activeView === "profit") {
    return `
      <section class="grid content-grid view-enter">
        ${profitCalculator({ calculator: uiState.calculator, result: profitResult })}
        ${profitHistoryPanel(profitHistoryItems)}
      </section>
    `;
  }

  if (uiState.activeView === "analytics") {
    return `
      <section class="grid content-grid view-enter">
        ${analyticsPanel(metrics)}
        ${insightsPanel(insights)}
      </section>
    `;
  }

  return `
    <section class="grid content-grid view-enter">
      ${profitCalculator({ calculator: uiState.calculator, result: profitResult })}
      ${ordersPanel(orders, uiState)}
      ${analyticsPanel(metrics)}
      ${insightsPanel(insights)}
    </section>
  `;
};

export const renderAuthLayout = ({ mode = "login", message = "" }) => `
  <main class="auth-shell">
    <section class="auth-card card">
      <div class="brand auth-brand">
        <div class="brand-mark">T</div>
        <div>
          <h1>Tajer OS</h1>
          <p>Secure commerce operations</p>
        </div>
      </div>
      <div class="card-header">
        <div>
          <h2 class="card-title">${mode === "signup" ? "Create your workspace" : "Welcome back"}</h2>
          <p class="card-note">Email/password authentication powered by Supabase Auth.</p>
        </div>
      </div>
      <form class="panel form-grid auth-form" id="auth-form">
        <div class="field full">
          <label for="auth-email">Email</label>
          <input id="auth-email" name="email" type="email" autocomplete="email" required />
        </div>
        <div class="field full">
          <label for="auth-password">Password</label>
          <input id="auth-password" name="password" type="password" autocomplete="current-password" minlength="6" required />
        </div>
        ${message ? `<p class="message">${escapeHtml(message)}</p>` : ""}
        <button class="button primary full" type="submit">${mode === "signup" ? "Create account" : "Login"}</button>
        <button class="button full" type="button" id="switch-auth-mode">
          ${mode === "signup" ? "Use existing account" : "Create account"}
        </button>
      </form>
    </section>
  </main>
`;

export const renderSetupLayout = () => `
  <main class="auth-shell">
    <section class="auth-card card">
      <div class="brand auth-brand">
        <div class="brand-mark">T</div>
        <div>
          <h1>Tajer OS</h1>
          <p>Supabase setup required</p>
        </div>
      </div>
      <div class="panel">
        <h2 class="page-title setup-title">Connect Supabase</h2>
        <p class="page-subtitle">
          Add your project URL and anon key in <code>src/env.js</code>, then run the SQL in <code>supabase/schema.sql</code>.
        </p>
      </div>
    </section>
  </main>
`;
