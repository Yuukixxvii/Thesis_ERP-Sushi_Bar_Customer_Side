import { db } from "../../firebaseconfig.js";
import { getCurrentUserInfo } from "../../getCurrentUserInfo.js";
import { addressOptionEventListenerSelect } from "../addressOptionEventListenerSelect.js";
import {
  collection,
  query,
  onSnapshot,
  where,
  getDocs,
  getDoc,
  updateDoc,
  doc,
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const fillCustomerDetails = async (map, grynWasabiSushiBarLocations) => {
  try {
    const user = await getCurrentUserInfo();
    let firstName = document.getElementById("firstName");
    let lastName = document.getElementById("lastName");
    let email = document.getElementById("email");
    let phoneNumber = document.getElementById("phoneNumber");

    // Get a reference to the specific customer's document
    const customerDocRef = doc(db, "customers", user.uid);

    // Listen for real-time updates to this specific customer's document
    onSnapshot(customerDocRef, (doc) => {
      if (doc.exists()) {
        const customerData = doc.data();

        // Update the input fields with data from Firestore
        firstName.value = customerData.firstName || "";
        lastName.value = customerData.lastName || "";
        email.value = user.email || "";
        phoneNumber.value = customerData.phoneNumber || user.phoneNumber || "";
        // call event listener for address select option
        addressOptionEventListenerSelect(
          customerData.listOfAddress,
          map,
          grynWasabiSushiBarLocations
        );
      } else {
        console.log("No customer document found for this user.");
      }
    });
  } catch (error) {
    console.error("Error!", error.message);
  }
};

export { fillCustomerDetails };
