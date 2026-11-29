let cart = {};
let orderHistory = [];
let extraCustomers = [];
let lastOrderIndex = -1;
let verifying = false;

const customerSelect = document.getElementById("customerSelect");
const customerInfo = document.getElementById("customerInfo");
const productList = document.getElementById("productList");
const summary = document.getElementById("summary");
const errorMsg = document.getElementById("errorMsg");
const placeOrderBtn = document.getElementById("placeOrderBtn");

const nameInput = document.getElementById("nameInput");
const addressInput = document.getElementById("addressInput");
const cityInput = document.getElementById("cityInput");

const verifyCard = document.getElementById("verifyCard");
const progressBar = document.getElementById("progressBar");
const stepList = document.getElementById("stepList");
const result = document.getElementById("result");
const scoreNumber = document.getElementById("scoreNumber");
const meterFill = document.getElementById("meterFill");
const verdictText = document.getElementById("verdictText");
const reasonList = document.getElementById("reasonList");
const confirmBtn = document.getElementById("confirmBtn");
const editBtn = document.getElementById("editBtn");

const rulePanel = document.getElementById("rulePanel");
const safeInput = document.getElementById("safeInput");
const riskyInput = document.getElementById("riskyInput");
const limitMsg = document.getElementById("limitMsg");
const previewBox = document.getElementById("previewBox");

const historyTable = document.getElementById("historyTable");

const newName = document.getElementById("newName");
const newCity = document.getElementById("newCity");
const userMsg = document.getElementById("userMsg");
const customerTable = document.getElementById("customerTable");

const formatMoney = amount => `Rs ${amount.toLocaleString("en-IN")}`;

const escapeHtml = text =>
  String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function showTab(tabName) {
  ["checkout", "rules", "history", "users"].forEach(name => {
    document.getElementById(`page-${name}`).classList.toggle("hidden", name !== tabName);
    document.getElementById(`tab-${name}`).classList.toggle("active", name === tabName);
  });

  if (tabName === "rules") {
    updatePreview();
  }
}

function saveData() {
  try {
    localStorage.setItem("tc_customers", JSON.stringify(extraCustomers));
    localStorage.setItem("tc_history", JSON.stringify(orderHistory));
  } catch (error) {
    console.log("Could not save data", error);
  }
}

function loadData() {
  try {
    const savedCustomers = localStorage.getItem("tc_customers");
    if (savedCustomers) {
      extraCustomers = JSON.parse(savedCustomers);
      extraCustomers.forEach(user => customers.push(user));
    }

    const savedHistory = localStorage.getItem("tc_history");
    if (savedHistory) {
      orderHistory = JSON.parse(savedHistory);
      orderHistory.forEach(order => {
        if (order.status === "Pending") {
          order.status = "Cancelled";
        }
      });
    }
  } catch (error) {
    console.log("Could not load data", error);
  }
}

function fillCustomerDropdown() {
  const oldValue = customerSelect.value;
  customerSelect.innerHTML = "";

  customers.forEach(customer => {
    const option = document.createElement("option");
    option.value = customer.id;
    option.textContent = customer.name;
    customerSelect.appendChild(option);
  });

  if (oldValue) {
    customerSelect.value = oldValue;
  }
}

function withStats(customer) {
  const accountAgeDays = customer.createdAt
    ? Math.floor((Date.now() - customer.createdAt) / 86400000)
    : customer.accountAgeDays;

  const confirmedOrders = orderHistory.filter(
    order => order.customerId === customer.id && order.status === "Confirmed"
  ).length;

  return {
    ...customer,
    accountAgeDays,
    previousOrders: customer.previousOrders + confirmedOrders
  };
}

function getSelectedCustomer() {
  const customer = customers.find(item => item.id === customerSelect.value) || customers[0];
  return withStats(customer);
}

function showCustomerInfo() {
  const customer = getSelectedCustomer();
  customerInfo.textContent =
    `Saved city: ${customer.savedCity} | Account age: ${customer.accountAgeDays} days | Previous orders: ${customer.previousOrders}`;
}

function onCustomerChange() {
  showCustomerInfo();
  if (!verifying) {
    resetVerification();
  }
}

function renderProducts() {
  productList.innerHTML = "";

  products.forEach(product => {
    const qty = cart[product.id] || 0;
    const row = document.createElement("div");
    row.className = "product-row";
    row.innerHTML = `
      <div>
        <strong>${product.name}</strong>
        <div class="muted">${formatMoney(product.price)}</div>
      </div>
      <div class="qty-box">
        <button onclick="changeQty('${product.id}', -1)">-</button>
        <span>${qty}</span>
        <button onclick="changeQty('${product.id}', 1)">+</button>
      </div>`;
    productList.appendChild(row);
  });
}

function changeQty(productId, change) {
  if (verifying) {
    return;
  }

  const newQty = Math.max(0, (cart[productId] || 0) + change);

  if (newQty === 0) {
    delete cart[productId];
  } else {
    cart[productId] = newQty;
  }

  resetVerification();
  renderProducts();
  renderSummary();
}

function buildOrder() {
  const items = [];
  let totalItems = 0;
  let totalAmount = 0;

  products.forEach(product => {
    const qty = cart[product.id];
    if (qty) {
      items.push({ product, qty });
      totalItems += qty;
      totalAmount += product.price * qty;
    }
  });

  return {
    customer: getSelectedCustomer(),
    items,
    totalItems,
    totalAmount,
    city: cityInput.value.trim()
  };
}

function renderSummary() {
  const order = buildOrder();

  if (order.items.length === 0) {
    summary.innerHTML = '<p class="muted">Your cart is empty. Add some products.</p>';
    return;
  }

  let html = "";
  order.items.forEach(item => {
    html += `
      <div class="summary-row">
        <span>${item.product.name} x ${item.qty}</span>
        <span>${formatMoney(item.product.price * item.qty)}</span>
      </div>`;
  });
  html += `
    <div class="summary-row total">
      <span>Total (${order.totalItems} items)</span>
      <span>${formatMoney(order.totalAmount)}</span>
    </div>`;
  summary.innerHTML = html;
}

function loadScenario(scenarioName) {
  if (verifying) {
    return;
  }

  const scenario = scenarios[scenarioName];

  customerSelect.value = scenario.customerId;
  cart = { ...scenario.cart };
  nameInput.value = scenario.name;
  addressInput.value = scenario.address;
  cityInput.value = scenario.city;

  showCustomerInfo();
  renderProducts();
  renderSummary();
  resetVerification();
}

function cancelPendingOrder() {
  const lastOrder = orderHistory[lastOrderIndex];
  if (lastOrder && lastOrder.status === "Pending") {
    lastOrder.status = "Cancelled";
    saveData();
    renderHistory();
  }
}

function resetVerification() {
  cancelPendingOrder();
  verifyCard.classList.add("hidden");
  result.classList.add("hidden");
  stepList.innerHTML = "";
  progressBar.style.width = "0%";
  placeOrderBtn.disabled = false;
}

async function startVerification() {
  errorMsg.textContent = "";
  const order = buildOrder();

  if (order.items.length === 0) {
    errorMsg.textContent = "Add at least one product to the cart first.";
    return;
  }
  if (!order.city || !nameInput.value.trim() || !addressInput.value.trim()) {
    errorMsg.textContent = "Please fill in name, address and city.";
    return;
  }

  cancelPendingOrder();

  verifying = true;
  placeOrderBtn.disabled = true;
  verifyCard.classList.remove("hidden");
  result.classList.add("hidden");
  stepList.innerHTML = "";
  progressBar.style.width = "0%";

  const risk = calculateRisk(order);

  for (let i = 0; i < risk.results.length; i++) {
    const step = risk.results[i];

    const li = document.createElement("li");
    li.className = "checking";
    li.textContent = `${step.name} ...`;
    stepList.appendChild(li);

    await sleep(700);

    if (step.triggered) {
      li.className = "flag";
      li.textContent = `${step.name}: flagged (+${step.points})`;
    } else {
      li.className = "pass";
      li.textContent = `${step.name}: passed`;
    }

    progressBar.style.width = `${((i + 1) / risk.results.length) * 100}%`;
  }

  await sleep(400);
  verifying = false;
  showResult(order, risk);
}

function showResult(order, risk) {
  const verdict = getVerdict(risk.score);

  scoreNumber.textContent = risk.score;
  meterFill.style.width = `${risk.score}%`;
  meterFill.className = verdict.type;
  verdictText.textContent = verdict.text;
  verdictText.className = `verdict ${verdict.type}`;

  const triggeredSteps = risk.results.filter(step => step.triggered);
  if (triggeredSteps.length === 0) {
    reasonList.innerHTML = "<li>No risk signals found.</li>";
  } else {
    reasonList.innerHTML = triggeredSteps
      .map(step => `<li>+${step.points}: ${step.reason}</li>`)
      .join("");
  }

  if (verdict.type === "risky") {
    confirmBtn.classList.add("hidden");
  } else {
    confirmBtn.classList.remove("hidden");
    confirmBtn.textContent = verdict.type === "review" ? "Confirm anyway" : "Confirm order";
  }

  result.classList.remove("hidden");
  addToHistory(order, risk, verdict);
}

function confirmOrder() {
  const lastOrder = orderHistory[lastOrderIndex];
  if (!lastOrder || lastOrder.status !== "Pending") {
    return;
  }

  lastOrder.status = "Confirmed";
  saveData();
  renderHistory();
  showCustomerInfo();
  renderCustomerTable();

  verdictText.className = "verdict safe";
  verdictText.textContent = "Order confirmed. Thank you!";
  reasonList.innerHTML = "";
  confirmBtn.classList.add("hidden");
  placeOrderBtn.disabled = false;

  cart = {};
  renderProducts();
  renderSummary();
}

function editOrder() {
  resetVerification();
  window.scrollTo(0, 0);
}

function addToHistory(order, risk, verdict) {
  orderHistory.push({
    time: new Date().toLocaleString(),
    customerId: order.customer.id,
    customer: order.customer.name,
    items: order.totalItems,
    amount: order.totalAmount,
    score: risk.score,
    verdict: verdict.type,
    status: verdict.type === "risky" ? "Held" : "Pending"
  });

  lastOrderIndex = orderHistory.length - 1;
  saveData();
  renderHistory();
}

function renderHistory() {
  if (orderHistory.length === 0) {
    historyTable.innerHTML =
      '<p class="muted">No orders yet. Place an order from the Checkout tab.</p>';
    return;
  }

  let rows = "";
  orderHistory.forEach((order, index) => {
    rows = `
      <tr>
        <td>${index + 1}</td>
        <td>${order.time}</td>
        <td>${escapeHtml(order.customer)}</td>
        <td>${order.items}</td>
        <td>${formatMoney(order.amount)}</td>
        <td>${order.score}</td>
        <td><span class="tag ${order.verdict}">${order.verdict}</span></td>
        <td>${order.status}</td>
      </tr>` + rows;
  });

  historyTable.innerHTML = `
    <table>
      <tr>
        <th>#</th><th>Time</th><th>Customer</th><th>Items</th>
        <th>Amount</th><th>Score</th><th>Verdict</th><th>Status</th>
      </tr>
      ${rows}
    </table>`;
}

function clearHistory() {
  if (!confirm("Clear the entire order history?")) {
    return;
  }

  orderHistory = [];
  lastOrderIndex = -1;
  saveData();
  renderHistory();
  showCustomerInfo();
  renderCustomerTable();
}

function buildRulePanel() {
  rulePanel.innerHTML = "";

  rules.forEach((rule, index) => {
    const row = document.createElement("div");
    row.className = "rule-row";
    row.innerHTML = `
      <div class="rule-name">${rule.name}</div>
      <input type="range" min="0" max="50" value="${rule.points}"
        oninput="changePoints(${index}, this.value)">
      <span class="rule-points" id="points${index}">${rule.points}</span>`;
    rulePanel.appendChild(row);
  });

  safeInput.value = safeLimit;
  riskyInput.value = riskyLimit;
}

function changePoints(index, value) {
  rules[index].points = Number(value);
  document.getElementById(`points${index}`).textContent = value;
  updatePreview();
}

function changeLimits() {
  const safe = Number(safeInput.value);
  const risky = Number(riskyInput.value);

  if (safe >= risky) {
    limitMsg.textContent = "The safe limit must be lower than the risky limit.";
    return;
  }

  limitMsg.textContent = "";
  safeLimit = safe;
  riskyLimit = risky;
  updatePreview();
}

function resetPoints() {
  rules.forEach((rule, index) => {
    rule.points = defaultPoints[index];
  });
  safeLimit = 30;
  riskyLimit = 60;
  limitMsg.textContent = "";
  buildRulePanel();
  updatePreview();
}

function updatePreview() {
  const order = buildOrder();

  if (order.items.length === 0) {
    previewBox.textContent = "Add items to the cart in the Checkout tab to see a live score here.";
    return;
  }

  const risk = calculateRisk(order);
  const verdict = getVerdict(risk.score);
  previewBox.textContent = `Current cart score: ${risk.score} / 100 (${verdict.type})`;
}

function addUser() {
  const userName = newName.value.trim();
  const city = newCity.value.trim();

  if (!userName || !city) {
    userMsg.textContent = "Name and city are required.";
    userMsg.className = "error";
    return;
  }

  const user = {
    id: `c${customers.length + 1}`,
    name: userName,
    savedCity: city,
    createdAt: Date.now(),
    previousOrders: 0
  };

  customers.push(user);
  extraCustomers.push(user);
  saveData();

  fillCustomerDropdown();
  customerSelect.value = user.id;
  showCustomerInfo();
  renderCustomerTable();

  newName.value = "";
  newCity.value = "";
  userMsg.textContent = `${userName} has been added. You can now select them in the Checkout tab.`;
  userMsg.className = "ok";
}

function renderCustomerTable() {
  const rows = customers
    .map(withStats)
    .map(customer => `
      <tr>
        <td>${escapeHtml(customer.name)}</td>
        <td>${escapeHtml(customer.savedCity)}</td>
        <td>${customer.accountAgeDays}</td>
        <td>${customer.previousOrders}</td>
      </tr>`)
    .join("");

  customerTable.innerHTML = `
    <table>
      <tr><th>Name</th><th>Saved city</th><th>Account age (days)</th><th>Previous orders</th></tr>
      ${rows}
    </table>`;
}

function init() {
  loadData();
  fillCustomerDropdown();

  customerSelect.addEventListener("change", onCustomerChange);
  [nameInput, addressInput, cityInput].forEach(input => {
    input.addEventListener("input", () => {
      if (!verifying) {
        resetVerification();
      }
    });
  });
  placeOrderBtn.addEventListener("click", startVerification);
  confirmBtn.addEventListener("click", confirmOrder);
  editBtn.addEventListener("click", editOrder);

  showCustomerInfo();
  renderProducts();
  renderSummary();
  buildRulePanel();
  renderHistory();
  renderCustomerTable();
}

init();
