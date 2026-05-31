import { isSupabaseConfigured } from "./config.js";
import { SupabaseAuthRepository } from "./data/authRepository.js";
import { SupabaseOrderRepository } from "./data/orderRepository.js";
import { SupabaseProfitRepository } from "./data/profitRepository.js";
import { getSupabaseClient } from "./data/supabaseClient.js";
import { buildInsights } from "./domain/insights.js";
import { buildMetrics } from "./domain/metrics.js";
import { filterOrders, normalizeOrderInput, validateOrder } from "./domain/orders.js";
import { DEFAULT_PROFIT_INPUTS, calculateProfit } from "./domain/profitCalculator.js";
import { drawStatusChart } from "./ui/chart.js";
import { profitInsightCards, profitResultCards } from "./ui/components.js";
import { renderAuthLayout, renderLayout, renderSetupLayout } from "./ui/layout.js";

const root = document.querySelector("#app");
let supabaseClient;
let authRepository;
let orderRepository;
let profitRepository;
let unsubscribeOrders;
let currentSession;

const uiState = {
  activeView: window.location.hash.replace("#", "") || "dashboard",
  query: "",
  status: "all",
  isModalOpen: false,
  calculator: { ...DEFAULT_PROFIT_INPUTS },
  authMode: "login",
  message: "",
  error: "",
  isLoading: false,
};

const appData = {
  orders: [],
  profitHistoryItems: [],
};

const downloadJson = (filename, data) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
};

const setView = async (view) => {
  uiState.activeView = view;
  window.history.replaceState(null, "", `#${view}`);
  await render();
};

const runAction = async (action) => {
  uiState.error = "";
  uiState.isLoading = true;
  await render();

  try {
    await action();
  } catch (error) {
    uiState.error = error.message || "Something went wrong.";
  } finally {
    uiState.isLoading = false;
    await loadData();
    await render();
  }
};

const loadData = async () => {
  if (!currentSession) return;
  const [orders, profitHistoryItems] = await Promise.all([orderRepository.list(), profitRepository.list()]);
  appData.orders = orders;
  appData.profitHistoryItems = profitHistoryItems;
};

const bindEvents = async (orders) => {
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => setView(button.dataset.view));
  });

  document.querySelector("#orders-search").addEventListener("input", async (event) => {
    uiState.query = event.target.value;
    await render();
    document.querySelector("#orders-search").focus();
  });

  document.querySelector("#orders-status-filter").addEventListener("change", async (event) => {
    uiState.status = event.target.value;
    await render();
  });

  document.querySelectorAll("[data-profit-input]").forEach((input) => {
    input.addEventListener("input", (event) => {
      uiState.calculator[event.target.name] = event.target.value;
      const result = calculateProfit(uiState.calculator);
      document.querySelector("#profit-results").innerHTML = profitResultCards(result);
      document.querySelector("#profit-insights").innerHTML = profitInsightCards(result.insights);
    });
  });

  document.querySelector("#save-profit-calculation").addEventListener("click", async () => {
    await runAction(async () => {
      const result = calculateProfit(uiState.calculator);
      await profitRepository.create(uiState.calculator, result);
    });
  });

  document.querySelector("#open-order-modal").addEventListener("click", async () => {
    uiState.isModalOpen = true;
    await render();
    document.querySelector("#clientName")?.focus();
  });

  document.querySelectorAll("[data-close-modal]").forEach((button) => {
    button.addEventListener("click", async () => {
      uiState.isModalOpen = false;
      await render();
    });
  });

  document.querySelector("#order-modal").addEventListener("click", async (event) => {
    if (event.target.id === "order-modal") {
      uiState.isModalOpen = false;
      await render();
    }
  });

  document.querySelector("#order-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const order = normalizeOrderInput(new FormData(event.currentTarget));
    const errors = validateOrder(order);
    if (errors.length) {
      window.alert(errors.join("\n"));
      return;
    }
    await runAction(async () => {
      await orderRepository.create(order);
      uiState.isModalOpen = false;
    });
  });

  document.querySelectorAll("[data-status-order]").forEach((select) => {
    select.addEventListener("change", async () => {
      await runAction(() => orderRepository.update(select.dataset.statusOrder, { status: select.value }));
    });
  });

  document.querySelectorAll("[data-delete-order]").forEach((button) => {
    button.addEventListener("click", async () => {
      await runAction(() => orderRepository.remove(button.dataset.deleteOrder));
    });
  });

  document.querySelector("#export-json").addEventListener("click", () => {
    downloadJson("tajer-os-orders.json", orders);
  });

  document.querySelector("#sign-out").addEventListener("click", async () => {
    await runAction(() => authRepository.signOut());
  });
};

async function render() {
  if (!isSupabaseConfigured()) {
    root.innerHTML = renderSetupLayout();
    return;
  }

  if (!currentSession) {
    root.innerHTML = renderAuthLayout({ mode: uiState.authMode, message: uiState.message });
    bindAuthEvents();
    return;
  }

  const orders = appData.orders;
  const profitHistoryItems = appData.profitHistoryItems;
  const visibleOrders = filterOrders(orders, uiState);
  const metrics = buildMetrics(orders);
  const insights = buildInsights(metrics);
  const profitResult = calculateProfit(uiState.calculator);
  root.innerHTML = renderLayout({
    orders: visibleOrders,
    metrics,
    insights,
    uiState,
    profitResult,
    profitHistoryItems,
    user: currentSession.user,
  });
  await bindEvents(orders);
  const chart = document.querySelector("#status-chart");
  if (chart) drawStatusChart(chart, orders);
}

window.addEventListener("resize", () => {
  const chart = document.querySelector("#status-chart");
  if (chart) drawStatusChart(chart, appData.orders);
});

window.addEventListener("hashchange", async () => {
  uiState.activeView = window.location.hash.replace("#", "") || "dashboard";
  await render();
});

const bindAuthEvents = () => {
  document.querySelector("#switch-auth-mode").addEventListener("click", async () => {
    uiState.authMode = uiState.authMode === "login" ? "signup" : "login";
    uiState.message = "";
    await render();
  });

  document.querySelector("#auth-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    try {
      if (uiState.authMode === "signup") {
        await authRepository.signUp(form.get("email"), form.get("password"));
        uiState.message = "Account created. Check your email if confirmation is enabled.";
      } else {
        await authRepository.signIn(form.get("email"), form.get("password"));
      }
    } catch (error) {
      uiState.message = error.message;
      await render();
    }
  });
};

const boot = async () => {
  if (!isSupabaseConfigured()) {
    await render();
    return;
  }

  supabaseClient = getSupabaseClient();
  authRepository = new SupabaseAuthRepository(supabaseClient);
  currentSession = await authRepository.getSession();

  authRepository.onAuthStateChange(async (session) => {
    currentSession = session;
    if (unsubscribeOrders) unsubscribeOrders();
    if (session) {
      orderRepository = new SupabaseOrderRepository(supabaseClient, session.user.id);
      profitRepository = new SupabaseProfitRepository(supabaseClient, session.user.id);
      await loadData();
      unsubscribeOrders = orderRepository.subscribe(async () => {
        await loadData();
        await render();
      });
    } else {
      appData.orders = [];
      appData.profitHistoryItems = [];
    }
    await render();
  });

  if (currentSession) {
    orderRepository = new SupabaseOrderRepository(supabaseClient, currentSession.user.id);
    profitRepository = new SupabaseProfitRepository(supabaseClient, currentSession.user.id);
    await loadData();
    unsubscribeOrders = orderRepository.subscribe(async () => {
      await loadData();
      await render();
    });
  }

  await render();
};

boot().catch((error) => {
  root.innerHTML = renderAuthLayout({ mode: "login", message: error.message });
});
