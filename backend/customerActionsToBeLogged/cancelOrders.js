const express = require("express");
const router = express.Router();

const { db } = require("../firebaseAdmin.js");

const {
  saveToCustomerActionLogs,
} = require("../middleware/saveToActionLogsCustomer.js");

router.put("/", async (req, res) => {
  try {
    //TODO: handle logic for updating and logging the action here.
    const orderId = req.body.orderId;
    const customerDetails = req.body.userDetails;

    let orderRef = db.collection("paidOrders").doc(orderId);

    let orderDoc = await orderRef.get();

    // If not found in 'paidOrders', search in 'codOrders'
    if (!orderDoc.exists) {
      orderRef = db.collection("codOrders").doc(orderId);
      orderDoc = await orderRef.get();
    }

    const orderData = orderDoc.data();

    const codChecker = orderData.paymentMethod === "Cash On Delivery";

    console.log(orderData);
    let customerInfo = {
      ...customerDetails,
      name: customerDetails.displayName,
      role: "customer",
      branch: orderData.branch,
    };

    if (orderDoc.exists) {
      await orderRef.update({
        orderStatus: "Cancelled by customer",
      });

      let description = `marked order ${orderData.referenceNumber} as cancelled. Please review the order and refund accordingly.`;

      await saveToCustomerActionLogs(
        customerInfo,
        description,
        `/renderDashboard/${codChecker ? "codOrders" : "paidOrders"}`
      );

      res.status(200).send(orderData.referenceNumber);
    }
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .send("An error occurred while updating the order.", error.message);
  }
});

module.exports = router;
