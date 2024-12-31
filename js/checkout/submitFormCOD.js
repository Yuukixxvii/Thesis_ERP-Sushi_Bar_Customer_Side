import { appCheck } from "../firebaseconfig.js";
import { formatTimeTo12Hour } from "./submitForm.js";
import { getToken } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app-check.js";
import { getCurrentUserInfo } from "../getCurrentUserInfo.js";

// Reusable Modal Function
const showModal = (title, message) => {
  let modalWrapper = document.getElementById("globalModalWrapper");

  if (!modalWrapper) {
    modalWrapper = document.createElement("div");
    modalWrapper.id = "globalModalWrapper";
    document.body.appendChild(modalWrapper);
  }

  modalWrapper.innerHTML = `
    <div class="fixed inset-0 flex items-center text-center justify-center bg-black bg-opacity-75 z-50">
      <div class="w-1/3 bg-gradient-to-r from-gray-500 via-gray-400 to-gray-400 rounded-lg shadow-lg p-6">
        <h3 class="text-xl font-bold text-red-600 mb-4">⚠️ ${title}</h3>
        <p class="text-white mb-6">${message}</p>
        <button id="modalCloseButton" class="px-4 py-2 font-serif font-semibold text-center bg-yellow-500 text-white rounded-lg hover:bg-green-600">
          OK
        </button>
      </div>
    </div>
  `;

  modalWrapper.style.display = "flex";

  document.getElementById("modalCloseButton").addEventListener("click", () => {
    modalWrapper.style.display = "none";
  });
};

// Main Function
function submitFormCOD() {
  const form = document.querySelector("form");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    // Full total of order
    const totalAmount = parseFloat(localStorage.getItem("cartTotal")) || 0;

    if (totalAmount <= 0) {
      showModal(
        "Empty Cart",
        "You can't checkout if you did not add anything to the cart!"
      );
      return;
    }

    if (totalAmount >= 999999) {
      showModal(
        "Excessive Order Amount",
        "Order amount exceeded. Please enter a valid amount."
      );
      return;
    }

    // Form fields
    const firstName = document.getElementById("firstName").value;
    const lastName = document.getElementById("lastName").value;
    const email = document.getElementById("email").value;
    const phoneNumber = document.getElementById("phoneNumber").value;
    const streetAddress = document.getElementById("streetAddress").value;
    const barangay = document.getElementById("barangay").value;
    const townCity = document.getElementById("townCity").value;
    const region = document.getElementById("region").value;
    const fullAddress = `${streetAddress}, ${barangay}, ${townCity}, ${region}`;
    // const pinAddress = document.getElementById("pinAddress").value;
    const orderDateValue = document.getElementById("date-picker").value;

    if (orderDateValue === "") {
      // Trigger the modal if date is not selected
      showModal("Missing Information", "Please select a date to proceed.");
      return;
    }

    // Split the date-time string
    // fullDate: "2025-01-01", time: "3:00", period: "PM"
    const [date, rawTime] = orderDateValue.split(" ");
    const time = formatTimeTo12Hour(rawTime);
    const landmark = document.getElementById("landmark").value;
    const deliveryCheckbox = document.getElementById("deliveryCheckbox");
    let selectedOption = deliveryCheckbox.checked ? deliveryCheckbox.value : "";

    const selectBranch = document.getElementById("branch");
    const selectedBranch = selectBranch.value;

    let voucherDiscount =
      parseFloat(localStorage.getItem("voucherDiscount")) || 0;
    const deliveryFee = parseFloat(localStorage.getItem("deliveryFee")) || 0;
    const cartItemsJSON = localStorage.getItem("cartItems");
    const cartItemsConverted = JSON.parse(cartItemsJSON);

    let appCheckTokenResponse;

    try {
      appCheckTokenResponse = await getToken(
        appCheck,
        /* forceRefresh= */ false
      );
    } catch (err) {
      // Handle any errors if the token was not retrieved.
      console.log(err);
      return;
    }

    const user = await getCurrentUserInfo();

    await fetch("/processCOD", {
      method: "POST",
      body: JSON.stringify({
        firstName,
        lastName,
        email,
        phoneNumber,
        deliveryFee,
        cartItemsConverted,
        voucherDiscount,
        fullAddress,
        // pinAddress,
        time,
        selectedBranch,
        selectedOption,
        date,
        totalAmount,
      }),
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${user.accessToken}`,
        "X-Firebase-AppCheck": appCheckTokenResponse.token,
      },
    })
      .then((response) => response.json())
      .then((data) => {
        localStorage.setItem("name", data.name);
        localStorage.setItem("billingEmail", email);
        localStorage.setItem("phoneNumber", phoneNumber);
        localStorage.setItem("paymentMethod", data.paymentMethod);
        localStorage.setItem("paymentStatus", data.paymentStatus);
        localStorage.setItem("paidAtDate", data.paidAtDate);
        localStorage.setItem("codTransaction", true);
        localStorage.setItem("fullAddress", fullAddress);
        localStorage.setItem("branch", selectedBranch);
        localStorage.setItem("wantedTime", time);
        localStorage.setItem("wantedDate", date);
        localStorage.setItem("orderType", selectedOption);
        localStorage.setItem("referenceNumber", data.referenceNumber);
        localStorage.setItem("landmark", landmark);
        localStorage.removeItem("paymentIntentID");
        localStorage.removeItem("cartTotal");

        const orderAmount = voucherDiscount
          ? data.orderAmount * (1 - voucherDiscount)
          : data.orderAmount;

        localStorage.setItem("cartTotal", orderAmount);

        setTimeout(() => {
          window.location.href = "/paymentSuccessful.html";
        }, 1000);
      })
      .catch((error) => {
        console.log(error);
        return showModal("Error! Something went wrong!", error.message);
      });
  });
}

export { submitFormCOD };
