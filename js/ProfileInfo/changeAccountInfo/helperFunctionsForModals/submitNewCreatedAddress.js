import { fetchRequestComponent } from "../../../fetchRequestComponent.js";
import { showModal } from "../../../showModal.js";

import { newAddressAttachItemClickEvents } from "../addNewAddressFunctions/newAddressAttachItemClickEvents.js";
import { newAddressClickEventsInitialize } from "../addNewAddressFunctions/newAddressClickEventsInitialize.js";

const submitNewCreatedAddress = async (user) => {
  const form = document.getElementById("submitNewAddressCreateForm");

  // form inputs
  const region = document.getElementById("newRegion");
  const city = document.getElementById("newCity");
  const barangay = document.getElementById("newBarangay");
  const streetAddress = document.getElementById("newStreetAddress");

  const comboBox = document.querySelector(
    "#hs-combobox-json-example-based-on-api-pathesNewAddress"
  );

  const comboBoxInput = comboBox.querySelector("[data-hs-combo-box-input]");

  // start of address click events and fetching of data
  newAddressClickEventsInitialize();
  newAddressAttachItemClickEvents();

  // addressClickEventsInitialize();
  // attachItemClickEvents();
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

      const addressObject = {
        pinAddress: selectedAddress,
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
      };

      console.log("Selected Address:", addressObject);

      const response = await fetchRequestComponent(
        addressObject,
        "POST",
        "/addNewCustomerAddress",
        user
      );

      showModal(response.message, "success");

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

export { submitNewCreatedAddress };
