const { db, Timestamp, FieldValue } = require("../firebaseAdmin.js");
const {
  convertToDateTimestamp,
} = require("../middleware/convertToDateTimestamp.js");

const { Router } = require("express");

const router = Router();

router.put("/", async (req, res) => {
  try {
    const cartItemIdentifier = req.body.selectedItem;

    const { newQuantity, index } = cartItemIdentifier;

    const customerCartDocRef = db.collection("customerCart").doc(req.user.uid);

    const customerCartDocSnapshot = await customerCartDocRef.get();

    if (customerCartDocSnapshot.exists) {
      const userCartData = customerCartDocSnapshot.data();

      const { cartItems } = userCartData;

      // Check if the index is valid
      if (index >= 0 && index < cartItems.length) {
        // Update the quantity for the specific item
        cartItems[index].quantity = newQuantity;

        // Update the document in Firestore
        await customerCartDocRef.update({
          cartItems,
        });

        res.status(200).json({ message: "Updated successfully!" });
      } else {
        return res.status(401).send("Invalid cart item index.");
      }
    } else {
      return res.status(404).send("Your cart does not exist!");
    }
  } catch (error) {
    console.error(error);
    res.status(500).send("Internal Server Error!", error.message);
  }
});

module.exports = router;
