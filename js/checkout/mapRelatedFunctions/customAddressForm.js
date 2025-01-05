import { calculateDistances } from "./calculateDistances.js";
import { reverseGeocode } from "./reverseGeocode.js";
import { setNearestBranch } from "./setNearestBranch.js";
import { showNearestBranches } from "./showNearestBranches.js";

import { calculateDeliveryFee } from "./calculateDeliveryFee.js";

const customAddressForm = async (grynWasabiSushiBarLocations, map) => {
  try {
    const checkoutFormContainer = document.getElementById(
      "checkoutFormContainer"
    );
    checkoutFormContainer.addEventListener("click", async function (event) {
      if (event.target && event.target.id === "pinLocationBtn") {
        event.preventDefault();
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            function (position) {
              var userLat = position.coords.latitude;
              var userLon = position.coords.longitude;
              var userLocation = L.marker([userLat, userLon])
                .addTo(map)
                .bindPopup("Pinned location")
                .openPopup();

              map.setView([userLat, userLon], 13);

              var distances = calculateDistances(
                userLat,
                userLon,
                grynWasabiSushiBarLocations
              );
              userLocation
                .bindPopup(showNearestBranches(distances))
                .openPopup();
              setNearestBranch(distances);

              await calculateDeliveryFee(grynWasabiSushiBarLocations, map, userLat, userLon)

              // Reverse geocode to set the address input
              reverseGeocode(userLat, userLon, function (data) {
                document.getElementById("pinAddress").value = data.display_name;
                const coordinates = {
                  lat: userLat,
                  lng: userLon,
                };

                localStorage.setItem(
                  "coordinates",
                  JSON.stringify(coordinates)
                );
                localStorage.setItem(
                  "pinAddress",
                  document.getElementById("pinAddress").value
                );
                document.getElementById("pinAddress").value = data.display_name;
              });

              // if (deliveryCheckbox.checked) {
              //   calculateDeliveryFee(userLat, userLon);
              //   updateTotal();
              // }
            },
            function (error) {
              alert("Geolocation failed: " + error.message);
            }
          );
        } else {
          alert("Geolocation is not supported by this browser.");
        }
      }
    });
  } catch (error) {
    console.error("Error!", error.message);
  }
};

export { customAddressForm };
