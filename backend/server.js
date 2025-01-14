const express = require("express");
const path = require("path");

const app = express();
// change it to 3000 when testing OTP
const PORT = process.env.PORT || 8080;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// middleware
const { verifyToken } = require("./middleware/verifyIdToken.js");
const {
  appCheckVerification,
} = require("./middleware/appCheckVerification.js");

// load CRON jobs here
require("./moveDeliveredOrdersToReceived.js");

// Import routes

// cart functions
const addToCart = require("./cartFunctionality/addToCart.js");
app.use("/addToCart", appCheckVerification, verifyToken, addToCart);

const updateCartQuantity = require("./cartFunctionality/updateCartQuantity.js");
app.use(
  "/updateCartQuantity",
  appCheckVerification,
  verifyToken,
  updateCartQuantity
);

const removeCartItem = require("./cartFunctionality/removeCartItem.js");
app.use("/removeCartItem", appCheckVerification, verifyToken, removeCartItem);

const buyNowCartAction = require("./cartFunctionality/buyNowCartAction.js");
app.use(
  "/buyNowCartAction",
  appCheckVerification,
  verifyToken,
  buyNowCartAction
);

const applyVoucherCode = require("./cartFunctionality/applyVoucherCode.js");
app.use(
  "/applyVoucherCode",
  appCheckVerification,
  verifyToken,
  applyVoucherCode
);

const updateDeliveryFee = require("./cartFunctionality/updateDeliveryFee.js");
app.use(
  "/updateDeliveryFee",
  appCheckVerification,
  verifyToken,
  updateDeliveryFee
);

// checkout session
const {
  router: createCheckoutSession,
} = require("./processPayment/checkoutSession");
app.use(
  "/createCheckoutSession",
  appCheckVerification,
  verifyToken,
  createCheckoutSession
);

// cod transaction
const manageCODTransaction = require("./processPayment/processCOD");
app.use("/processCOD", appCheckVerification, verifyToken, manageCODTransaction);

// finish cod transaction
const addCodOrder = require("./processPayment/addCodOrder.js");
app.use("/addCodOrder", appCheckVerification, verifyToken, addCodOrder);

// get payment id
const getPaymentIntent = require("./processPayment/checkPaymentIntent");
app.use(
  "/getPaymentIntent",
  appCheckVerification,
  verifyToken,
  getPaymentIntent
);

// create user
const createUsers = require("./createUser/createUser");
app.use("/createUser", createUsers);
// handle google sign in
const googleSignInCustomer = require("./createUser/googleSignInCustomer.js");
app.use(
  "/googleSignInCustomer",
  appCheckVerification,
  verifyToken,
  googleSignInCustomer
);

// update phone number customer
const editUserPhoneNumber = require("./createUser/editUserPhoneDb.js");
app.use(
  "/editUserPhoneNumber",
  appCheckVerification,
  verifyToken,
  editUserPhoneNumber
);
// rate limitation of changing phone number
const incrementPhoneVerificationCount = require("./createUser/incrementPhoneVerificationCount.js");
app.use(
  "/incrementPhoneVerificationCount",
  appCheckVerification,
  verifyToken,
  incrementPhoneVerificationCount
);

// update username customer
const editCustomerUsername = require("./createUser/editCustomerUsername.js");
app.use(
  "/editCustomerUsername",
  appCheckVerification,
  verifyToken,
  editCustomerUsername
);

// update email security routers
const requestEmailOTP = require("./createUser/requestEmailOTP.js");
app.use("/requestEmailOTP", requestEmailOTP);

const verifyEmailOTP = require("./createUser/verifyEmailOTP.js");
app.use("/verifyEmailOTP", verifyEmailOTP);

// update email customer
const editCustomerEmail = require("./createUser/editCustomerEmail.js");
app.use(
  "/editCustomerEmail",
  appCheckVerification,
  verifyToken,
  editCustomerEmail
);

// add new address
const addNewCustomerAddress = require("./createUser/addNewCustomerAddress.js");
app.use(
  "/addNewCustomerAddress",
  appCheckVerification,
  verifyToken,
  addNewCustomerAddress
);

// update address customer
const editCustomerAddress = require("./createUser/editCustomerAddress.js");
app.use(
  "/editCustomerAddress",
  appCheckVerification,
  verifyToken,
  editCustomerAddress
);

// combobox for address
const getListOfAddresses = require("./combobox/getListOfAddresses.js");
app.use("/getListOfAddresses", getListOfAddresses);
// combobox for address
const getAddressLatLng = require("./combobox/getAddressLatLng.js");
app.use("/getAddressLatLng", getAddressLatLng);

// log customer action for orders
const cancelOrder = require("./customerActionsToBeLogged/cancelOrders.js");
app.use("/cancelOrder", appCheckVerification, verifyToken, cancelOrder);

// ticket actions
const addTicket = require("./ticketReportFunctions/addCustomerTicket.js");
app.use("/addCustomerTicket", appCheckVerification, verifyToken, addTicket);

const sendNewMessage = require("./ticketReportFunctions/sendNewMessageToConversation.js");
app.use("/sendNewMessage", appCheckVerification, verifyToken, sendNewMessage);

// Job application
const submitJobApplication = require("./submitJobApplication/submitJobApplication.js");
app.use(
  "/submitJobApplication",
  appCheckVerification,
  verifyToken,
  submitJobApplication
);

// migrate order to received orders
const migrateToReceivedOrders = require("./migrateToReceivedOrders/migrateToReceivedOrders.js");

app.use(
  "/migrateToReceivedOrders",
  appCheckVerification,
  verifyToken,
  migrateToReceivedOrders
);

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

// Serve environment variables to the client
app.get("/env.js", (req, res) => {
  res.setHeader("Content-Type", "application/javascript");
  res.send(`
    window.ENV = {
      VITE_APPCHECK_FIREBASE_SECRET_KEY: "${process.env.VITE_APPCHECK_FIREBASE_SECRET_KEY}",
      NODE_ENV: "${process.env.NODE_ENV}"
    };
  `);
});

// Default route
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "/homepage.html"));
});

// Start the server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// when testing OTP
// app.listen(PORT, "127.0.0.1", () =>
//   console.log(`Server running on http://127.0.0.1:${PORT}`)
// );
