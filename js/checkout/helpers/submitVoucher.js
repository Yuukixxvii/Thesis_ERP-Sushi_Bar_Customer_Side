import { getCurrentUserInfo } from "../../getCurrentUserInfo.js";
import { showModal } from "../../showModal.js";
import { fetchActivatedVouchers } from "./fetchActivatedVouchers.js";
import { updateOrderTotal } from "./updateOrderTotal.js";
import { fetchRequestComponent } from "../../fetchRequestComponent.js";
import { getCustomerCartData } from "../../getCustomerCartData.js";

const submitVoucher = async () => {
  try {
    const voucherCode = document.getElementById("voucher").value.trim();

    const user = await getCurrentUserInfo();
    const userId = user.uid;
    const activatedVouchers = await fetchActivatedVouchers(userId);

    const userCartData = await getCustomerCartData(user);

    const appliedVoucher = activatedVouchers.find(
      (v) => v.voucherName === voucherCode
    );

    console.log(appliedVoucher);

    if (!appliedVoucher) {
      document.getElementById("voucher").value = ""; // Reset the input field
      return showModal(
        "Invalid or unused voucher code. Please try again.",
        "info"
      );
    }

    const isVoucherApplied = userCartData?.voucherInfo?.voucherApplied || false;

    // Check if voucher is already applied
    if (isVoucherApplied) {
      document.getElementById("voucher").value = ""; // Reset the input field
      return showModal(
        "Voucher already applied. Only one voucher is allowed per payment.",
        "info"
      );
    }

    const response = await fetchRequestComponent(
      appliedVoucher,
      "PUT",
      "/applyVoucherCode",
      user
    );

    updateOrderTotal(); // Update total with voucher discount applied
    showModal(response.message, "success");

    // localStorage.setItem("voucherApplied", "true"); // Store voucher status in localStorage
    // localStorage.setItem("voucherDiscount", voucherDiscount); // Store voucher discount in localStorage
    // localStorage.setItem("isPercentageDiscount", isPercentageDiscount); // Store discount type
    // localStorage.setItem("voucherName", appliedVoucher.voucherName); // Store voucher name

    document.getElementById("voucher").value = ""; // Reset the input field
  } catch (error) {
    console.error("Error!", error.message);
  }
};

export { submitVoucher };
