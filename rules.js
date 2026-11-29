let safeLimit = 30;
let riskyLimit = 60;

const rules = [
  {
    name: "Quantity check",
    points: 25,
    check: order => order.items.some(item => item.qty > 5),
    reason: "Quantity of a single item is more than 5."
  },
  {
    name: "Total items check",
    points: 15,
    check: order => order.totalItems > 10,
    reason: "The order has more than 10 items in total."
  },
  {
    name: "Address match check",
    points: 35,
    check: order => order.city.toLowerCase() !== order.customer.savedCity.toLowerCase(),
    reason: "Shipping city does not match the city saved on the account."
  },
  {
    name: "Account age check",
    points: 20,
    check: order => order.customer.accountAgeDays < 7,
    reason: "The account is less than 7 days old."
  },
  {
    name: "Order value check",
    points: 20,
    check: order => order.totalAmount > 50000,
    reason: "The order value is more than Rs 50,000."
  },
  {
    name: "First order check",
    points: 15,
    check: order => order.customer.previousOrders === 0 && order.totalAmount > 20000,
    reason: "It is the customer's first order and it is worth more than Rs 20,000."
  },
  {
    name: "Expensive items check",
    points: 10,
    check: order => order.items.some(item => item.product.price >= 10000 && item.qty >= 2),
    reason: "An item priced Rs 10,000 or more was ordered more than once."
  }
];

const defaultPoints = rules.map(rule => rule.points);

function calculateRisk(order) {
  let score = 0;
  const results = [];

  rules.forEach(rule => {
    const triggered = rule.check(order);
    if (triggered) {
      score += rule.points;
    }
    results.push({
      name: rule.name,
      points: rule.points,
      triggered,
      reason: rule.reason
    });
  });

  if (score > 100) {
    score = 100;
  }

  return { score, results };
}

function getVerdict(score) {
  if (score < safeLimit) {
    return { type: "safe", text: "Safe - the order looks normal." };
  } else if (score < riskyLimit) {
    return { type: "review", text: "Review - some risk signals were found, a manual check is advised." };
  } else {
    return { type: "risky", text: "Risky - the order is on hold." };
  }
}
