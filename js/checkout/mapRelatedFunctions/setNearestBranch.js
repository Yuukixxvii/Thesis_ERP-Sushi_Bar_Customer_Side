import { resetDeliveryFee } from "./resetDeliveryFee.js";

const setNearestBranch = (distances) => {
  if (distances.length === 0) {
    return; // No branches available
  }
  var nearestBranch = distances[0].name;
  var branchSelect = document.getElementById("branch");
  for (var i = 0; i < branchSelect.options.length; i++) {
    if (branchSelect.options[i].text.includes(nearestBranch)) {
      branchSelect.selectedIndex = i;
      break;
    }
  }

  // Hide delivery form and reset delivery fee
  resetDeliveryFee();
};

export { setNearestBranch };
