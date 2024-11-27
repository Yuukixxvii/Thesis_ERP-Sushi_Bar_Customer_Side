import { submitNewPhone } from "./submitNewPhone.js";
import { submitNewUsername } from "./submitNewUsername.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { auth } from "../../../firebaseconfig.js";

const openModalTrigger = async (_openModal, modalID, closeModalID) => {
  try {
    const modal = document.getElementById(modalID);
    const closeModalButton = document.getElementById(closeModalID);

    if (modalID === "change-username-modal") {
      submitNewUsername();
    } else if (modalID === "change-number-modal") {
      onAuthStateChanged(auth, (currentUser) => {
        if (currentUser) {
          console.log("User is signed in:", currentUser);
          submitNewPhone(currentUser); // Pass the user to the function
        } else {
          console.error("No user is signed in.");
          showModal(
            "Error: You must be signed in to change your phone number.",
            "error"
          );
        }
      });
    }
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
