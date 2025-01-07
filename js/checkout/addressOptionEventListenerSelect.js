import { customAddressHTMLString } from "./helperFunctionRenderForm/customAddressHTMLString.js";
import { existingAddressHTMLString } from "./helperFunctionRenderForm/existingAddressHTMLString.js";
import { calculateDeliveryFee } from "./mapRelatedFunctions/calculateDeliveryFee.js";
import { calculateDistances } from "./mapRelatedFunctions/calculateDistances.js";
import { setNearestBranch } from "./mapRelatedFunctions/setNearestBranch.js";
import { showNearestBranches } from "./mapRelatedFunctions/showNearestBranches.js";

const addressOptionEventListenerSelect = (
  listOfAddress,
  map,
  grynWasabiSushiBarLocations
) => {
  const selectOptionAddress = document.getElementById("addressOption");
  const branchSelectTag = document.getElementById("branch");

  const deliveryCheckbox = document.getElementById("deliveryCheckbox");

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

        branchSelectTag.addEventListener("change", () => {
          if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
              async (position) => {
                let userLat = position.coords.latitude;
                let userLon = position.coords.longitude;

                // checks if its delivery first
                if (deliveryCheckbox.checked) {
                  await calculateDeliveryFee(
                    grynWasabiSushiBarLocations,
                    map,
                    userLat,
                    userLon
                  );
                }
              },
              (error) => {
                alert("Geolocation failed: " + error.message);
              }
            );
          } else {
            alert("Geolocation is not supported by this browser.");
          }
        });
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

        listOfAddressSelect.addEventListener("change", async () => {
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

          // Set the input fields
          streetAddressInput.value = streetAddress || "";
          regionInput.value = region || "";
          townCityInput.value = city || "";
          barangayInput.value = barangay || "";

          // Render the selected address on the map
          if (!isNaN(lat) && !isNaN(lng)) {
            // Clear previous markers if needed
            // map.eachLayer((layer) => {
            //   if (layer instanceof L.Marker) {
            //     map.removeLayer(layer);
            //   }
            // });

            // when user initalize the existing address form

            // start of showing nearest branches and their distance
            var selectedLocationMarker = L.marker([lat, lng])
              .addTo(map)
              .bindPopup(pinAddress)
              .openPopup();

            map.setView([lat, lng], 13);
            let distances = calculateDistances(
              lat,
              lng,
              grynWasabiSushiBarLocations
            );

            // TODO: still got a problem here, for example, I use custom address first, tap the pin icon, then when I change to existing address,
            // TODO: and select address, the delivery fee does not change. Though can easily be fixed by selecting another branch
            // TODO: then selecting back to nearest branch. MINIMAL ISSUE (JUST UX ISSUE)
            // whenever branch changes, it calculates delivery fee
            branchSelectTag.addEventListener("change", async () => {
              if (deliveryCheckbox.checked) {
                await calculateDeliveryFee(
                  grynWasabiSushiBarLocations,
                  map,
                  lat,
                  lng
                );
              }
            });

            selectedLocationMarker
              .bindPopup(showNearestBranches(distances))
              .openPopup();
            setNearestBranch(distances);

            // end of showing nearest branches and their distance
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
          } else {
            console.error("Invalid coordinates for the selected address.");
          }
        });
      }
    }
  });
};

export { addressOptionEventListenerSelect };
