import { getCurrentUserInfo } from "../../getCurrentUserInfo.js";
import { fetchActivatedVouchers } from "./fetchActivatedVouchers.js";

const generateActivatedVouchers = async () => {
  try {
    const select = document.getElementById("voucher");

    const user = await getCurrentUserInfo();
    const userId = user.uid;
    const activatedVouchers = await fetchActivatedVouchers(userId);

    const currentDate = new Date();

    activatedVouchers.map((voucher) => {
      const expirationDate = voucher.expirationDate.toDate();

      //   only append when the voucher is not yet expired
      if (expirationDate > currentDate) {
        const option = document.createElement("option");
        option.value = voucher.voucherName;
        option.textContent = voucher.voucherName;
        select.appendChild(option);
      }
    });
  } catch (error) {
    console.error("Error!", error.message);
  }
};

export { generateActivatedVouchers };
