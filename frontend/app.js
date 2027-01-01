const app = document.querySelector("#app");
const toast = document.querySelector("#toast");
const tokenKey = "upay_token";
const userKey = "upay_user";

let user = JSON.parse(localStorage.getItem(userKey) || "null");

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

async function api(path, options = {}) {
  const token = localStorage.getItem(tokenKey);
  const response = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Something went wrong");
  return data;
}

function escapeHtml(value) {
  const element = document.createElement("div");
  element.textContent = value ?? "";
  return element.innerHTML;
}

function authScreen(mode = "login") {
  app.innerHTML = `
    <div class="auth-shell">
      <section class="auth-art">
        <div class="brand"><span class="brand-mark">U</span><span>UPAY</span></div>
        <div class="auth-copy">
          <h1>Payments,<br>made simple.</h1>
          <p>Send money, track spending and manage your wallet in one friendly place.</p>
        </div>
      </section>
      <section class="auth-form-wrap">
        <form class="auth-card" id="authForm">
          <h2>${mode === "login" ? "Welcome back" : "Create account"}</h2>
          <p class="subtitle">${mode === "login" ? "Sign in to continue to UPAY" : "Set up your UPAY wallet"}</p>
          ${mode === "register" ? `
            <div class="field"><label for="name">Full name</label><input id="name" name="name" autocomplete="name" required></div>
            <div class="field"><label for="phone">Phone number</label><input id="phone" name="phone" inputmode="tel" autocomplete="tel" required></div>
          ` : ""}
          <div class="field"><label for="email">Email address</label><input id="email" name="email" type="email" autocomplete="email" required></div>
          ${mode === "login" ? "" : ""}
          <div class="field"><label for="password">Password</label><input id="password" name="password" type="password" minlength="8" autocomplete="${mode === "login" ? "current-password" : "new-password"}" required></div>
          <button class="primary-btn" type="submit">${mode === "login" ? "Sign in" : "Create account"}</button>
          <p class="auth-switch">${mode === "login" ? "New to UPAY?" : "Already have an account?"}
            <button class="link-btn" type="button" id="switchMode">${mode === "login" ? "Create account" : "Sign in"}</button>
          </p>
        </form>
      </section>
    </div>
  `;

  document.querySelector("#switchMode").addEventListener("click", () => authScreen(mode === "login" ? "register" : "login"));
  document.querySelector("#authForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const button = event.currentTarget.querySelector('button[type="submit"]');
    button.disabled = true;

    try {
      if (mode === "register") {
        const result = await api("/api/auth/register", {
          method: "POST",
          body: JSON.stringify({
            name: form.get("name"),
            email: form.get("email"),
            phone: form.get("phone"),
            password: form.get("password"),
          }),
        });
        saveSession(result);
        showToast("Your UPAY wallet is ready");
        renderDashboard();
      } else {
        const result = await api("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({
            emailorPhone: form.get("email"),
            password: form.get("password"),
          }),
        });
        saveSession(result);
        showToast(`Welcome back, ${result.name}`);
        renderDashboard();
      }
    } catch (error) {
      showToast(error.message);
    } finally {
      button.disabled = false;
    }
  });
}

function saveSession(result) {
  localStorage.setItem(tokenKey, result.token);
  user = result;
  localStorage.setItem(userKey, JSON.stringify(result));
}

function formatMoney(paise) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format((paise || 0) / 100);
}

async function renderDashboard() {
  app.innerHTML = `
    <div class="app-shell">
      <header class="topbar">
        <div class="brand"><span class="brand-mark">U</span><span>UPAY</span></div>
        <div class="top-actions">
          <button class="avatar" id="profileButton" title="Profile">${escapeHtml((user?.name || "U").charAt(0).toUpperCase())}</button>
        </div>
      </header>
      <div class="dashboard">
        <div class="welcome-row">
          <div><h1>Hello, ${escapeHtml(user?.name?.split(" ")[0] || "there")}</h1><p>Manage your money with confidence</p></div>
        </div>
        <section class="balance-card">
          <div><span class="balance-label">Available balance</span><span class="balance-amount" id="balanceAmount">Loading...</span></div>
          <div class="balance-actions">
            <button type="button" id="addMoneyButton">+ Add money</button>
            <button type="button" id="sendMoneyButton">Send money</button>
          </div>
        </section>
        <section class="quick-grid">
          <button class="quick-action" id="quickSend"><span class="quick-icon">↗</span>Send money</button>
          <button class="quick-action" id="quickReceive"><span class="quick-icon">↙</span>Receive money</button>
          <button class="quick-action" id="quickAdd"><span class="quick-icon">＋</span>Add to wallet</button>
          <button class="quick-action" id="quickMpin"><span class="quick-icon">◆</span>Set MPIN</button>
        </section>
        <section class="section-card">
          <div class="section-header"><h2>Recent activity</h2><button class="link-btn" id="refreshTransactions">Refresh</button></div>
          <div id="transactions"><div class="empty">Loading transactions...</div></div>
        </section>
      </div>
      <nav class="bottom-nav" aria-label="Primary navigation">
        <button class="active"><span>⌂</span>Home</button>
        <button id="navSend"><span>↗</span>Send</button>
        <button id="navHistory"><span>◷</span>Activity</button>
        <button id="navProfile"><span>○</span>Profile</button>
      </nav>
    </div>
  `;

  document.querySelector("#sendMoneyButton").addEventListener("click", sendMoneyModal);
  document.querySelector("#quickSend").addEventListener("click", sendMoneyModal);
  document.querySelector("#navSend").addEventListener("click", sendMoneyModal);
  document.querySelector("#addMoneyButton").addEventListener("click", addMoneyModal);
  document.querySelector("#quickAdd").addEventListener("click", addMoneyModal);
  document.querySelector("#quickMpin").addEventListener("click", mpinModal);
  document.querySelector("#profileButton").addEventListener("click", profileModal);
  document.querySelector("#navProfile").addEventListener("click", profileModal);
  document.querySelector("#quickReceive").addEventListener("click", () => showToast(`UPI ID: ${user.upiId || user.upiID || "Not available"}`));
  document.querySelector("#refreshTransactions").addEventListener("click", loadTransactions);
  document.querySelector("#navHistory").addEventListener("click", () => document.querySelector(".section-card").scrollIntoView({ behavior: "smooth" }));

  await Promise.all([loadBalance(), loadTransactions()]);
}

async function loadBalance() {
  try {
    const data = await api("/api/wallet/balance");
    document.querySelector("#balanceAmount").textContent = formatMoney(data.balance);
  } catch (error) {
    if (error.message.toLowerCase().includes("authorized")) logout();
    else showToast(error.message);
  }
}

async function loadTransactions() {
  const container = document.querySelector("#transactions");
  if (!container) return;
  container.innerHTML = '<div class="empty">Loading transactions...</div>';

  try {
    const data = await api("/api/wallet/history");
    if (!data.transactions?.length) {
      container.innerHTML = '<div class="empty">No transactions yet</div>';
      return;
    }

    container.innerHTML = data.transactions.slice(0, 8).map((transaction) => {
      const senderId = typeof transaction.sender === "object" ? transaction.sender._id : transaction.sender;
      const isSent = String(senderId) === String(user._id);
      const other = isSent
        ? (transaction.receiver?.name || "Receiver")
        : (transaction.sender?.name || "Sender");

      return `
        <div class="transaction-row">
          <div class="transaction-icon">${isSent ? "↗" : "↙"}</div>
          <div>
            <div class="transaction-name">${escapeHtml(isSent ? `Sent to ${other}` : `Received from ${other}`)}</div>
            <div class="transaction-meta">${escapeHtml(transaction.description || "UPAY transfer")} · ${new Date(transaction.createdAt).toLocaleDateString("en-IN", { day: "numeric", month:"short" })}</div>
          </div>
          <div class="transaction-amount ${isSent ? "" : "positive"}">${isSent ? "-" : "+"}${formatMoney(transaction.amount)}</div>
        </div>
      `;
    }).join("");
  } catch (error) {
    container.innerHTML = `<div class="empty">${escapeHtml(error.message)}</div>`;
  }
}

function openModal(title, fields, submitLabel, submitHandler) {
  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop";
  backdrop.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true">
      <div class="modal-header"><h2>${escapeHtml(title)}</h2><button class="close-btn" type="button" aria-label="Close">×</button></div>
      <form id="modalForm">${fields}<div class="modal-actions"><button class="primary-btn" type="submit">${escapeHtml(submitLabel)}</button></div></form>
    </div>
  `;
  document.body.appendChild(backdrop);
  backdrop.querySelector(".close-btn").addEventListener("click", () => backdrop.remove());
  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) backdrop.remove();
  });
  backdrop.querySelector("#modalForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = event.currentTarget.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      await submitHandler(new FormData(event.currentTarget));
      backdrop.remove();
    } catch (error) {
      showToast(error.message);
    } finally {
      button.disabled = false;
    }
  });
  backdrop.querySelector("input")?.focus();
}

function sendMoneyModal() {
  openModal("Send money", `
    <div class="field"><label for="receiver">UPI ID or user ID</label><input id="receiver" name="receiver" placeholder="name@phonepe" required></div>
    <div class="field"><label for="amount">Amount</label><input id="amount" name="amount" type="number" min="1" step="1" placeholder="Amount in rupees" required></div>
    <div class="field"><label for="mpin">4-digit MPIN</label><input id="mpin" name="mpin" type="password" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" required></div>
  `, "Send securely", async (form) => {
    await api("/api/transactions/send", {
      method: "POST",
      body: JSON.stringify({
        receiverId: form.get("receiver").trim(),
        amount: Math.round(Number(form.get("amount")) * 100),
        mpin: form.get("mpin"),
      }),
    });
    showToast("Money sent successfully");
    await Promise.all([loadBalance(), loadTransactions()]);
  });
}

function addMoneyModal() {
  openModal("Add money", `
    <div class="field"><label for="amount">Amount</label><input id="amount" name="amount" type="number" min="1" max="10000" step="1" placeholder="Amount in rupees" required></div>
  `, "Add to wallet", async (form) => {
    await api("/api/wallet/add-money", {
      method: "POST",
      body: JSON.stringify({ amount: Math.round(Number(form.get("amount")) * 100) }),
    });
    showToast("Money added to wallet");
    await Promise.all([loadBalance(), loadTransactions()]);
  });
}

function mpinModal() {
  openModal("Set MPIN", `
    <div class="field"><label for="mpin">4-digit MPIN</label><input id="mpin" name="mpin" type="password" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" required></div>
  `, "Save MPIN", async (form) => {
    await api("/api/auth/set-mpin", {
      method: "POST",
      body: JSON.stringify({ mpin: form.get("mpin") }),
    });
    showToast("MPIN saved securely");
  });
}

async function profileModal() {
  try {
    const profile = await api("/api/auth/profile", { method: "POST" });
    openModal("My profile", `
      <div class="field"><label>Name</label><input value="${escapeHtml(profile.name)}" readonly></div>
      <div class="field"><label>Email</label><input value="${escapeHtml(profile.email)}" readonly></div>
      <div class="field"><label>Phone</label><input value="${escapeHtml(profile.phone)}" readonly></div>
      <div class="field"><label>UPI ID</label><input value="${escapeHtml(profile.upiID || profile.upiId || "")}" readonly></div>
      <button class="secondary-btn" type="button" id="logoutButton" style="margin-top:8px">Sign out</button>
    `, "Close", async () => {});
    setTimeout(() => {
      document.querySelector("#logoutButton")?.addEventListener("click", () => {
        document.querySelector(".modal-backdrop")?.remove();
        logout();
      });
    });
  } catch (error) {
    showToast(error.message);
  }
}

function logout() {
  localStorage.removeItem(tokenKey);
  localStorage.removeItem(userKey);
  user = null;
  authScreen("login");
}

if (localStorage.getItem(tokenKey) && user) renderDashboard();
else authScreen("login");
