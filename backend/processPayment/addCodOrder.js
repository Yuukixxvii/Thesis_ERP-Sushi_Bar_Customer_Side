const { Router } = require("express");
const { db } = require("../firebaseAdmin.js");

const router = Router();

router.post("/", async (req, res) => {
  try {
    const customerCartDocRef = db.collection("customerCart").doc(req.user.uid);

    const customerCartDocSnapshot = await customerCartDocRef.get();

    if (customerCartDocSnapshot.exists) {
      const customerCartData = customerCartDocSnapshot.data();

      const codOrdersRef = db.collection("codOrders");

      // add customer cart to cod orders collection
      await codOrdersRef.add({
        ...customerCartData,
      });

      // delete the customer cart
      await customerCartDocRef.delete();
      res.status(200).json({
        message: "Payment Successful! Thank you for buying!",
        orderData: customerCartData,
      });
    } else {
      return res.status(404).send("Your cart does not exist!");
    }
  } catch (error) {
    console.error(error);
    res.status(500).send("Internal Server Error!", error.message);
  }
});

module.exports = router;
