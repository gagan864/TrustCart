# TrustCart - Marketplace Checkout Trust & Fraud-Signal Experience

TrustCart is a marketplace checkout page that checks every order for fraud signals before it is confirmed. A rules engine gives each order a risk score, and an animated trust check shows how the score was calculated. The project runs fully in the browser, without a backend.

## Features

- Checkout with customer selection, product cart and shipping address
- 7 rules that give a risk score from 0 to 100
- Animated trust check that shows each rule one by one
- Verdict: Safe, Review or Risky, with the reason for every triggered rule
- Risky orders are put on hold and cannot be confirmed
- Rules panel to change the points of each rule, with a live preview
- Order history and a customers tab
- Quick demo buttons for a Safe, Review and Risky order

## How it works

1. Select a customer, add products to the cart and enter the shipping address.
2. On Place order, every rule checks the order and the points of the triggered rules are added to the score.
3. The score decides the verdict: below 30 is Safe, 30 to 59 is Review, and 60 or more is Risky.

## Rules

| Rule | Triggered when | Points |
|---|---|---|
| Quantity check | One item has a quantity above 5 | 25 |
| Total items check | More than 10 items in the order | 15 |
| Address match check | Shipping city is different from the saved city | 35 |
| Account age check | Account is less than 7 days old | 20 |
| Order value check | Order value is above Rs 50,000 | 20 |
| First order check | First order and worth more than Rs 20,000 | 15 |
| Expensive items check | An item of Rs 10,000 or more is ordered more than once | 10 |

## Project structure

- `index.html` - page structure
- `style.css` - styling
- `data.js` - products, customers and demo orders
- `rules.js` - rules engine
- `script.js` - cart, checkout flow, history and rules panel

## How to run

Open `index.html` in a browser, or use the Live Server extension in VS Code.

## Tech stack

HTML, CSS and JavaScript
