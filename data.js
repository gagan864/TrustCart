// data.js
// Ye hamara "bundled dataset" hai. Koi backend ya database nahi,
// sab data yahin file mein rakha hai.

// Products ki list
const products = [
  { id: "p1", name: "Wireless Earbuds", price: 1999 },
  { id: "p2", name: "Smartwatch", price: 4999 },
  { id: "p3", name: "Laptop Bag", price: 1499 },
  { id: "p4", name: "Phone Case", price: 299 },
  { id: "p5", name: "Power Bank", price: 1299 },
  { id: "p6", name: "Gaming Mouse", price: 899 },
  { id: "p7", name: "Bluetooth Speaker", price: 2499 },
  { id: "p8", name: "Laptop", price: 45000 }
];

// Customers ki list (jaise koi logged-in user ho)
// savedCity = jo city account mein pehle se saved hai
// accountAgeDays = account kitne din purana hai
const customers = [
  { id: "c1", name: "Rahul Sharma", savedCity: "Lucknow", accountAgeDays: 400, previousOrders: 12 },
  { id: "c2", name: "Priya Verma", savedCity: "Delhi", accountAgeDays: 3, previousOrders: 0 },
  { id: "c3", name: "Amit Singh", savedCity: "Kanpur", accountAgeDays: 120, previousOrders: 4 }
];

// Demo ke liye ready-made orders (Quick demo buttons yahin se data lete hain)
// cart = { productId: quantity }
const scenarios = {
  safe: {
    customerId: "c1",
    cart: { p1: 1, p3: 1 },
    name: "Rahul Sharma",
    address: "12 Hazratganj Road",
    city: "Lucknow"
  },
  review: {
    customerId: "c3",
    cart: { p1: 1 },
    name: "Amit Singh",
    address: "45 Civil Lines",
    city: "Lucknow"          // saved city Kanpur hai -> mismatch
  },
  risky: {
    customerId: "c2",
    cart: { p8: 2, p4: 8 },  // 2 laptop + 8 phone case
    name: "Priya Verma",
    address: "Plot 9 Sector 5",
    city: "Mumbai"           // saved city Delhi hai -> mismatch
  }
};
