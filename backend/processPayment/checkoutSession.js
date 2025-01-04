const express = require("express");
const router = express.Router();
const axios = require("axios");
const path = require("path");

// used for generating unique reference number
const crypto = require("crypto");
const { db } = require("../firebaseAdmin.js");
const { paymongoOptions } = require("./paymongoOptions.js");

// variables for production/development mode
const successURL =
  process.env.NODE_ENV === "production"
    ? "https://gryn-wasabi-sushi-bar-test.onrender.com/paymentSuccessful.html"
    : "http://localhost:8080/paymentSuccessful.html";
const failURL =
  process.env.NODE_ENV === "production"
    ? "https://gryn-wasabi-sushi-bar-test.onrender.com/checkout.html"
    : "http://localhost:8080/checkout.html";

process.env.NODE_ENV === "production"
  ? require("dotenv").config({ path: "/etc/secrets/api_keys.env" })
  : require("dotenv").config({
      path: path.resolve(__dirname, "../../api_keys.env"),
    });

const paymongoKey = Buffer.from(process.env.PAYMONGO_API_KEY).toString(
  "base64"
);

function generateReference(prefix = "REF-") {
  // Get current date in YYMMDD format
  const date = new Date().toISOString().slice(2, 10).replace(/-/g, "");

  // Generate a random alphanumeric string of length 4
  const randComponent = crypto.randomBytes(2).toString("hex").toUpperCase();

  // Concatenate all parts
  const rawReference = `${prefix}${date}${randComponent}`;

  // Generate checksum (simple example)
  const checksum =
    rawReference.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0) %
    10;

  // Final reference number
  const referenceNumber = `${rawReference}${checksum}`;

  return referenceNumber;
  // The function can theoretically support up to 24,374,784,000 unique reference numbers.
}

router.post("/", async (req, res) => {
  try {
    const requestBody = req.body.selectedItem;

    const deliveryFee = parseFloat(requestBody.deliveryFee) || 0;

    const customerCartDocRef = db.collection("customerCart").doc(req.user.uid);

    const customerCartDocSnapshot = await customerCartDocRef.get();

    if (customerCartDocSnapshot.exists) {
      const userCartData = customerCartDocSnapshot.data();

      const { cartItems } = userCartData;

      // convert each item price to centavos
      cartItems.forEach((item) => {
        item.price *= 100; // Convert to centavos
      });

      const cartItemsObject = cartItems;

      const voucherDiscount = parseFloat(requestBody.voucherDiscount) || 0;

      let totalItemAmount = 0;

      // Calculate the total amount of cart items
      cartItemsObject.forEach((item) => {
        totalItemAmount += item.price * item.quantity;
      });

      // Proportionally distribute the discount among the items
      let discountedAmount = 0;
      const cartItemsArray = cartItemsObject.map((item) => {
        const itemAmount = item.price * item.quantity;
        const discountProportion =
          (itemAmount / totalItemAmount) * voucherDiscount;
        discountedAmount = itemAmount - discountProportion;
        return {
          currency: "PHP",
          amount: Math.round(discountedAmount / item.quantity), // Divide discounted amount back to item price
          name: item.name,
          quantity: item.quantity,
        };
      });

      // Adding delivery fee as a line item
      cartItemsArray.push({
        currency: "PHP",
        amount: deliveryFee * 100, // Convert delivery fee to centavos
        name: "Delivery Fee",
        quantity: 1,
      });

      const options = paymongoOptions(
        paymongoKey,
        requestBody,
        failURL,
        cartItemsArray,
        successURL,
        generateReference
      );

      axios
        .request(options)
        .then(async (response) => {
          const paymongoData = {
            checkout_url: response.data.data.attributes.checkout_url,
            paymentIntentID: response.data.data.attributes.payment_intent.id,
            referenceNumber: response.data.data.attributes.reference_number,
          };

          await customerCartDocRef.update({
            ...requestBody,
            ...paymongoData,
            discountedAmount,
          });

          res.status(200).json({
            url: paymongoData.checkout_url,
          });
        })
        .catch((error) => {
          if (error.response) {
            console.log("Error data:", error.response.data);
            console.log("Error status:", error.response.status);
            console.log("Error headers:", error.response.headers);
            res.status(error.response.status).send(error.response.data);
          } else if (error.request) {
            console.log("Error request:", error.request);
            res.status(500).send("No response received from PayMongo");
          } else {
            console.log("Error message:", error.message);
            res.status(500).send(error.message);
          }
        });
    } else {
      return res.status(404).send("Your cart does not exist!");
    }
  } catch (error) {
    console.error(error);
    res.status(500).send("Internal Server Error!", error.message);
  }
});

module.exports = { router, paymongoKey, generateReference };
