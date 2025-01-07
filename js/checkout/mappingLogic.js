import { isCustomerLoggedIn } from "../userLogin/checkIfLoggedIn.js";
import { generateBranchList } from "./generateBranch.js";

import { fillCustomerDetails } from "./helpers/fillCustomerDetails.js";
import { updateOrderTotal } from "./helpers/updateOrderTotal.js";
import { eventListeners } from "./helpers/eventListeners.js";
import { submitVoucher } from "./helpers/submitVoucher.js";
import { generateActivatedVouchers } from "./helpers/generateActivatedVouchers.js";
import { customAddressForm } from "./mapRelatedFunctions/customAddressForm.js";
import { resetDeliveryFee } from "./mapRelatedFunctions/resetDeliveryFee.js";
import { calculateDeliveryFee } from "./mapRelatedFunctions/calculateDeliveryFee.js";
import { getCartItems } from "../generateMenu/helpers/getCartItems.js";
import { getCurrentUserInfo } from "../getCurrentUserInfo.js";

document.addEventListener("DOMContentLoaded", async function () {
  try {
    const map = L.map("map").setView([13.41, 122.56], 6);
    // Check if the customer is logged in
    const user = await getCurrentUserInfo();

    if (!user) {
      window.location.href = "homepage.html";
    }

    const userCartData = await getCartItems(user);

    if (userCartData.length === 0) {
      window.location.href = "SpecificUserHomePage.html";
    }

    const grynWasabiSushiBarLocations = generateBranchList();

    await fillCustomerDetails(map, grynWasabiSushiBarLocations);

    // generate list of available vouchers
    await generateActivatedVouchers();

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
    }).addTo(map);

    grynWasabiSushiBarLocations.forEach(function (branch) {
      L.marker([branch.lat, branch.lon]).addTo(map).bindPopup(branch.name);
    });

    // call event listeners to activate click and checkbox events
    eventListeners();
    updateOrderTotal();

    customAddressForm(grynWasabiSushiBarLocations, map);

    // Voucher code application logic
    const voucherButton = document.getElementById("voucherButton");

    voucherButton.addEventListener("click", async function (event) {
      event.preventDefault();

      await submitVoucher();
    });

    const pickupCheckbox = document.getElementById("pickupCheckbox");
    const deliveryCheckbox = document.getElementById("deliveryCheckbox");

    pickupCheckbox.addEventListener("change", async () => {
      if (pickupCheckbox.checked) {
        // make the delivery fee zero.
        await resetDeliveryFee();
      }
    });

    deliveryCheckbox.addEventListener("change", async () => {
      if (deliveryCheckbox.checked) {
        // only execute if there are coordinates in local storage
        if (localStorage.getItem("coordinates")) {
          const coordinates = JSON.parse(localStorage.getItem("coordinates"));

          const { lat, lng } = coordinates;

          await calculateDeliveryFee(
            grynWasabiSushiBarLocations,
            map,
            lat,
            lng
          );
        }
      }
    });
  } catch (error) {
    console.log("Error!", error.message);
  }
});
