import { calculateDistances } from "./calculateDistances.js";
import { reverseGeocode } from "./reverseGeocode.js";
import { setNearestBranch } from "./setNearestBranch.js";
import { showNearestBranches } from "./showNearestBranches.js";
import { calculateDeliveryFee } from "./calculateDeliveryFee.js";

const customAddressForm = (grynWasabiSushiBarLocations, map) => {
  try {
    const addressOptionSelect = document.getElementById("addressOption");

    const deliveryCheckbox = document.getElementById("deliveryCheckbox");

    // Add a listener for when the address option changes
    addressOptionSelect.addEventListener("change", async () => {
      if (addressOptionSelect.value === "customAddress") {
        // Ensure the container has the custom address form
        const customAddressDiv = document.getElementById(
          "customAddressDivContainer"
        );
        if (customAddressDiv) {
          // Trigger logic when the custom address form is rendered
          if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
              async function (position) {
                const userLat = position.coords.latitude;
                const userLon = position.coords.longitude;

                const userLocation = L.marker([userLat, userLon])
                  .addTo(map)
                  .bindPopup("Pinned location")
                  .openPopup();

                map.setView([userLat, userLon], 13);

                const distances = calculateDistances(
                  userLat,
                  userLon,
                  grynWasabiSushiBarLocations
                );
                userLocation
                  .bindPopup(showNearestBranches(distances))
                  .openPopup();
                setNearestBranch(distances);

                if (deliveryCheckbox.checked) {
                  await calculateDeliveryFee(
                    grynWasabiSushiBarLocations,
                    map,
                    userLat,
                    userLon
                  );
                }

                // Reverse geocode to set the address input
                reverseGeocode(userLat, userLon, (data) => {
                  document.getElementById("pinAddress").value =
                    data.display_name;

                  const coordinates = { lat: userLat, lng: userLon };
                  localStorage.setItem(
                    "coordinates",
                    JSON.stringify(coordinates)
                  );
                  localStorage.setItem("pinAddress", data.display_name);
                });
              },
              (error) => {
                alert("Geolocation failed: " + error.message);
              }
            );
          } else {
            alert("Geolocation is not supported by this browser.");
          }
        }
      }
    });
  } catch (error) {
    console.error("Error initializing custom address form:", error.message);
  }
};

export { customAddressForm };
