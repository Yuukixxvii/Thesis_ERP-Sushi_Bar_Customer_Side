import { customAddressHTMLString } from "./helperFunctionRenderForm/customAddressHTMLString.js";
import { existingAddressHTMLString } from "./helperFunctionRenderForm/existingAddressHTMLString.js";
import { calculateDistances } from "./mapRelatedFunctions/calculateDistances.js";
import { setNearestBranch } from "./mapRelatedFunctions/setNearestBranch.js";

const addressOptionEventListenerSelect = (
  listOfAddress,
  map,
  grynWasabiSushiBarLocations
) => {
  const selectOptionAddress = document.getElementById("addressOption");

  selectOptionAddress.addEventListener("change", () => {
    const checkoutFormContainer = document.getElementById(
      "checkoutFormContainer"
    );

    if (selectOptionAddress.value === "customAddress") {
      // Remove the existing address form if it exists
      const existingAddressDivContainer = document.getElementById(
        "existingAddressDivContainer"
      );
      if (existingAddressDivContainer) {
        existingAddressDivContainer.remove();
      }

      // Render the custom address form
      let customAddressDivContainer = document.getElementById(
        "customAddressDivContainer"
      );

      if (!customAddressDivContainer) {
        customAddressDivContainer = document.createElement("div");
        customAddressDivContainer.id = "customAddressDivContainer";
        const customAddressString = customAddressHTMLString();
        customAddressDivContainer.innerHTML = `${customAddressString}`;

        checkoutFormContainer.appendChild(customAddressDivContainer);
        console.log("Custom Address Form Rendered");
      } else {
        console.log("Custom Address Form Already Exists");
      }
    } else if (selectOptionAddress.value === "existingAddress") {
      // Remove the custom address form if it exists
      const customAddressDivContainer = document.getElementById(
        "customAddressDivContainer"
      );
      if (customAddressDivContainer) {
        customAddressDivContainer.remove();
      }

      // Render the existing address form
      let existingAddressDivContainer = document.getElementById(
        "existingAddressDivContainer"
      );

      if (!existingAddressDivContainer) {
        existingAddressDivContainer = document.createElement("div");
        existingAddressDivContainer.id = "existingAddressDivContainer";
        const existingAddressString = existingAddressHTMLString(listOfAddress);
        existingAddressDivContainer.innerHTML = `${existingAddressString}`;
        checkoutFormContainer.appendChild(existingAddressDivContainer);
        console.log("Existing Address Form Rendered");

        const listOfAddressSelect =
          existingAddressDivContainer.querySelector("#listOfAddress");
        const streetAddressInput =
          existingAddressDivContainer.querySelector("#streetAddress");
        const regionInput =
          existingAddressDivContainer.querySelector("#region");
        const townCityInput =
          existingAddressDivContainer.querySelector("#townCity");
        const barangayInput =
          existingAddressDivContainer.querySelector("#barangay");

        listOfAddressSelect.addEventListener("change", () => {
          const selectedOption =
            listOfAddressSelect.options[listOfAddressSelect.selectedIndex];

          // Get the values from data attributes
          const streetAddress = selectedOption.getAttribute("data-street");
          const region = selectedOption.getAttribute("data-region");
          const city = selectedOption.getAttribute("data-city");
          const barangay = selectedOption.getAttribute("data-barangay");

          const lat = parseFloat(selectedOption.getAttribute("data-lat"));
          const lng = parseFloat(selectedOption.getAttribute("data-lng"));

          const pinAddress = selectedOption.getAttribute("data-pinAddress");

          console.log(lat, lng);

          // Set the input fields
          streetAddressInput.value = streetAddress || "";
          regionInput.value = region || "";
          townCityInput.value = city || "";
          barangayInput.value = barangay || "";

          // Render the selected address on the map
          if (!isNaN(lat) && !isNaN(lng)) {
            // Clear previous markers if needed
            map.eachLayer((layer) => {
              if (layer instanceof L.Marker) {
                map.removeLayer(layer);
              }
            });

            var selectedLocationMarker = L.marker([lat, lng])
              .addTo(map)
              .bindPopup(pinAddress)
              .openPopup();

            console.log(grynWasabiSushiBarLocations);

            let distances = calculateDistances(
              lat,
              lng,
              grynWasabiSushiBarLocations
            );

            setNearestBranch(distances);

            map.setView([lat, lng], 13);

            // Store coordinates and address in local storage
            const selectedAddress = {
              streetAddress,
              region,
              city,
              barangay,
              lat,
              lng,
            };

            const coordinates = {
              lat: lat,
              lng: lng,
            };

            localStorage.setItem("coordinates", JSON.stringify(coordinates));
            console.log("Selected Address Stored:", selectedAddress);
          } else {
            console.error("Invalid coordinates for the selected address.");
          }
        });
      }
    }
  });
};

export { addressOptionEventListenerSelect };
