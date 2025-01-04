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

let grynWasabiSushiBarLocations = [];

// Fetch branch locations from Firestore
const readQuery = query(collection(db, "branch"));
onSnapshot(readQuery, (querySnapshot) => {
  grynWasabiSushiBarLocations = [];
  querySnapshot.forEach((doc) => {
    const branchData = doc.data();
    grynWasabiSushiBarLocations.push({
      name: `${branchData.municipality} Branch`,
      lat: branchData.latitude,
      lon: branchData.longitude,
    });
  });
});

const map = L.map("map").setView([13.41, 122.56], 6);
let voucherDiscount = 0;

document.addEventListener("DOMContentLoaded", async function () {
  let isPercentageDiscount = false;
  let voucherApplied = false;
  // Check if the customer is logged in
  isCustomerLoggedIn();
  generateBranchList();

  try {
    await fillCustomerDetails(map, grynWasabiSushiBarLocations);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
    }).addTo(map);

    grynWasabiSushiBarLocations.forEach(function (branch) {
      L.marker([branch.lat, branch.lon]).addTo(map).bindPopup(branch.name);
    });

    // call event listeners to activate click and checkbox events
    eventListeners();
    updateOrderTotal();
  } catch (error) {
    console.log("Error!", error.message);
  }

  // Voucher code application logic
  // //TODO: return here for voucher logic, this is where the voucher logic comes.
  // document
  //   .getElementById("voucher-form")
  //   .addEventListener("submit", async function (event) {
  //     event.preventDefault();

  //     await submitVoucher();
  //   });
});

export { grynWasabiSushiBarLocations, map };
