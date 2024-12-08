import { openModalTrigger } from "./changeAccountInfo/helperFunctionsForModals/openModalTrigger.js";
import { sendVerificationEmail } from "./changeAccountInfo/helperFunctionsForModals/sendVerificationEmail.js";

import { auth, recaptchaVerif } from "../firebaseconfig.js";
import { otpSmoothFocus } from "./changeAccountInfo/helperFunctionsForModals/otpSmoothFocus.js";

document.addEventListener("DOMContentLoaded", async () => {
  const emailModal = document.getElementById("change-email-modal");
  const usernameModal = document.getElementById("change-username-modal");
  const numberModal = document.getElementById("change-number-modal");
  const addressModal = document.getElementById("change-address-modal");

  // new address
  const newAddressModal = document.getElementById("add-newAddress-modal");

  const openUsernameButton = document.getElementById("openUsernameButton");
  const openEmailButton = document.getElementById("openEmailButton");
  const openNumberButton = document.getElementById("openPhoneButton");
  const openAddressButton = document.getElementById("openAddressButton");

  // new address
  const openNewAddressButton = document.getElementById("openNewAddressButton");
  // Initialize reCAPTCHA verifier
  window.recaptchaVerifier = new recaptchaVerif(auth, "recaptcha-container", {
    size: "invisible",
    callback: (response) => {
      console.log("reCAPTCHA solved!");
    },
    "expired-callback": () => {
      console.error("reCAPTCHA expired. Please refresh.");
    },
  });

  window.recaptchaVerifier.render().then((widgetId) => {
    window.recaptchaWidgetId = widgetId;
    console.log("reCAPTCHA widget rendered:", widgetId);
  });

  const sendVerificationEmailBtn = document.getElementById(
    "sendVerificationEmail"
  );

  // Attach event listeners to buttons

  if (openUsernameButton) {
    openUsernameButton.onclick = () => openModal(usernameModal);
  }
  if (openEmailButton) {
    openEmailButton.onclick = () => openModal(emailModal);
  }
  if (openNumberButton) {
    openNumberButton.onclick = () => openModal(numberModal);
  }
  if (openAddressButton) {
    openAddressButton.onclick = () => openModal(addressModal);
  }

  // new address
  if (openNewAddressButton) {
    openNewAddressButton.onclick = () => openModal(newAddressModal);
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
    if (event.target === addressModal) closeModal(addressModal);
    // new address
    if (event.target === newAddressModal) closeModal(newAddressModal);
  };

  // Pass modal close buttons into openModalTrigger for closing functionality
  openModalTrigger(null, "change-username-modal", "changeUsernameCloseModal");
  openModalTrigger(null, "change-number-modal", "changeNumberCloseModal");
  openModalTrigger(null, "change-email-modal", "changeEmailCloseModal");
  openModalTrigger(null, "change-address-modal", "changeAddressCloseModal");

  // new address
  openModalTrigger(null, "add-newAddress-modal", "addNewAddressCloseModal");

  // Automatically move focus to the next/previous input field
  otpSmoothFocus();

  // add click event for the verification button
  sendVerificationEmailBtn.addEventListener("click", async () => {
    // call the function for sending verification email
    await sendVerificationEmail();
  });
});
