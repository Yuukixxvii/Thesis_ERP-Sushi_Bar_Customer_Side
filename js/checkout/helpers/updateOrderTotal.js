import { getCartItems } from "../../generateMenu/helpers/getCartItems.js";
import { getCurrentUserInfo } from "../../getCurrentUserInfo.js";
import { getCustomerCartData } from "../../getCustomerCartData.js";

const updateOrderTotal = async () => {
  try {
    const userInfo = await getCurrentUserInfo();

    const cartItems = await getCartItems(userInfo);

    const userCartData = await getCustomerCartData(userInfo);

    const { voucherAmount, voucherName } = userCartData?.voucherInfo || 0;

    const deliveryFee = userCartData.deliveryFee || 0;

    let totalPrice = 0;
    let storedTotal = 0;
    // iterate through cart items and use the total
    cartItems.map((item) => {
      totalPrice = parseFloat(item.price) * item.quantity;
      storedTotal += totalPrice;
    });

    let total = parseFloat(
      storedTotal + (pickupCheckbox.checked ? 0 : deliveryFee)
    );

    total -= voucherAmount || 0;

    document.getElementById("subtotal").textContent = `₱${storedTotal.toFixed(
      2
    )}`;
    document.getElementById("delivery-fee").textContent = `₱${deliveryFee}`;
    document.getElementById("total").textContent = `₱${total.toFixed(2)}`;

    if (voucherAmount > 0) {
      const voucherRow = document.getElementById("voucherFeeRow");
      voucherRow.classList.remove("hidden");
      document.getElementById(
        "voucher-code"
      ).textContent = `-₱${voucherAmount.toFixed(2)}`;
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
