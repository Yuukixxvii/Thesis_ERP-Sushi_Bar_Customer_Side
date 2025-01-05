import { submitForm } from "./submitForm.js";
import { submitFormCOD } from "./submitFormCOD.js";
import {
  isCustomerLoggedIn,
  isCustomerLoggedOut,
} from "../userLogin/checkIfLoggedIn.js";
import { generateBranchList } from "./generateBranch.js";
import {
  collection,
  query,
  onSnapshot,
  where,
  getDocs,
  getDoc,
  updateDoc,
  doc,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import {
  getAuth,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { db, auth } from "../firebaseconfig.js";
import { fillCustomerDetails } from "./helpers/fillCustomerDetails.js";
import { updateOrderTotal } from "./helpers/updateOrderTotal.js";
import { eventListeners } from "./helpers/eventListeners.js";
import { submitVoucher } from "./helpers/submitVoucher.js";
import { generateActivatedVouchers } from "./helpers/generateActivatedVouchers.js";
import { customAddressForm } from "./mapRelatedFunctions/customAddressForm.js";
import { calculateDeliveryFee } from "./mapRelatedFunctions/calculateDeliveryFee.js";

document.addEventListener("DOMContentLoaded", async function () {
  try {
    const map = L.map("map").setView([13.41, 122.56], 6);
    // Check if the customer is logged in
    isCustomerLoggedIn();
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

    await customAddressForm(grynWasabiSushiBarLocations, map);

    // Voucher code application logic
    const voucherButton = document.getElementById("voucherButton");

    voucherButton.addEventListener("click", async function (event) {
      event.preventDefault();

      await submitVoucher();
    });
  } catch (error) {
    console.log("Error!", error.message);
  }
});
