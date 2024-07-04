const express = require('express');
const router = express.Router();

const { sendEmail } = require("../nodemailer/sendEmail");
const { generateReference } = require("./checkoutSession");

router.post("/", async (req, res) => {
  const body = req.body;
  try {
    const name = `${body.firstName} ${body.lastName}`;
    const email = body.email;
    const phoneNumber = body.phoneNumber;

    let total = parseFloat(body.totalAmount) + parseFloat(body.deliveryFee);
  
    const cartItems = body.cartItemsConverted;
    
    // Create a deep copy of cartItems to modify for email
    const cartItemsForEmail = cartItems.map(cartItem => ({
      ...cartItem,
      price: parseFloat(cartItem.price) * cartItem.quantity // calculate total price for each item
    }));
  
    let subtotal = 0;
    cartItemsForEmail.forEach(cartItem => {
      subtotal += cartItem.price; // sum the total prices
    });
  
    const currentDate = new Date();
    const currentDateString = currentDate.toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  
    const data = {
      referenceNumber: generateReference(),
      cartItems: cartItemsForEmail,
      fullAddress: body.fullAddress,
      selectedBranch: body.selectedBranch,
      orderType: body.selectedOption,
      wantedTime: body.time,
      wantedDate: body.date,
      orderAmount: total.toFixed(2),
      paymentStatus: "pending",
      phoneNumber: phoneNumber,

      // for email
      deliveryFee: parseFloat(body.deliveryFee).toFixed(2),
      voucherDiscount: parseFloat(body.voucherDiscount).toFixed(2),
      paidAtDate: currentDateString,
      paymentMethod: "Cash On Delivery",
      branch: body.selectedBranch,
      name: name,
      subtotal: subtotal.toFixed(2),
    };

    await sendEmail(data, email);

    res.status(200).send(data);


  } catch (error) {
    console.log(error);
    res.status(500).send({ error: "Failed to send email" });
  }
});

module.exports = router;
