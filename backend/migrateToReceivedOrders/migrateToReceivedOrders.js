const express = require("express");

const router = express.Router();
const { db, auth, Timestamp } = require("../firebaseAdmin.js");

router.put("/", async (req, res) => {
  try {
    const collectionObject = req.body.selectedItem;

    const { collectionName, orderId } = collectionObject;

    const orderRef = db.collection(collectionName).doc(orderId);

    const orderSnapshot = await orderRef.get();

    if (orderSnapshot.exists) {
      const orderDetails = orderSnapshot.data();

      //   migrate data to received orders
      await db
        .collection("receivedOrders")
        .doc(orderSnapshot.id)
        .set({
          ...orderDetails,
        });

      res.status(200).json({ message: "Updated successfully!" });
    } else {
      res.status(404).send("No order found!");
    }
  } catch (error) {
    console.error(error);
    res.status(500).send("Internal Server Error!", error.message);
  }
});

module.exports = router;
