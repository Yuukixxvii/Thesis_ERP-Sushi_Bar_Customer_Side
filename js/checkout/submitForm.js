import { appCheck } from "../firebaseconfig.js";
import { getToken } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app-check.js";
import { getCurrentUserInfo } from "../getCurrentUserInfo.js";
import { fetchRequestComponent } from "../fetchRequestComponent.js";
import { getCartItems } from "../generateMenu/helpers/getCartItems.js";
import { toggleButtonLoadingState } from "../components/toggleButtonLoadingState.js";
import { getCustomerCartData } from "../getCustomerCartData.js";

async function submitForm() {
  let loading = true;
  try {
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
    const coordinates = JSON.parse(localStorage.getItem("coordinates"));

    const orderDateValue = document.getElementById("date-picker").value;

    if (
      region === "" ||
      townCity === "" ||
      barangay === "" ||
      streetAddress === ""
    ) {
      // Trigger the modal if date is not selected
      return showModal(
        "Missing Information",
        "Please complete your address to proceed."
      );
    }

    if (orderDateValue === "") {
      // Trigger the modal if date is not selected
      return showModal(
        "Missing Information",
        "Please select a date to proceed."
      );
    }
    // Split the date-time string
    // fullDate: "2025-01-01", time: "3:00", period: "PM"
    const [date, rawTime] = orderDateValue.split(" ");
    const time = formatTimeTo12Hour(rawTime);

    const landmark = document.getElementById("landmark").value;

    const pickupCheckbox = document.getElementById("pickupCheckbox");
    const deliveryCheckbox = document.getElementById("deliveryCheckbox");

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

    if (loading) {
      toggleButtonLoadingState(true);
    }

    const user = await getCurrentUserInfo();

    const userCartData = await getCustomerCartData(user);

    const { cartItems, deliveryFee } = userCartData;

    let cartTotal = 0;
    let totalPrice;
    // iterate through cart items and use the total
    cartItems.map((item) => {
      totalPrice = parseInt(item.price) * item.quantity;
      cartTotal += totalPrice;
    });

    if (isPercentageDiscount) {
      voucherDiscount = cartTotal * voucherDiscount;
    }
    voucherDiscount *= 100; //convert to centavos

    let addressToUse = fullAddress;

    const orderDetails = {
      fullAddress: addressToUse,
      branch: selectedBranch,
      wantedTime: time,
      wantedDate: date,
      orderType: selectedOption,
      landmark,
      firstName,
      lastName,
      email,
      phoneNumber,
      deliveryFee,
      voucherDiscount,
      time,
      selectedOption,
      coordinates,
    };

    const response = await fetchRequestComponent(
      orderDetails,
      "POST",
      "/createCheckoutSession",
      user
    );

    window.location.href = response.url;
  } catch (error) {
    // Handle any errors if the token was not retrieved.
    console.log(error);
    return showModal(`Error! ${error.message}`, "error");
  }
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
    <div class="fixed inset-0 flex items-center text-center justify-center bg-black bg-opacity-50 z-50">
      <div class="w-1/3 bg-gradient-to-r from-gray-500 via-gray-400 to-gray-400 rounded-lg shadow-lg p-6 bg-yellow-700">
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
