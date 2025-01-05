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

                await calculateDeliveryFee(
                  grynWasabiSushiBarLocations,
                  map,
                  userLat,
                  userLon
                );
              },
              (error) => {
                alert("Geolocation failed: " + error.message);
              }
            );
          } else {
            alert("Geolocation is not supported by this browser.");
          }
        });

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

            // when user initalize the existing address form
            await calculateDeliveryFee(
              grynWasabiSushiBarLocations,
              map,
              lat,
              lng
            );

            // whenever branch changes, it calculates delivery fee
            branchSelectTag.addEventListener("change", async () => {
              await calculateDeliveryFee(
                grynWasabiSushiBarLocations,
                map,
                lat,
                lng
              );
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
