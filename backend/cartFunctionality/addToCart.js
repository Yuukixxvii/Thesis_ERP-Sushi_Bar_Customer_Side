const { Router } = require("express");

const { db, Timestamp, FieldValue } = require("../firebaseAdmin.js");
const {
  convertToDateTimestamp,
} = require("../middleware/convertToDateTimestamp.js");

const router = Router();

router.put("/", async (req, res) => {
  try {
    const menuItem = req.body.selectedItem;

    const productDocRef = db.collection("products").doc(menuItem.id);

    const productSnapshot = await productDocRef.get();

    if (productSnapshot.exists) {
      const productData = productSnapshot.data();

      const { menuImageURL, menuName, price } = productData;

      const timestamp = Timestamp.now();
      const addedToCartTime = convertToDateTimestamp(timestamp.toDate());

      const customerCartDocRef = db
        .collection("customerCart")
        .doc(req.user.uid);

      const customerCartDocSnapshot = await customerCartDocRef.get();

      if (customerCartDocSnapshot.exists) {
        const customerCartData = customerCartDocSnapshot.data();
        const cartItems = customerCartData.cartItems || [];

        // Check if the item already exists in the cart
        const existingItemIndex = cartItems.findIndex(
          (cartItem) => cartItem.name === menuName
        );

        if (existingItemIndex !== -1) {
          // Increment the quantity of the existing item
          cartItems[existingItemIndex].quantity += 1;
        } else {
          // Add the new item to the cart
          cartItems.push({
            image: menuImageURL,
            name: menuName,
            price: price,
            quantity: 1,
          });
        }

        // Update the cart in the database
        await customerCartDocRef.update({ cartItems });
      } else {
        // Create a new cart document for the user
        await db
          .collection("customerCart")
          .doc(req.user.uid)
          .set({
            cartItems: FieldValue.arrayUnion({
              image: menuImageURL,
              name: menuName,
              price: price,
              quantity: 1,
            }),
            createdAt: timestamp,
            createdAtString: addedToCartTime,
          });
      }

      res.status(200).json({ message: "Added to cart successfully!" });
    } else {
      return res.status(404).send("This menu does not exist!");
    }
  } catch (error) {
    console.error(error);
    res.status(500).send("Internal Server Error!", error.message);
  }
});

module.exports = router;
