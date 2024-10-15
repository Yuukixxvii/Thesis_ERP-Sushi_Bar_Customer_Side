const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 8888;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Import routes
const checkIfMenuAvailable = require("./checkMenuAvailability/checkMenuStocks");
app.use("/checkIfMenuAvailable", checkIfMenuAvailable);
// checkout session
const {
  router: createCheckoutSession,
} = require("./processPayment/checkoutSession");
app.use("/createCheckoutSession", createCheckoutSession);

// cod transaction
const manageCODTransaction = require("./processPayment/processCOD");
app.use("/processCOD", manageCODTransaction);

// get payment id
const getPaymentIntent = require("./processPayment/checkPaymentIntent");
app.use("/getPaymentIntent", getPaymentIntent);

// get payment id
const deductIngredients = require("./deductionOfStocks/deductionToInventory");
app.use("/deductIngredients", deductIngredients);

// create user
const createUsers = require("./createUser/createUser");
app.use("/createUser", createUsers);

// log customer action for orders
const cancelOrder = require("./customerActionsToBeLogged/cancelOrders.js");
app.use("/cancelOrder", cancelOrder);

// Serve static files
app.use("/", express.static(path.join(__dirname, "..")));
app.use("/assets", express.static(path.join(__dirname, "..", "assets")));
app.use("/css", express.static(path.join(__dirname, "..", "css")));
app.use("/js", express.static(path.join(__dirname, "..", "js")));
app.use("/public", express.static(path.join(__dirname, "..", "public")));
app.use(
  "/node_modules",
  express.static(path.join(__dirname, "..", "node_modules"))
);
app.use(express.static(path.join(__dirname, "..", "public")));

// Default route
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "/homepage.html"));
});

// Start the server
app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`)
);
