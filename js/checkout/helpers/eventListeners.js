import { submitForm } from "../submitForm.js";
import { submitFormCOD } from "../submitFormCOD.js";
import { markVoucherAsUsed } from "./markVoucherAsUsed.js";
import { updateOrderTotal } from "./updateOrderTotal.js";

const eventListeners = () => {
  try {
    const pickupCheckbox = document.getElementById("pickupCheckbox");
    const deliveryCheckbox = document.getElementById("deliveryCheckbox");
    const codCheckBox = document.getElementById("codCheckBox");
    const checkoutBtn = document.getElementById("checkoutBtn");
    const checkoutBtnCOD = document.getElementById("checkoutBtnCOD");

    pickupCheckbox.addEventListener("change", function () {
      if (pickupCheckbox.checked) {
        deliveryCheckbox.checked = false;
        document.getElementById("codContainer").classList.add("hidden");
        checkoutBtnCOD.classList.add("hidden");
        checkoutBtn.classList.remove("hidden");
      }
      updateOrderTotal();
    });

    deliveryCheckbox.addEventListener("change", function () {
      if (deliveryCheckbox.checked) {
        pickupCheckbox.checked = false;
        document.getElementById("codContainer").classList.remove("hidden");
        if (codCheckBox.checked) {
          checkoutBtnCOD.classList.remove("hidden");
          checkoutBtn.classList.add("hidden");
        } else {
          checkoutBtnCOD.classList.add("hidden");
          checkoutBtn.classList.remove("hidden");
        }
      } else {
        document.getElementById("codContainer").classList.add("hidden");
        checkoutBtnCOD.classList.add("hidden");
        checkoutBtn.classList.remove("hidden");
      }
      updateOrderTotal();
    });

    codCheckBox.addEventListener("change", function () {
      if (codCheckBox.checked) {
        checkoutBtnCOD.classList.remove("hidden");
        checkoutBtn.classList.add("hidden");
      } else {
        checkoutBtnCOD.classList.add("hidden");
        checkoutBtn.classList.remove("hidden");
      }
    });

    // checkout button for online payment
    checkoutBtn.addEventListener("click", async function () {
      if (deliveryCheckbox.checked) {
        await markVoucherAsUsed();
        submitForm();
      } else if (pickupCheckbox.checked) {
        await markVoucherAsUsed();
        submitForm();
      }
    });

    // checkout button for cod payment
    checkoutBtnCOD.addEventListener("click", async function () {
      if (deliveryCheckbox.checked && codCheckBox.checked) {
        await markVoucherAsUsed();
        submitFormCOD();
      }
    });

    document.getElementById("branch").addEventListener("change", function () {
      updateOrderTotal();
    });
  } catch (error) {
    console.error("Error!", error.message);
  }
};

export { eventListeners };
