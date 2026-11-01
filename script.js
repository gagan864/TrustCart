// script.js
// Poora logic yahan hai: cart, rules engine, aur verification animation.

// ---------- 1. STATE (jo data badalta rehta hai) ----------
// cart ek object hai: { productId: quantity }
let cart = {};

// ---------- 2. HTML ELEMENTS ko pakadna ----------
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

// ---------- 3. RULES ENGINE ----------
// Har rule ek object hai:
//   name   -> animation mein dikhne wala naam
//   points -> trigger hone par kitna risk judega
//   check  -> function jo true/false deta hai (true = rule trigger hua)
//   reason -> user ko dikhane wali wajah
// Naya rule add karna ho to bas ek aur object daal do.
const rules = [
  {
    name: "Quantity check",
    points: 25,
    check: function (order) {
      // koi bhi ek item ki quantity 5 se zyada hai?
      return order.items.some(function (item) {
        return item.qty > 5;
      });
    },
    reason: "Ek hi item ki quantity 5 se zyada hai (unusual quantity)."
  },
  {
    name: "Total items check",
    points: 15,
    check: function (order) {
      return order.totalItems > 10;
    },
    reason: "Order mein 10 se zyada items hain."
  },
  {
    name: "Address match check",
    points: 35,
    check: function (order) {
      // shipping city aur account ki saved city alag hai?
      return order.city.toLowerCase() !== order.customer.savedCity.toLowerCase();
    },
    reason: "Shipping city account ki saved city se match nahi karti."
  },
  {
    name: "Account age check",
    points: 20,
    check: function (order) {
      return order.customer.accountAgeDays < 7;
    },
    reason: "Account 7 din se bhi naya hai."
  },
  {
    name: "Order value check",
    points: 20,
    check: function (order) {
      return order.totalAmount > 50000;
    },
    reason: "Order ki total value Rs 50,000 se zyada hai."
  }
];

// Saare rules chalao, score nikalo
function calculateRisk(order) {
  let score = 0;
  const results = [];

  rules.forEach(function (rule) {
    const triggered = rule.check(order);
    if (triggered) {
      score = score + rule.points;
    }
    results.push({
      name: rule.name,
      points: rule.points,
      triggered: triggered,
      reason: rule.reason
    });
  });

  if (score > 100) {
    score = 100;
  }
  return { score: score, results: results };
}

// Score ke hisaab se verdict
function getVerdict(score) {
  if (score < 30) {
    return { type: "safe", text: "Safe - order normal lag raha hai." };
  } else if (score < 60) {
    return { type: "review", text: "Review - kuch signals mile hain, manual check ho sakta hai." };
  } else {
    return { type: "risky", text: "Risky - order hold par rakha gaya hai." };
  }
}

// ---------- 4. CUSTOMER ----------
function showCustomerInfo() {
  const customer = getSelectedCustomer();
  customerInfo.textContent =
    "Saved city: " + customer.savedCity +
    " | Account age: " + customer.accountAgeDays + " days" +
    " | Previous orders: " + customer.previousOrders;
}

function getSelectedCustomer() {
  return customers.find(function (c) {
    return c.id === customerSelect.value;
  });
}

// ---------- 5. PRODUCTS aur CART ----------
function renderProducts() {
  productList.innerHTML = "";

  products.forEach(function (product) {
    const qty = cart[product.id] || 0;   // cart mein nahi hai to 0

    const row = document.createElement("div");
    row.className = "product-row";
    row.innerHTML =
      '<div><strong>' + product.name + '</strong>' +
      '<div class="muted">Rs ' + product.price + '</div></div>' +
      '<div class="qty-box">' +
      '<button data-id="' + product.id + '" data-change="-1">-</button>' +
      '<span>' + qty + '</span>' +
      '<button data-id="' + product.id + '" data-change="1">+</button>' +
      '</div>';

    productList.appendChild(row);
  });
}

// + aur - buttons ke click ko ek hi jagah handle kar rahe hain
productList.addEventListener("click", function (event) {
  const id = event.target.dataset.id;
  if (!id) return;                                  // button pe click nahi hua
  changeQty(id, Number(event.target.dataset.change));
});

function changeQty(productId, change) {
  const current = cart[productId] || 0;
  let newQty = current + change;
  if (newQty < 0) newQty = 0;

  if (newQty === 0) {
    delete cart[productId];       // 0 ho gaya to cart se hata do
  } else {
    cart[productId] = newQty;
  }

  renderProducts();
  renderSummary();
}

// Cart se order object banana (rules ko yahi chahiye)
function buildOrder() {
  const items = [];
  let totalItems = 0;
  let totalAmount = 0;

  products.forEach(function (product) {
    const qty = cart[product.id];
    if (qty) {
      items.push({ product: product, qty: qty });
      totalItems = totalItems + qty;
      totalAmount = totalAmount + product.price * qty;
    }
  });

  return {
    customer: getSelectedCustomer(),
    items: items,
    totalItems: totalItems,
    totalAmount: totalAmount,
    city: cityInput.value.trim()
  };
}

function renderSummary() {
  const order = buildOrder();

  if (order.items.length === 0) {
    summary.innerHTML = '<p class="muted">Cart khali hai. Products add karo.</p>';
    return;
  }

  let html = "";
  order.items.forEach(function (item) {
    html += '<div class="summary-row"><span>' + item.product.name +
            ' x ' + item.qty + '</span><span>Rs ' +
            item.product.price * item.qty + '</span></div>';
  });
  html += '<div class="summary-row total"><span>Total (' + order.totalItems +
          ' items)</span><span>Rs ' + order.totalAmount + '</span></div>';
  summary.innerHTML = html;
}

// ---------- 6. QUICK DEMO ----------
function loadScenario(name) {
  const s = scenarios[name];

  customerSelect.value = s.customerId;
  cart = Object.assign({}, s.cart);   // copy bana ke rakha, original na badle
  nameInput.value = s.name;
  addressInput.value = s.address;
  cityInput.value = s.city;

  showCustomerInfo();
  renderProducts();
  renderSummary();
  resetVerification();
}

// ---------- 7. VERIFICATION ANIMATION ----------
// sleep(ms) = itni der ruko. async/await ke saath use hota hai.
function sleep(ms) {
  return new Promise(function (resolve) {
    setTimeout(resolve, ms);
  });
}

function resetVerification() {
  verifyCard.classList.add("hidden");
  result.classList.add("hidden");
  stepList.innerHTML = "";
  progressBar.style.width = "0%";
  placeOrderBtn.disabled = false;
}

async function startVerification() {
  errorMsg.textContent = "";
  const order = buildOrder();

  // Pehle basic validation
  if (order.items.length === 0) {
    errorMsg.textContent = "Pehle cart mein koi product add karo.";
    return;
  }
  if (order.city === "" || nameInput.value.trim() === "" || addressInput.value.trim() === "") {
    errorMsg.textContent = "Name, address aur city teeno bharo.";
    return;
  }

  // Animation shuru
  placeOrderBtn.disabled = true;
  verifyCard.classList.remove("hidden");
  result.classList.add("hidden");
  stepList.innerHTML = "";
  progressBar.style.width = "0%";

  const risk = calculateRisk(order);

  // Ek ek rule ko dikhao, beech mein thoda ruko
  for (let i = 0; i < risk.results.length; i++) {
    const r = risk.results[i];

    const li = document.createElement("li");
    li.className = "checking";
    li.textContent = r.name + " ...";
    stepList.appendChild(li);

    await sleep(700);   // 0.7 second ruko

    if (r.triggered) {
      li.className = "flag";
      li.textContent = r.name + ": flagged (+" + r.points + ")";
    } else {
      li.className = "pass";
      li.textContent = r.name + ": passed";
    }

    progressBar.style.width = ((i + 1) / risk.results.length) * 100 + "%";
  }

  await sleep(400);
  showResult(risk);
}

function showResult(risk) {
  const verdict = getVerdict(risk.score);

  scoreNumber.textContent = risk.score;
  meterFill.style.width = risk.score + "%";
  meterFill.className = verdict.type;          // color CSS se aata hai
  verdictText.textContent = verdict.text;
  verdictText.className = "verdict " + verdict.type;

  // Transparency: kaun se rules trigger hue, wajah ke saath
  reasonList.innerHTML = "";
  const triggeredRules = risk.results.filter(function (r) {
    return r.triggered;
  });

  if (triggeredRules.length === 0) {
    reasonList.innerHTML = "<li>Koi risk signal nahi mila.</li>";
  } else {
    triggeredRules.forEach(function (r) {
      const li = document.createElement("li");
      li.textContent = "+" + r.points + ": " + r.reason;
      reasonList.appendChild(li);
    });
  }

  // Risky order confirm nahi ho sakta
  if (verdict.type === "risky") {
    confirmBtn.classList.add("hidden");
  } else {
    confirmBtn.classList.remove("hidden");
    confirmBtn.textContent =
      verdict.type === "review" ? "Confirm anyway" : "Confirm order";
  }

  result.classList.remove("hidden");
}

function confirmOrder() {
  verdictText.className = "verdict safe";
  verdictText.textContent = "Order confirmed. Thank you!";
  reasonList.innerHTML = "";
  confirmBtn.classList.add("hidden");

  cart = {};                 // cart khali kar do
  renderProducts();
  renderSummary();
}

function editOrder() {
  resetVerification();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ---------- 8. START ----------
function init() {
  // dropdown mein customers bharo
  customers.forEach(function (c) {
    const option = document.createElement("option");
    option.value = c.id;
    option.textContent = c.name;
    customerSelect.appendChild(option);
  });

  // events jodo
  customerSelect.addEventListener("change", showCustomerInfo);
  placeOrderBtn.addEventListener("click", startVerification);
  confirmBtn.addEventListener("click", confirmOrder);
  editBtn.addEventListener("click", editOrder);

  document.querySelectorAll(".demo-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      loadScenario(btn.dataset.scenario);
    });
  });

  // pehli baar screen draw karo
  showCustomerInfo();
  renderProducts();
  renderSummary();
}

init();
