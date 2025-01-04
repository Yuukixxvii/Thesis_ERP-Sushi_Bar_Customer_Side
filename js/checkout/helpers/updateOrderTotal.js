import { getCartItems } from "../../generateMenu/helpers/getCartItems.js";
import { getCurrentUserInfo } from "../../getCurrentUserInfo.js";

const updateOrderTotal = async () => {
  try {
    const userInfo = await getCurrentUserInfo();

    const cartItems = await getCartItems(userInfo);

    let totalPrice;
    let storedTotal = 0;
    // iterate through cart items and use the total
    cartItems.map((item) => {
      totalPrice = parseInt(item.price) * item.quantity;
      storedTotal += totalPrice;
    });

    let deliveryFee = parseFloat(localStorage.getItem("deliveryFee")) || 0;
    let voucherDiscount =
      parseFloat(localStorage.getItem("voucherDiscount")) || 0;
    let total = storedTotal + (pickupCheckbox.checked ? 0 : deliveryFee);

    if (localStorage.getItem("isPercentageDiscount") === "true") {
      voucherDiscount = storedTotal * voucherDiscount;
    }

    total -= voucherDiscount;

    document.getElementById("subtotal").textContent = `₱${storedTotal.toFixed(
      2
    )}`;
    document.getElementById(
      "delivery-fee"
    ).textContent = `₱${deliveryFee.toFixed(2)}`;
    document.getElementById("total").textContent = `₱${total.toFixed(2)}`;

    if (voucherDiscount > 0) {
      const voucherName = localStorage.getItem("voucherName");
      const voucherRow = document.getElementById("voucherFeeRow");
      voucherRow.classList.remove("hidden");
      document.getElementById(
        "voucher-code"
      ).textContent = `-₱${voucherDiscount.toFixed(2)}`;
      document
        .getElementById("voucherFeeRow")
        .querySelector("dt").textContent = `Voucher (${voucherName})`;
    } else {
      document.getElementById("voucherFeeRow").classList.add("hidden");
    }
  } catch (error) {
    console.error("Error!", error.message);
  }
};

export { updateOrderTotal };
