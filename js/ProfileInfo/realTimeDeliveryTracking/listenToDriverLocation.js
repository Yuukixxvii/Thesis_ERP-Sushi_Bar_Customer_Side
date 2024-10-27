import {
  getFirestore,
  doc,
  onSnapshot,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { db } from "../../firebaseconfig.js";

// Function to listen to driver's real-time location
const listenToDriverLocation = (referenceNumber, updateCallback) => {
  // Directly reference the document by its ID (referenceNumber)
  const driverDocRef = doc(db, "drivers", referenceNumber);

  // Listen for changes in the document in real-time
  onSnapshot(driverDocRef, (docSnapshot) => {
    if (docSnapshot.exists()) {
      const data = docSnapshot.data();
      console.log(data);
      const { latitude, longitude } = data.currentLocation;

      // Call the update callback with the new coordinates
      updateCallback(latitude, longitude);
    } else {
      console.error("Driver document does not exist");
    }
  });
};

export { listenToDriverLocation };
