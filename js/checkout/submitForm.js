import { appCheck } from "../firebaseconfig.js";
import { getToken } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app-check.js";
import { getCurrentUserInfo } from "../getCurrentUserInfo.js";

function submitForm() {
  const form = document.querySelector("form");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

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
    const coordinates = localStorage.getItem("coordinates");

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

    const pickupCheckbox = document.getElementById("pickupCheckbox");
    const deliveryCheckbox = document.getElementById("deliveryCheckbox");
    const useOtherAddressCheckbox = document.getElementById("useOtherAddress");

    let selectedOption = "";

    if (pickupCheckbox.checked) {
      selectedOption = pickupCheckbox.value;
    } else if (deliveryCheckbox.checked) {
      selectedOption = deliveryCheckbox.value;
    }

    const selectBranch = document.getElementById("branch");
    const selectedBranch = selectBranch.value;

    let voucherDiscount =
      parseFloat(localStorage.getItem("voucherDiscount")) || 0;
    let isPercentageDiscount =
      localStorage.getItem("isPercentageDiscount") === "true";
    let cartTotal = parseFloat(localStorage.getItem("cartTotal")) || 0;

    if (isPercentageDiscount) {
      voucherDiscount = cartTotal * voucherDiscount;
    }
    voucherDiscount *= 100; //convert to centavos

    const deliveryFee = localStorage.getItem("deliveryFee");
    const cartItemsJSON = localStorage.getItem("cartItems");
    const cartItemsConverted = JSON.parse(cartItemsJSON);

    cartItemsConverted.forEach((item) => {
      item.price *= 100; // Convert to centavos
    });

    let addressToUse = fullAddress;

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

    await fetch("/createCheckoutSession", {
      method: "POST",
      body: JSON.stringify({
        firstName,
        lastName,
        email,
        phoneNumber,
        deliveryFee,
        cartItemsConverted,
        voucherDiscount,
        fullAddress: addressToUse,
        time,
        selectedBranch,
        selectedOption,
        date,
      }),
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${user.accessToken}`,
        "X-Firebase-AppCheck": appCheckTokenResponse.token,
      },
    })
      .then((response) => response.json())
      .then((response) => {
        localStorage.setItem("paymentIntentID", response.paymentIntentID);
        localStorage.setItem("fullAddress", addressToUse);
        localStorage.setItem("branch", selectedBranch);
        localStorage.setItem("wantedTime", time);
        localStorage.setItem("wantedDate", date);
        localStorage.setItem("orderType", selectedOption);
        localStorage.setItem("referenceNumber", response.referenceNumber);
        localStorage.setItem("phoneNumber", phoneNumber);
        localStorage.setItem("landmark", landmark);

        window.location.href = response.checkout_url;
      })
      .catch((error) => {
        console.log(error);
        return showModal("Error! Something went wrong!", error.message);
      });
  });
}

// Modal Function
const showModal = (title, message) => {
  // Check if a modal container already exists
  let modalWrapper = document.getElementById("globalModalWrapper");

  if (!modalWrapper) {
    // Create the modal container
    modalWrapper = document.createElement("div");
    modalWrapper.id = "globalModalWrapper";
    document.body.appendChild(modalWrapper);
  }

  // Set the modal's content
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

  // Show the modal
  modalWrapper.style.display = "flex";

  // Close modal logic
  const closeModal = () => {
    modalWrapper.style.display = "none";
  };

  // Add click event to the close button
  document
    .getElementById("modalCloseButton")
    .addEventListener("click", closeModal);
};

function formatTimeTo12Hour(timeValue) {
  const [hours, minutes] = timeValue.split(":");
  const period = hours >= 12 ? "PM" : "AM";
  const formattedHours = hours % 12 || 12;
  return `${formattedHours}:${minutes} ${period}`;
}

export { submitForm, formatTimeTo12Hour };
