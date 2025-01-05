import {
  collection,
  query,
  onSnapshot,
  where,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { db } from "../firebaseconfig.js";

function generateBranchList() {
  const grynWasabiSushiBarLocations = [];

  const select = document.getElementById("branch"); // Target the existing select element

  // Query based on category
  const readQuery = query(collection(db, "branch"));
  onSnapshot(readQuery, (querySnapshot) => {
    querySnapshot.forEach((doc) => {
      const branchData = doc.data();
      grynWasabiSushiBarLocations.push({
        name: `${branchData.municipality} Branch`,
        lat: branchData.latitude,
        lon: branchData.longitude,
      });

      const option = document.createElement("option");
      option.value = branchData.municipality;
      option.textContent = `${branchData.municipality} Branch`;

      select.appendChild(option);
    });
  });
  return grynWasabiSushiBarLocations;
}

export { generateBranchList };
