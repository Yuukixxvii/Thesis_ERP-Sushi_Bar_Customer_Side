import {
  updatePassword,
  signOut,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { showModal } from "../../../showModal.js";
import { auth } from "../../../firebaseconfig.js";
import { fetchRequestComponent } from "../../../fetchRequestComponent.js";
import { customerAddressHTMLString } from "../customerAddressHTMLString.js";
import { loadAddressData } from "../loadAddressData.js";
import { attachItemClickEvents } from "../attachItemClickEvents.js";
import { addressClickEventsInitialize } from "../addressClickEventsInitialize.js";

const submitNewAddress = async (user) => {
  const form = document.getElementById("submitNewAddressForm");
  const address = document.getElementById("newAddress");

  const comboBox = document.querySelector(
    "#hs-combobox-json-example-based-on-api-pathes"
  );

  const comboBoxInput = comboBox.querySelector("[data-hs-combo-box-input]");

  const addressModalContainer = document.getElementById(
    "customerAddressContainer"
  );

  const htmlString = customerAddressHTMLString();

  // Create a temporary container to parse the string into a DOM element
  const tempContainer = document.createElement("div");
  tempContainer.innerHTML = htmlString;

  // Append the first child of the temp container (the newly created DOM element)
  addressModalContainer.appendChild(tempContainer.firstElementChild);

  // start of address click events and fetching of data
  addressClickEventsInitialize();
  attachItemClickEvents();
  // end of address click events and fetching of data

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
      if (user.emailVerified !== true) {
        showModal(`Please verify your email first!`);
        return;
      }

      const selectedAddress = comboBoxInput.value;
      const lat = comboBoxInput.getAttribute("data-lat");
      const lng = comboBoxInput.getAttribute("data-lng");

      // Check if lat/lng are present (ensuring the user actually selected a valid address)
      if (!lat || !lng) {
        alert(
          "Please select a valid address from the dropdown to get latitude and longitude."
        );
        return;
      }

      console.log("Selected Address:", selectedAddress);
      console.log("Latitude:", lat);
      console.log("Longitude:", lng);

      // const response = await fetchRequestComponent(
      //   address.value,
      //   "PUT",
      //   "/editCustomerAddress",
      //   user
      // );

      // showModal(response.message, "success");

      // wait for 1.5s before reloading the page
      // setTimeout(() => {
      //   window.location.reload();
      // }, 1500);
    } catch (error) {
      console.error("Error!", error);
      showModal(`Error! ${error.message}`, "error");
    }
  });
};

export { submitNewAddress };
