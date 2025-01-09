const { Router } = require("express");
const { db } = require("../firebaseAdmin.js");

const router = Router();

router.put("/", async (req, res) => {
  try {
    const appliedVoucher = req.body.selectedItem;

    const customerCartDocRef = db.collection("customerCart").doc(req.user.uid);

    const customerCartSnapshot = await customerCartDocRef.get();

    if (customerCartSnapshot.exists) {
      const customerCartData = customerCartSnapshot.data();

      let orderTotal = 0;

      customerCartData.cartItems.map((item) => {
        orderTotal += parseFloat(item.price * item.quantity);
      });

      let voucherDiscount = 0;
      let voucherAmount = 0;
      let isPercentageDiscount = false;

      if (appliedVoucher.voucherCategory === "Amount") {
        voucherDiscount = parseFloat(appliedVoucher.amount); // Set voucher discount amount
        voucherAmount = voucherDiscount;
        isPercentageDiscount = false;
      } else if (appliedVoucher.voucherCategory === "Percentage") {
        voucherDiscount = parseFloat(appliedVoucher.amount) / 100; // Set voucher discount percentage
        voucherAmount =
          (orderTotal + (parseFloat(customerCartData.deliveryFee) || 0)) *
          voucherDiscount;

        isPercentageDiscount = true;
      }

      // update the customer cart with the voucher info
      await customerCartDocRef.update({
        voucherInfo: {
          voucherApplied: true,
          voucherDiscount: parseFloat(voucherDiscount),
          isPercentageDiscount: isPercentageDiscount,
          voucherName: appliedVoucher.voucherName,
          voucherAmount: voucherAmount,
        },
      });

      res
        .status(200)
        .json({ message: "Voucher Applied!", voucherApplied: true });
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
