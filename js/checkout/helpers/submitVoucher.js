import { getCurrentUserInfo } from "../../getCurrentUserInfo.js";
import { fetchActivatedVouchers } from "./fetchActivatedVouchers.js";

const submitVoucher = async () => {
  try {
    const voucherCode = document.getElementById("voucher").value.trim();

    const user = await getCurrentUserInfo();
    const userId = user.uid;
    const activatedVouchers = await fetchActivatedVouchers(userId);

    const appliedVoucher = activatedVouchers.find(
      (v) => v.voucherName === voucherCode
    );

    if (!appliedVoucher) {
      alert("Invalid or unused voucher code. Please try again.");
      document.getElementById("voucher").value = ""; // Reset the input field
      return;
    }

    // Check if voucher is already applied
    if (localStorage.getItem("voucherApplied") === "true") {
      alert(
        "Voucher already applied. Only one voucher is allowed per payment."
      );
      document.getElementById("voucher").value = ""; // Reset the input field
      return;
    }

    let voucherDiscount = 0;
    let isPercentageDiscount = false;

    if (appliedVoucher.voucherCategory === "Amount") {
      voucherDiscount = parseFloat(appliedVoucher.amount); // Set voucher discount amount
      isPercentageDiscount = false;
    } else if (appliedVoucher.voucherCategory === "Percentage") {
      voucherDiscount = parseFloat(appliedVoucher.amount) / 100; // Set voucher discount percentage
      isPercentageDiscount = true;
    }

    localStorage.setItem("voucherApplied", "true"); // Store voucher status in localStorage
    localStorage.setItem("voucherDiscount", voucherDiscount); // Store voucher discount in localStorage
    localStorage.setItem("isPercentageDiscount", isPercentageDiscount); // Store discount type
    localStorage.setItem("voucherName", appliedVoucher.voucherName); // Store voucher name
    updateOrderTotal(); // Update total with voucher discount applied

    document.getElementById("voucher").value = ""; // Reset the input field
  } catch (error) {
    console.error("Error!", error.message);
  }
};

export { submitVoucher };
