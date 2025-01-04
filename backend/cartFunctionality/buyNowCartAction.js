const { Router } = require("express");
const { db, Timestamp, FieldValue } = require("../firebaseAdmin.js");

const router = Router();

router.post("/", async (req, res) => {
  try {
    const menuId = req.body.selectedItem;

    const productDocRef = db.collection("products").doc(menuId);

    const productSnapshot = await productDocRef.get();

    if (productSnapshot.exists) {
      const productData = productSnapshot.data();

      const { menuImageURL, menuName, price } = productData;

      const customerCartDocRef = db
        .collection("customerCart")
        .doc(req.user.uid);

      const item = {
        name: menuName,
        price: price,
        image: menuImageURL,
        quantity: 1,
      };
      //   make the cart items to a single item only
      await customerCartDocRef.update({ cartItems: [item] });
    } else {
      return res.status(404).send("This menu does not exist!");
    }

    res.status(200).json({ message: "Updated successfully!" });
  } catch (error) {
    console.error(error);
    res.status(500).send("Internal Server Error!", error.message);
  }
});

module.exports = router;
