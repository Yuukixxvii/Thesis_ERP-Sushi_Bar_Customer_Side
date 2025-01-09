const express = require("express");
const router = express.Router();

const { sendEmail } = require("../nodemailer/sendEmail");
const { generateReference } = require("./checkoutSession");
const { db, Timestamp } = require("../firebaseAdmin");
const {
  convertToDateTimestamp,
} = require("../middleware/convertToDateTimestamp");
const { convertWantedOrderDate } = require("./convertWantedOrderDate");
const crypto = require("crypto");

router.post("/", async (req, res) => {
  const requestBody = req.body.selectedItem;

  try {
    const name = `${requestBody.firstName} ${requestBody.lastName}`;

    const email = requestBody.email;
    const phoneNumber = requestBody.phoneNumber;

    const customerCartDocRef = db.collection("customerCart").doc(req.user.uid);
    const customerCartDocSnapshot = await customerCartDocRef.get();
    if (customerCartDocSnapshot.exists) {
      const userCartData = customerCartDocSnapshot.data();

      const { cartItems, voucherInfo, deliveryFee, orderType } = userCartData;
      let total = 0;
      // Calculate the total amount of cart items
      cartItems.forEach((item) => {
        total += parseFloat(item.price * item.quantity);
      });

      total += deliveryFee;

      // if they have voucher, deduct it from the total
      total -= voucherInfo?.voucherAmount || 0;

      // Create a deep copy of cartItems to modify for email
      const cartItemsForEmail = cartItems.map((cartItem) => ({
        ...cartItem,
        price: parseFloat(cartItem.price) * cartItem.quantity, // calculate total price for each item
      }));

      let subtotal = 0;
      cartItemsForEmail.forEach((cartItem) => {
        subtotal += cartItem.price; // sum the total prices
      });

      const currentDate = new Date();
      const currentDateString = currentDate.toLocaleString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });

      const data = {
        referenceNumber: generateReference(),
        cartItems: cartItemsForEmail,
        fullAddress: requestBody.fullAddress,
        selectedBranch: requestBody.branch,
        orderType: requestBody.selectedOption,
        wantedTime: requestBody.time,
        wantedDate: requestBody.date,
        orderAmount: total.toFixed(2),
        paymentStatus: "pending",
        phoneNumber: phoneNumber,
        deliveryFee: parseFloat(deliveryFee).toFixed(2),
        voucherDiscount: parseFloat(voucherInfo?.voucherAmount || 0).toFixed(2),
        paidAtDate: currentDateString,
        paymentMethod: "Cash On Delivery",
        branch: requestBody.branch,
        name: name,
        subtotal: subtotal.toFixed(2),
      };

      await sendEmail(data, email);

      const timestamp = Timestamp.now();
      const timestampString = convertToDateTimestamp(timestamp.toDate());

      const { formattedDate, fireStoreTimestamp } = convertWantedOrderDate(
        requestBody.wantedDate,
        requestBody.wantedTime,
        Timestamp
      );

      await customerCartDocRef.update({
        ...requestBody,
        referenceNumber: generateReference(),
        paymentMethod: "Cash On Delivery",
        paymentStatus: "pending",
        orderAmount: total,
        billingEmail: req.user.email,
        billingName: name,
        customerID: req.user.uid,
        createdAt: timestamp,
        createdAtString: timestampString,
        wantedDateTimestamp: fireStoreTimestamp,
        wantedDateString: formattedDate,
        assignedDriver: "none",
        orderType: "Delivery",
        orderStatus: `Not yet ready for Delivery`,
        paidAtDate: data.paidAtDate,
        paymentIntentID: "",
        checkout_url: "",
      });

      res.status(200).json({
        message: "Payment Successful! Thank you for buying!",
      });
    } else {
      return res.status(404).send("Your cart does not exist!");
    }
  } catch (error) {
    console.log(error);
    res.status(500).send({ error: "Failed to send email" });
  }
});

module.exports = router;
