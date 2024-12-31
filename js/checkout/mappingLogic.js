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
import { getCurrentUserInfo } from "../getCurrentUserInfo.js";
import { addressOptionEventListenerSelect } from "./addressOptionEventListenerSelect.js";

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

document.addEventListener("DOMContentLoaded", function () {
  let isPercentageDiscount = false;
  let voucherApplied = false;
  // Check if the customer is logged in
  isCustomerLoggedIn();
  generateBranchList();

  onAuthStateChanged(auth, async (user) => {
    if (user) {
      let firstName = document.getElementById("firstName");
      let lastName = document.getElementById("lastName");
      let email = document.getElementById("email");
      let phoneNumber = document.getElementById("phoneNumber");

      // Get a reference to the specific customer's document
      const customerDocRef = doc(db, "customers", user.uid);

      // Listen for real-time updates to this specific customer's document
      onSnapshot(customerDocRef, (doc) => {
        if (doc.exists()) {
          const customerData = doc.data();

          // Update the input fields with data from Firestore
          firstName.value = customerData.firstName || "";
          lastName.value = customerData.lastName || "";
          email.value = user.email || "";
          phoneNumber.value =
            customerData.phoneNumber || user.phoneNumber || "";
          // call event listener for address select option
          addressOptionEventListenerSelect(
            customerData.listOfAddress,
            map,
            grynWasabiSushiBarLocations
          );
        } else {
          console.log("No customer document found for this user.");
        }
      });
    }
  });

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors",
  }).addTo(map);

  grynWasabiSushiBarLocations.forEach(function (branch) {
    L.marker([branch.lat, branch.lon]).addTo(map).bindPopup(branch.name);
  });

  const pickupCheckbox = document.getElementById("pickupCheckbox");
  const deliveryCheckbox = document.getElementById("deliveryCheckbox");
  const codCheckBox = document.getElementById("codCheckBox");
  const checkoutBtn = document.getElementById("checkoutBtn");
  const checkoutBtnCOD = document.getElementById("checkoutBtnCOD");

  function updateTotal() {
    const storedTotal = parseFloat(localStorage.getItem("cartTotal")) || 0;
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
  }

  pickupCheckbox.addEventListener("change", function () {
    if (pickupCheckbox.checked) {
      deliveryCheckbox.checked = false;
      document.getElementById("codContainer").classList.add("hidden");
      checkoutBtnCOD.classList.add("hidden");
      checkoutBtn.classList.remove("hidden");
    }
    updateTotal();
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
    updateTotal();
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

  checkoutBtn.addEventListener("click", async function () {
    if (deliveryCheckbox.checked) {
      await markVoucherAsUsed();
      submitForm();
    } else if (pickupCheckbox.checked) {
      await markVoucherAsUsed();
      submitForm();
    }
  });

  checkoutBtnCOD.addEventListener("click", async function () {
    if (deliveryCheckbox.checked && codCheckBox.checked) {
      await markVoucherAsUsed();
      submitFormCOD();
    }
  });

  document.getElementById("branch").addEventListener("change", function () {
    updateTotal();
  });

  // Voucher code application logic
  //TODO: return here for voucher logic, this is where the voucher logic comes.
  document
    .getElementById("voucher-form")
    .addEventListener("submit", function (event) {
      event.preventDefault();
      const voucherCode = document.getElementById("voucher").value.trim();
      const auth = getAuth();

      onAuthStateChanged(auth, async (user) => {
        if (user) {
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
          updateTotal(); // Update total with voucher discount applied

          document.getElementById("voucher").value = ""; // Reset the input field
        } else {
          alert("User not authenticated. Please log in.");
        }
      });
    });

  async function fetchActivatedVouchers(userId) {
    const vouchersRef = collection(db, "vouchers");
    const q = query(
      vouchersRef,
      where("activatedBy", "array-contains", userId)
    );
    const querySnapshot = await getDocs(q);
    const activatedVouchers = [];
    querySnapshot.forEach((doc) => {
      activatedVouchers.push({ id: doc.id, ...doc.data() });
    });
    return activatedVouchers;
  }

  async function markVoucherAsUsed() {
    const voucherName = localStorage.getItem("voucherName");
    const auth = getAuth();

    onAuthStateChanged(auth, async (user) => {
      if (user && voucherName) {
        const userId = user.uid;
        const vouchersRef = collection(db, "vouchers");
        const q = query(vouchersRef, where("voucherName", "==", voucherName));
        const querySnapshot = await getDocs(q);

        querySnapshot.forEach(async (doc) => {
          const voucherRef = doc.ref;
          const voucherData = doc.data();
          const usedBy = voucherData.usedBy || [];
          const activatedBy = voucherData.activatedBy || [];

          if (activatedBy.includes(userId) && !usedBy.includes(userId)) {
            usedBy.push(userId);
            const updatedActivatedBy = activatedBy.filter(
              (id) => id !== userId
            );
            await updateDoc(voucherRef, {
              usedBy,
            });
          }
        });

        localStorage.removeItem("voucherApplied");
        localStorage.removeItem("voucherDiscount");
        localStorage.removeItem("isPercentageDiscount");
        localStorage.removeItem("voucherName");
      }
    });
  }

  function updateTotal() {
    const cartTotal = parseFloat(localStorage.getItem("cartTotal")) || 0;
    const voucherDiscount =
      parseFloat(localStorage.getItem("voucherDiscount")) || 0;
    const isPercentageDiscount =
      localStorage.getItem("isPercentageDiscount") === "true";

    let discountAmount = voucherDiscount;
    if (isPercentageDiscount) {
      discountAmount = cartTotal * voucherDiscount;
    }

    let newTotal = cartTotal - discountAmount;

    document.getElementById("subtotal").textContent = `₱${cartTotal.toFixed(
      2
    )}`;
    document.getElementById("delivery-fee").textContent = `₱${(
      parseFloat(localStorage.getItem("deliveryFee")) || 0
    ).toFixed(2)}`;
    document.getElementById("total").textContent = `₱${newTotal.toFixed(2)}`;

    if (discountAmount > 0) {
      const voucherName = localStorage.getItem("voucherName");
      document.getElementById("voucherFeeRow").classList.remove("hidden");
      document.getElementById(
        "voucher-code"
      ).textContent = `-₱${discountAmount.toFixed(2)}`;
      document
        .getElementById("voucherFeeRow")
        .querySelector("dt").textContent = `Voucher (${voucherName})`;
    } else {
      document.getElementById("voucherFeeRow").classList.add("hidden");
    }
  }

  updateTotal();
});

// Function to format date and time
function formatDateTime(rawDateTime) {
  const [date, time] = rawDateTime.split(" "); // Split into date and time
  const [hour, minute] = time.split(":").map(Number); // Extract hour and minute

  const period = hour >= 12 ? "PM" : "AM"; // Determine AM or PM
  const adjustedHour = hour % 12 || 12; // Convert 24-hour to 12-hour format
  const formattedMinute = minute.toString().padStart(2, "0"); // Ensure 2-digit minute

  return `${date} ${adjustedHour}:${formattedMinute} ${period}`; // Combine into desired format
}

// Function to restrict past dates and times
// TODO: DELETE IF NOT NEEDED, KEPT TEMPORARILY FOR DATE TESTING
// function restrictPastDatesAndTimes() {
//   const datePicker = document.getElementById("date-picker");
//   const timePickers = document.querySelectorAll('input[type="time"]');

//   timePickers.forEach((timePicker) => {
//     timePicker.addEventListener("input", function () {
//       const selectedTime = this.value;
//       if (selectedTime < "09:00" || selectedTime > "17:00") {
//         this.value = "";
//       }
//     });
//   });
// }

// restrictPastDatesAndTimes();

export { grynWasabiSushiBarLocations, map };
