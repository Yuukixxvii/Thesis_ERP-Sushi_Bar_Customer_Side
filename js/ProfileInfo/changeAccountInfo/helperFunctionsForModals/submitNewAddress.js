import { showModal } from "../../../showModal.js";

import { attachItemClickEvents } from "../attachItemClickEvents.js";
import { addressClickEventsInitialize } from "../addressClickEventsInitialize.js";
import { fetchRequestComponent } from "../../../fetchRequestComponent.js";

const submitNewAddress = async (user) => {
  const form = document.getElementById("submitNewAddressForm");

  // form inputs
  const region = document.getElementById("region");
  const city = document.getElementById("city");
  const barangay = document.getElementById("barangay");
  const streetAddress = document.getElementById("streetAddress");

  const comboBox = document.querySelector(
    "#hs-combobox-json-example-based-on-api-pathes"
  );

  const listOfAddressElement = document.getElementById("listOfAddress");

  const comboBoxInput = comboBox.querySelector("[data-hs-combo-box-input]");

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

      const selectedAddress = listOfAddressElement.value; // This is the pinAddress of the address to update
      const lat = comboBoxInput.getAttribute("data-lat");
      const lng = comboBoxInput.getAttribute("data-lng");

      // Check if lat/lng are present (ensuring the user actually selected a valid address)
      if (!lat || !lng) {
        alert(
          "Please select a valid address from the dropdown to get latitude and longitude."
        );
        return;
      }

      const addressObject = {
        pinAddress: comboBoxInput.value, // the new pinAddress if it changes
        coordinates: {
          lat,
          lng,
        },
        fullAddress: {
          region: region.value,
          city: city.value,
          barangay: barangay.value,
          streetAddress: streetAddress.value,
        },
        selectedAddress: selectedAddress, // This is the existing address to be matched
      };

      const response = await fetchRequestComponent(
        addressObject,
        "PUT",
        "/editCustomerAddress",
        user
      );

      showModal(response.message, "success");

      // wait for 1.5s before reloading the page
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (error) {
      console.error("Error!", error);
      showModal(`Error! ${error.message}`, "error");
    }
  });
};

export { submitNewAddress };
