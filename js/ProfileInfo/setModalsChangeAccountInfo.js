import { openModalTrigger } from "./changeAccountInfo/helperFunctionsForModals/openModalTrigger.js";

document.addEventListener("DOMContentLoaded", async () => {
  const emailModal = document.getElementById("change-email-modal");
  const usernameModal = document.getElementById("change-username-modal");
  const numberModal = document.getElementById("change-number-modal");

  const openEmailButton = document.getElementById("openEmailButton");
  const openUsernameButton = document.getElementById("openUsernameButton");
  const openNumberButton = document.getElementById("openPhoneButton");

  // Attach event listeners to buttons
  //   TODO: Add logic here for changing user information
  if (openEmailButton) {
    openEmailButton.onclick = () => openModal(emailModal);
  }
  if (openUsernameButton) {
    openUsernameButton.onclick = () => openModal(usernameModal);
  }
  if (openNumberButton) {
    openNumberButton.onclick = () => openModal(numberModal);
  }

  // Open modal function
  function openModal(modal) {
    modal.classList.remove("hidden");
    modal.classList.remove("opacity-0");
    modal.classList.add("animate-fadeIn");
  }

  // Close modal function
  function closeModal(modal) {
    modal.classList.add("hidden");
    modal.classList.add("opacity-0");
    modal.classList.remove("animate-fadeIn");
  }

  // Close modals when clicking outside of them
  window.onclick = function (event) {
    if (event.target === emailModal) closeModal(emailModal);
    if (event.target === usernameModal) closeModal(usernameModal);
    if (event.target === numberModal) closeModal(numberModal);
  };

  // Pass modal close buttons into openModalTrigger for closing functionality
  openModalTrigger(null, "change-email-modal", "changeEmailCloseModal");
  openModalTrigger(null, "change-username-modal", "changeUsernameCloseModal");
  openModalTrigger(null, "change-number-modal", "changeNumberCloseModal");
});
