import { submitNewPhone } from "./submitNewPhone.js";
import { submitNewUsername } from "./submitNewUsername.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { auth } from "../../../firebaseconfig.js";
import { submitNewEmail } from "./submitNewEmail.js";
import { submitNewAddress } from "./submitNewAddress.js";
import { submitNewCreatedAddress } from "./submitNewCreatedAddress.js";

const openModalTrigger = async (_openModal, modalID, closeModalID) => {
  try {
    const modal = document.getElementById(modalID);
    const closeModalButton = document.getElementById(closeModalID);

    onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        if (modalID === "change-username-modal") {
          submitNewUsername(currentUser);
        } else if (modalID === "change-number-modal") {
          submitNewPhone(currentUser); // Pass the user to the function
        } else if (modalID === "change-email-modal") {
          submitNewEmail(currentUser); // Pass the user to the function
        } else if (modalID === "change-address-modal") {
          submitNewAddress(currentUser); // Pass the user to the function
        } else if (modalID === "add-newAddress-modal") {
          submitNewCreatedAddress(currentUser); // Pass the user to the function
        }
      } else {
        console.error("No user is signed in.");
        showModal(
          "Error: You must be signed in to change your phone number.",
          "error"
        );
      }
    });
    // Attach close button functionality
    closeModalButton.onclick = function () {
      modal.classList.add("hidden");
      modal.classList.add("opacity-0");
      modal.classList.remove("animate-fadeIn");
    };
  } catch (error) {
    console.error("Error:", error);
  }
};

export { openModalTrigger };
