const { Router } = require("express");
const { db } = require("../firebaseAdmin.js");

const router = Router();

router.put("/", async (req, res) => {
  try {
    const deliveryFee = req.body.selectedItem;

    const customerCartDocRef = db.collection("customerCart").doc(req.user.uid);

    const customerCartSnapshot = await customerCartDocRef.get();

    if (customerCartSnapshot.exists) {
      await customerCartDocRef.update({
        deliveryFee: parseFloat(deliveryFee),
      });

      res.status(200).json({
        message: "Delivery Fee updated!",
        deliveryFee: parseFloat(deliveryFee),
      });
    } else {
      return res
        .status(404)
        .send("Invalid! No cart data! Please add something to your cart!");
    }
  } catch (error) {
    console.error(error);
    res.status(500).send("Internal Server Error!", error.message);
  }
});

module.exports = router;
