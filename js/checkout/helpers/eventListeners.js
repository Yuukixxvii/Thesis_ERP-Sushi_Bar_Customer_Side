import { showModal } from "../../showModal.js";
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

    // list of fields that needs to be checked
    const selectAddress = document.getElementById("addressOption");

    const checkBoxTOS = document.getElementById("checked-checkbox");
    // const selectAddress = document.getElementById("addressOption");

    pickupCheckbox.addEventListener("change", function () {
      if (pickupCheckbox.checked) {
        deliveryCheckbox.checked = false;
        document.getElementById("codContainer").classList.add("hidden");
      }
      updateOrderTotal();
    });

    deliveryCheckbox.addEventListener("change", function () {
      if (deliveryCheckbox.checked) {
        pickupCheckbox.checked = false;
        document.getElementById("codContainer").classList.remove("hidden");
        if (codCheckBox.checked) {
        } else {
        }
      } else {
        document.getElementById("codContainer").classList.add("hidden");
      }
      updateOrderTotal();
    });

    // checkout button for online payment
    checkoutBtn.addEventListener("click", async function (event) {
      if (!checkBoxTOS.checked) {
        return showModal("Please agree to the terms and conditions!", "error");
      }

      if (selectAddress.value === "Choose which address option") {
        return showModal("Please select address option!", "error");
      }

      if (!pickupCheckbox.checked && !deliveryCheckbox.checked) {
        return showModal("Please select either pickup or delivery!", "error");
      }

      if (deliveryCheckbox.checked && codCheckBox.checked) {
        // await markVoucherAsUsed();
        console.log("delivery cod pay checkvbiox");

        // submitFormCOD();
      } else if (deliveryCheckbox.checked) {
        console.log("delivery online pay checkvbiox");
        await markVoucherAsUsed();
        submitForm();
      } else if (pickupCheckbox.checked) {
        try {
          console.log("pickup checkvbiox");
          await markVoucherAsUsed();
          submitForm();
        } catch (error) {
          console.log(error);
          return showModal(`Error! ${error.message}`, "error");
        }
      }
    });

    // checkout button for cod payment
    // checkoutBtnCOD.addEventListener("click", async function () {
    //   if (deliveryCheckbox.checked && codCheckBox.checked) {
    //     await markVoucherAsUsed();
    //     submitFormCOD();
    //   }
    // });

    document.getElementById("branch").addEventListener("change", function () {
      updateOrderTotal();
    });
  } catch (error) {
    console.error("Error!", error.message);
  }
};

export { eventListeners };
