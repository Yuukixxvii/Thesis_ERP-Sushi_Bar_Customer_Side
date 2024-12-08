const express = require("express");
const path = require("path");

const app = express();
// change it to 3000 when testing OTP
const PORT = process.env.PORT || 8080;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const { verifyToken } = require("./middleware/verifyIdToken.js");

// load CRON jobs here
require("./moveDeliveredOrdersToReceived.js");

// Import routes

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

// create user
const createUsers = require("./createUser/createUser");
app.use("/createUser", createUsers);
// handle google sign in
const googleSignInCustomer = require("./createUser/googleSignInCustomer.js");
app.use("/googleSignInCustomer", verifyToken, googleSignInCustomer);

// update phone number customer
const editUserPhoneNumber = require("./createUser/editUserPhoneDb.js");
app.use("/editUserPhoneNumber", verifyToken, editUserPhoneNumber);
// update username customer
const editCustomerUsername = require("./createUser/editCustomerUsername.js");
app.use("/editCustomerUsername", verifyToken, editCustomerUsername);

// update email security routers
const requestEmailOTP = require("./createUser/requestEmailOTP.js");
app.use("/requestEmailOTP", requestEmailOTP);

const verifyEmailOTP = require("./createUser/verifyEmailOTP.js");
app.use("/verifyEmailOTP", verifyEmailOTP);

// update email customer
const editCustomerEmail = require("./createUser/editCustomerEmail.js");
app.use("/editCustomerEmail", verifyToken, editCustomerEmail);

// add new address
const addNewCustomerAddress = require("./createUser/addNewCustomerAddress.js");
app.use("/addNewCustomerAddress", verifyToken, addNewCustomerAddress);

// update address customer
const editCustomerAddress = require("./createUser/editCustomerAddress.js");
app.use("/editCustomerAddress", verifyToken, editCustomerAddress);

// combobox for address
const getListOfAddresses = require("./combobox/getListOfAddresses.js");
app.use("/getListOfAddresses", getListOfAddresses);
// combobox for address
const getAddressLatLng = require("./combobox/getAddressLatLng.js");
app.use("/getAddressLatLng", getAddressLatLng);

// log customer action for orders
const cancelOrder = require("./customerActionsToBeLogged/cancelOrders.js");
app.use("/cancelOrder", cancelOrder);

// ticket actions
const addTicket = require("./ticketReportFunctions/addCustomerTicket.js");
app.use("/addCustomerTicket", verifyToken, addTicket);

const sendNewMessage = require("./ticketReportFunctions/sendNewMessageToConversation.js");
app.use("/sendNewMessage", verifyToken, sendNewMessage);

// Job application
const submitJobApplication = require("./submitJobApplication/submitJobApplication.js");
app.use("/submitJobApplication", verifyToken, submitJobApplication);

// migrate order to received orders
const migrateToReceivedOrders = require("./migrateToReceivedOrders/migrateToReceivedOrders.js");
app.use("/migrateToReceivedOrders", verifyToken, migrateToReceivedOrders);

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
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// when testing OTP
// app.listen(PORT, "127.0.0.1", () =>
//   console.log(`Server running on http://127.0.0.1:${PORT}`)
// );
