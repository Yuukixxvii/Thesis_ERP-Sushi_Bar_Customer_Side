import { submitNewPhone } from "./submitNewPhone.js";
import { submitNewUsername } from "./submitNewUsername.js";

const openModalTrigger = async (_openModal, modalID, closeModalID) => {
  try {
    const modal = document.getElementById(modalID);
    const closeModalButton = document.getElementById(closeModalID);

    if (modalID === "change-username-modal") {
      submitNewUsername();
    } else if (modalID === "change-number-modal") {
      submitNewPhone();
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
