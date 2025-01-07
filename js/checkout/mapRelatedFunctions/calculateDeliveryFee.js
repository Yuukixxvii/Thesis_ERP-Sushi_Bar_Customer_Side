import { fetchRequestComponent } from "../../fetchRequestComponent.js";
import { getCurrentUserInfo } from "../../getCurrentUserInfo.js";
import { showModal } from "../../showModal.js";

const calculateDeliveryFee = async (
  grynWasabiSushiBarLocations,
  map,
  userLat,
  userLon
) => {
  try {
    const user = await getCurrentUserInfo();

    const branchSelect = document.getElementById("branch");
    const branchIndex = branchSelect.selectedIndex;
    if (branchIndex < 0 || branchIndex >= grynWasabiSushiBarLocations.length) {
      console.error("Invalid branch index or no branch selected");
      return;
    }

    const selectedBranch = grynWasabiSushiBarLocations[branchIndex];
    const branchLocation = L.latLng(selectedBranch.lat, selectedBranch.lon);

    // Calculate distance in kilometers
    const distance =
      L.latLng(userLat, userLon).distanceTo(branchLocation) / 1000;

    // Define distance thresholds and fees
    const baseFee = 50; // Base fee within 10 km
    const additionalFeePer10Km = 50;
    const distanceThreshold = 10; // Distance threshold in km

    // Calculate delivery fee based on distance
    let deliveryFee;
    if (distance <= distanceThreshold) {
      deliveryFee = baseFee;
    } else {
      const extraDistance = distance - distanceThreshold;
      const additionalFee =
        Math.ceil(extraDistance / 10) * additionalFeePer10Km;
      deliveryFee = baseFee + additionalFee;
    }

    // update delivery fee
    const response = await fetchRequestComponent(
      deliveryFee,
      "PUT",
      "/updateDeliveryFee",
      user
    );

    document.getElementById(
      "delivery-fee"
    ).textContent = `₱${response.deliveryFee}`;

    console.count("Count ", response);

    return response.deliveryFee;
  } catch (error) {
    console.error("Error!", error.message);
    return showModal(`Error! ${error.message}`, "error");
  }
};

export { calculateDeliveryFee };
